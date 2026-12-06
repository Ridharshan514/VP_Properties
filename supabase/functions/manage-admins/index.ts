import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import {
  buildCorsHeaders,
  parseAllowedOrigins,
  resolveSafeRedirectOrigin,
} from '../_shared/security.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const ALLOWED_ORIGINS = parseAllowedOrigins(Deno.env.get('ALLOWED_ORIGINS'));

Deno.serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'), ALLOWED_ORIGINS);
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ error: 'Unauthorized' }, 401);

    // Verify caller is an admin
    const userClient = createClient(SUPABASE_URL, ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userErr } = await userClient.auth.getUser();
    if (userErr || !user) return json({ error: 'Unauthorized' }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
    const { data: roleRow } = await admin
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();
    if (!roleRow) return json({ error: 'Forbidden: admin only' }, 403);

    const body = await req.json();
    const action = body.action as string;

    // Super admins are hidden from the admin list shown to regular admins.
    // Only other super admins (or the user themselves) can see them.
    const SUPER_ADMIN_EMAILS = (Deno.env.get('SUPER_ADMIN_EMAILS') || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const callerIsSuperAdmin = SUPER_ADMIN_EMAILS.includes((user.email || '').toLowerCase());

    if (action === 'list') {
      const { data: roles } = await admin
        .from('user_roles')
        .select('user_id, role, created_at')
        .eq('role', 'admin');
      const ids = (roles || []).map((r: { user_id: string }) => r.user_id);
      const { data: usersList } = await admin.auth.admin.listUsers({ perPage: 1000 });
      const users = (usersList?.users || []).filter((u) => ids.includes(u.id));
      const visible = users.filter((u) => {
        const isSuper = SUPER_ADMIN_EMAILS.includes((u.email || '').toLowerCase());
        return !isSuper || callerIsSuperAdmin || u.id === user.id;
      });
      const result = visible.map((u) => ({
        id: u.id,
        email: u.email,
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at,
        banned: Boolean((u as { banned_until?: string | null }).banned_until),
      }));
      return json({ admins: result });
    }

    // Protect super admins from being modified/deleted by non-super admins
    const guardSuperAdmin = async (targetUserId: string) => {
      if (callerIsSuperAdmin) return null;
      const { data: target } = await admin.auth.admin.getUserById(targetUserId);
      const targetEmail = (target?.user?.email || '').toLowerCase();
      if (SUPER_ADMIN_EMAILS.includes(targetEmail)) {
        return json({ error: 'Forbidden' }, 403);
      }
      return null;
    };

    if (action === 'create') {
      const { email, password } = body;
      if (!email || !password || password.length < 8) {
        return json({ error: 'Email and password (min 8 chars) required' }, 400);
      }
      const { data: created, error: cErr } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      if (cErr || !created.user) return json({ error: cErr?.message || 'Create failed' }, 400);
      const { error: rErr } = await admin
        .from('user_roles')
        .insert({ user_id: created.user.id, role: 'admin' });
      if (rErr) {
        await admin.auth.admin.deleteUser(created.user.id);
        return json({ error: rErr.message }, 400);
      }
      return json({ ok: true, user: { id: created.user.id, email: created.user.email } });
    }

    if (action === 'delete') {
      const { user_id } = body;
      if (!user_id) return json({ error: 'user_id required' }, 400);
      if (user_id === user.id) return json({ error: "You can't delete your own account" }, 400);
      const blocked = await guardSuperAdmin(user_id);
      if (blocked) return blocked;
      const { error } = await admin.auth.admin.deleteUser(user_id);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    if (action === 'reset_password') {
      const { user_id, new_password } = body;
      if (!user_id || !new_password || new_password.length < 8) {
        return json({ error: 'user_id and new_password (min 8 chars) required' }, 400);
      }
      const blocked = await guardSuperAdmin(user_id);
      if (blocked) return blocked;
      const { error } = await admin.auth.admin.updateUserById(user_id, { password: new_password });
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    if (action === 'send_reset_email') {
      const { email } = body;
      if (!email) return json({ error: 'email required' }, 400);
      const safeOrigin = resolveSafeRedirectOrigin(body.redirect_origin, ALLOWED_ORIGINS);
      if (!safeOrigin) {
        return json({ error: 'Invalid redirect origin' }, 400);
      }
      const adminBasePath = (Deno.env.get('ADMIN_BASE_PATH') || '/admin-portal').replace(/\/+$/, '');
      const { error } = await admin.auth.resetPasswordForEmail(email, {
        redirectTo: `${safeOrigin}${adminBasePath}/reset-password`,
      });
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    return json({ error: 'Unknown action' }, 400);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Server error';
    return json({ error: message }, 500);
  }
});
