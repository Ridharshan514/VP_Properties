import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { ADMIN_LOGIN_PATH, ADMIN_RESET_PASSWORD_PATH } from '@/lib/admin-routes';
import { getErrorMessage } from '@/lib/errors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [resendEmail, setResendEmail] = useState('');
  const [isResending, setIsResending] = useState(false);
  const navigate = useNavigate();

  const handleResend = async () => {
    const email = resendEmail.trim();
    if (!email) {
      toast({ title: 'Error', description: 'Please enter your email address', variant: 'destructive' });
      return;
    }
    setIsResending(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${ADMIN_RESET_PASSWORD_PATH}`,
      });
      if (error) throw error;
      toast({ title: 'Reset link sent', description: 'Open the newest email and click the link once.' });
    } catch (error: unknown) {
      toast({ title: 'Error', description: getErrorMessage(error, 'Could not send reset link'), variant: 'destructive' });
    } finally {
      setIsResending(false);
    }
  };

  useEffect(() => {
    let active = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || (session && event === 'SIGNED_IN')) {
        setIsRecovery(true);
        setIsChecking(false);
      }
    });

    const init = async () => {
      const hash = window.location.hash.startsWith('#') ? window.location.hash.substring(1) : '';
      const hashParams = new URLSearchParams(hash);
      const query = new URLSearchParams(window.location.search);

      // Explicit error returned by the auth server (expired / already used link)
      const errDesc = hashParams.get('error_description') || query.get('error_description');
      if (errDesc) {
        if (active) {
          setLinkError(errDesc);
          setIsChecking(false);
        }
        return;
      }

      // 1) Implicit flow: tokens delivered in the URL hash
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');
      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (active) {
          if (error) setLinkError(error.message);
          else setIsRecovery(true);
          setIsChecking(false);
        }
        return;
      }

      // 2) PKCE flow: one-time code in the query string
      const code = query.get('code');
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (active) {
          if (error) setLinkError(error.message);
          else setIsRecovery(true);
          setIsChecking(false);
        }
        return;
      }

      // 3) The SDK may have already consumed the URL and created the session
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (data.session) {
        setIsRecovery(true);
      }
      setIsChecking(false);
    };

    init();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 6) {
      toast({ title: 'Error', description: 'Password must be at least 6 characters', variant: 'destructive' });
      return;
    }

    if (password !== confirmPassword) {
      toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      toast({ title: 'Success', description: 'Password updated successfully. You can now sign in.' });
      navigate(ADMIN_LOGIN_PATH);
    } catch (error: unknown) {
      toast({ title: 'Error', description: getErrorMessage(error, 'Failed to update password'), variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy via-navy-light to-navy p-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
      </div>
    );
  }

  if (!isRecovery) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy via-navy-light to-navy p-4">
        <Card className="w-full max-w-md border-0 shadow-2xl">
          <CardHeader className="space-y-2 text-center">
            <CardTitle className="font-display text-xl">Reset link no longer valid</CardTitle>
            <CardDescription>
              {linkError
                ? linkError
                : 'Reset links expire after 1 hour and can only be opened once. Request a new one below.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resendEmail">Email</Label>
              <Input
                id="resendEmail"
                type="email"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                placeholder="admin@vpproperties.lk"
                disabled={isResending}
              />
            </div>
            <Button className="w-full" variant="gold" onClick={handleResend} disabled={isResending}>
              {isResending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                'Send me a new reset link'
              )}
            </Button>
            <Button variant="link" onClick={() => navigate(ADMIN_LOGIN_PATH)} className="w-full">
              Back to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy via-navy-light to-navy p-4">
      <Card className="w-full max-w-md border-0 shadow-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy">
            <Building2 className="h-8 w-8 text-gold" />
          </div>
          <div>
            <CardTitle className="font-display text-2xl">Set New Password</CardTitle>
            <CardDescription>Enter your new password below</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isSubmitting}
              />
            </div>
            <Button type="submit" className="w-full" variant="gold" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Password'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
