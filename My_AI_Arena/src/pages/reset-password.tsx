import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { KeyRound, Loader2, Zap } from 'lucide-react';
import { api, setToken } from '@/lib/api-client';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = params.get('access_token');
    const type = params.get('type');
    if (accessToken && type === 'recovery') {
      setToken(accessToken);
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setReady(true);
    } else {
      setError('This password reset link is invalid or expired. Request a new link to continue.');
      setReady(false);
    }
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (password !== confirm) { setError('The passwords do not match.'); return; }
    setLoading(true);
    try {
      await api.auth.updatePassword(password);
      navigate('/login', { replace: true });
    } catch (err) {
      setError((err as Error).message || 'Could not update the password. Request a new reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet><title>Choose a new password — Arena AI</title><meta name="robots" content="noindex" /></Helmet>
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center"><Zap className="w-5 h-5 text-white" /></span>
              <span className="font-bold text-xl">Arena AI</span>
            </Link>
            <h1 className="text-2xl font-bold">Choose a new password</h1>
            <p className="mt-2 text-sm text-[hsl(var(--text-muted))]">Use at least 8 characters for your new password.</p>
          </div>
          <div className="rounded-2xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] p-6 sm:p-8">
            {error && <div role="alert" className="mb-4 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            {ready && <form onSubmit={submit} className="space-y-4">
              <label className="block text-sm font-medium">New password
                <input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-mid))] px-4 py-3 text-foreground outline-none focus:ring-2 focus:ring-primary/30" />
              </label>
              <label className="block text-sm font-medium">Confirm new password
                <input required minLength={8} type="password" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-mid))] px-4 py-3 text-foreground outline-none focus:ring-2 focus:ring-primary/30" />
              </label>
              <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-secondary py-3 font-semibold text-white disabled:opacity-50">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                {loading ? 'Updating…' : 'Update password'}
              </button>
            </form>}
            {!ready && <Link to="/forgot-password" className="block text-center text-sm text-primary hover:underline">Request a new reset link</Link>}
          </div>
        </div>
      </main>
    </>
  );
}
