import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import {
  buildCorsHeaders,
  isSafeStorageObjectPath,
  parseAllowedOrigins,
} from "../_shared/security.ts";

const ALLOWED_ORIGINS = parseAllowedOrigins(Deno.env.get('ALLOWED_ORIGINS'));
const SIGNED_URL_TTL_SECONDS = 60 * 60 * 24; // 24 hours for agency review email

// HTML escape helper to prevent injection
const esc = (s: string | undefined | null): string => {
  if (!s) return '';
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

// Fast-path in-memory rate limiter (complemented by persistent DB-backed rate limiting below)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 3;
const RATE_WINDOW = 60_000;
const DB_RATE_LIMIT = 3;
const DB_RATE_WINDOW_MS = 10 * 60_000;

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + RATE_WINDOW });
    return false;
  }
  entry.count++;
  return entry.count > RATE_LIMIT;
}

serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'), ALLOWED_ORIGINS);
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    if (!RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is not configured');
    }

    const body = await req.json();
    const { submissionId, email } = body;

    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!submissionId || typeof submissionId !== 'string' || !uuidRe.test(submissionId)) {
      return new Response(JSON.stringify({ error: 'Invalid submission id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
      return new Response(JSON.stringify({ error: 'Invalid email' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Fetch trusted submission content directly from the verified DB row (created within 5 minutes)
    const fiveMinAgo = new Date(Date.now() - 5 * 60_000).toISOString();
    const { data: subRow, error: lookupErr } = await supabaseAdmin
      .from('property_submissions')
      .select('id, name, email, phone, property_title, property_type, location, expected_price, description, photo_urls, created_at')
      .eq('id', submissionId)
      .eq('email', email)
      .gte('created_at', fiveMinAgo)
      .maybeSingle();

    if (lookupErr || !subRow) {
      console.warn('Submission verification failed', { submissionId, lookupErr });
      return new Response(JSON.stringify({ error: 'Submission not found' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Persistent DB-backed rate limit + in-memory fast path
    const tenMinAgo = new Date(Date.now() - DB_RATE_WINDOW_MS).toISOString();
    const { count: recentCount } = await supabaseAdmin
      .from('property_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('email', subRow.email)
      .gte('created_at', tenMinAgo);

    if (isRateLimited(subRow.email.toLowerCase()) || (recentCount !== null && recentCount > DB_RATE_LIMIT)) {
      return new Response(JSON.stringify({ error: 'Too many requests. Please try again later.' }), { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Generate short-lived signed URLs for private seller-photos object paths
    const storedPaths = Array.isArray(subRow.photo_urls) ? subRow.photo_urls.slice(0, 10) : [];
    const signedPhotoUrls: string[] = [];
    for (const objectPath of storedPaths) {
      if (!isSafeStorageObjectPath(objectPath)) continue;
      const { data: signedData, error: signErr } = await supabaseAdmin.storage
        .from('seller-photos')
        .createSignedUrl(objectPath, SIGNED_URL_TTL_SECONDS);
      if (!signErr && signedData?.signedUrl) {
        signedPhotoUrls.push(signedData.signedUrl);
      }
    }

    // Escape all DB-sourced values
    const safeName = esc(subRow.name);
    const safeEmail = esc(subRow.email);
    const safePhone = esc(subRow.phone);
    const safePropertyTitle = esc(subRow.property_title);
    const safePropertyType = esc(subRow.property_type);
    const safeLocation = esc(subRow.location);
    const safeExpectedPrice = esc(subRow.expected_price);
    const safeDescription = esc(subRow.description);

    const fromAddress = Deno.env.get('EMAIL_FROM_ADDRESS') || 'VP Properties <onboarding@resend.dev>';
    const adminInbox = Deno.env.get('ADMIN_NOTIFICATION_EMAIL');
    if (!adminInbox) {
      throw new Error('ADMIN_NOTIFICATION_EMAIL is not configured');
    }

    const photoHtml = signedPhotoUrls.length > 0
      ? `<div style="margin: 16px 0;">
          <p style="margin: 0 0 8px; color: #888; font-size: 12px; text-transform: uppercase;">Property Photos (${signedPhotoUrls.length} — signed links expire in 24h)</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            ${signedPhotoUrls.map((url, i) => {
              const safeUrl = esc(url);
              return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer"><img src="${safeUrl}" alt="Photo ${i + 1}" style="width: 120px; height: 90px; object-fit: cover; border-radius: 6px; border: 1px solid #e5e1da;" /></a>`;
            }).join('')}
          </div>
        </div>`
      : '';

    const adminRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [adminInbox],
        subject: `New Property Submission: ${safePropertyTitle} - ${safeLocation}`,
        html: `
          <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
            <h2 style="color: #1a2332;">New Property Submission</h2>
            <p style="color: #555;">A new property has been submitted for sale on the website.</p>
            
            <h3 style="color: #1a2332; font-size: 16px; margin-top: 24px; border-bottom: 2px solid #c8942a; padding-bottom: 8px;">Seller Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 8px 0; color: #888; width: 120px;">Name</td><td style="padding: 8px 0; font-weight: 600;">${safeName}</td></tr>
              <tr><td style="padding: 8px 0; color: #888;">Email</td><td style="padding: 8px 0;"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
              <tr><td style="padding: 8px 0; color: #888;">Phone</td><td style="padding: 8px 0;"><a href="tel:${safePhone}">${safePhone}</a></td></tr>
            </table>
            
            <h3 style="color: #1a2332; font-size: 16px; margin-top: 24px; border-bottom: 2px solid #c8942a; padding-bottom: 8px;">Property Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 8px 0; color: #888; width: 120px;">Title</td><td style="padding: 8px 0; font-weight: 600;">${safePropertyTitle}</td></tr>
              <tr><td style="padding: 8px 0; color: #888;">Type</td><td style="padding: 8px 0;">${safePropertyType}</td></tr>
              <tr><td style="padding: 8px 0; color: #888;">Location</td><td style="padding: 8px 0;">${safeLocation}</td></tr>
              <tr><td style="padding: 8px 0; color: #888;">Expected Price</td><td style="padding: 8px 0; font-weight: 600; color: #c8942a;">LKR ${safeExpectedPrice}</td></tr>
            </table>
            
            ${safeDescription ? `
            <div style="background: #f8f6f3; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <p style="margin: 0 0 4px; color: #888; font-size: 12px; text-transform: uppercase;">Description</p>
              <p style="margin: 0; color: #333; line-height: 1.5;">${safeDescription}</p>
            </div>` : ''}
            
            ${photoHtml}
            
            <a href="https://vpproperties.lk/admin" style="display: inline-block; background: #c8942a; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">
              View in Admin Panel
            </a>
          </div>
        `,
      }),
    });

    if (!adminRes.ok) {
      const errData = await adminRes.text();
      console.error('Admin notification failed:', errData);
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: unknown) {
    console.error('Error in send-seller-notification:', error);
    return new Response(
      JSON.stringify({ error: 'An unexpected error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
