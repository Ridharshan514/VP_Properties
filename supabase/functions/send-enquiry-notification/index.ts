import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { buildCorsHeaders, parseAllowedOrigins } from "../_shared/security.ts";

const ALLOWED_ORIGINS = parseAllowedOrigins(Deno.env.get('ALLOWED_ORIGINS'));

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
const RATE_LIMIT = 5;
const RATE_WINDOW = 60_000;
const DB_RATE_LIMIT = 5;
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
    const { enquiryId, email } = body;

    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!enquiryId || typeof enquiryId !== 'string' || !uuidRe.test(enquiryId)) {
      return new Response(JSON.stringify({ error: 'Invalid enquiry id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
      return new Response(JSON.stringify({ error: 'Invalid email' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Fetch trusted notification content directly from the verified DB row (created within 5 minutes)
    const fiveMinAgo = new Date(Date.now() - 5 * 60_000).toISOString();
    const { data: enquiryRow, error: lookupErr } = await supabaseAdmin
      .from('enquiries')
      .select('id, name, email, phone, message, property_id, created_at')
      .eq('id', enquiryId)
      .eq('email', email)
      .gte('created_at', fiveMinAgo)
      .maybeSingle();

    if (lookupErr || !enquiryRow) {
      console.warn('Enquiry verification failed', { enquiryId, lookupErr });
      return new Response(JSON.stringify({ error: 'Enquiry not found' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Persistent DB-backed rate limit + in-memory fast path
    const tenMinAgo = new Date(Date.now() - DB_RATE_WINDOW_MS).toISOString();
    const { count: recentCount } = await supabaseAdmin
      .from('enquiries')
      .select('id', { count: 'exact', head: true })
      .eq('email', enquiryRow.email)
      .gte('created_at', tenMinAgo);

    if (isRateLimited(enquiryRow.email.toLowerCase()) || (recentCount !== null && recentCount > DB_RATE_LIMIT)) {
      return new Response(JSON.stringify({ error: 'Too many requests. Please try again later.' }), { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Resolve trusted property title from DB if property_id is linked
    let trustedPropertyTitle: string | null = null;
    if (enquiryRow.property_id) {
      const { data: propRow } = await supabaseAdmin
        .from('properties')
        .select('title')
        .eq('id', enquiryRow.property_id)
        .maybeSingle();
      trustedPropertyTitle = propRow?.title ?? null;
    }

    // Escape all DB-sourced values for HTML
    const safeName = esc(enquiryRow.name);
    const safeEmail = esc(enquiryRow.email);
    const safePhone = esc(enquiryRow.phone);
    const safeMessage = esc(enquiryRow.message);
    const safePropertyTitle = esc(trustedPropertyTitle);

    const fromAddress = Deno.env.get('EMAIL_FROM_ADDRESS') || 'VP Properties <onboarding@resend.dev>';
    const adminInbox = Deno.env.get('ADMIN_NOTIFICATION_EMAIL');
    if (!adminInbox) {
      throw new Error('ADMIN_NOTIFICATION_EMAIL is not configured');
    }

    const adminNotifRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [adminInbox],
        subject: `New Enquiry: ${safeName}${safePropertyTitle ? ` - ${safePropertyTitle}` : ''}`,
        html: `
          <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
            <h2 style="color: #1a2332;">New Enquiry Received</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 8px 0; color: #888; width: 100px;">Name</td><td style="padding: 8px 0; font-weight: 600;">${safeName}</td></tr>
              <tr><td style="padding: 8px 0; color: #888;">Email</td><td style="padding: 8px 0;"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
              ${safePhone ? `<tr><td style="padding: 8px 0; color: #888;">Phone</td><td style="padding: 8px 0;"><a href="tel:${safePhone}">${safePhone}</a></td></tr>` : ''}
              ${safePropertyTitle ? `<tr><td style="padding: 8px 0; color: #888;">Property</td><td style="padding: 8px 0; font-weight: 600;">${safePropertyTitle}</td></tr>` : ''}
            </table>
            <div style="background: #f8f6f3; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <p style="margin: 0 0 4px; color: #888; font-size: 12px;">MESSAGE</p>
              <p style="margin: 0; color: #333; line-height: 1.5;">${safeMessage}</p>
            </div>
            <a href="https://vpproperties.lk/admin/enquiries" style="display: inline-block; background: #c8942a; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">
              View in Admin Panel
            </a>
          </div>
        `,
      }),
    });

    if (!adminNotifRes.ok) {
      const errData = await adminNotifRes.text();
      console.error('Admin notification failed:', errData);
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: unknown) {
    console.error('Error in send-enquiry-notification:', error);
    return new Response(
      JSON.stringify({ error: 'An unexpected error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
