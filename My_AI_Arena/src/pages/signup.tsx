import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Zap, Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { signup } from 'virtual:content';

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { await register(email, password, name); setSuccess(true); }
    catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    try {
      const { api } = await import('@/lib/api-client');
      const { url } = await api.auth.googleUrl();
      window.location.href = url;
    } catch (err) { setError((err as Error).message); }
  };

  void navigate;

  return (
    <>
      <Helmet><title>Sign Up — AI Arena Pro</title><meta name="description" content="Create your free AI Arena Pro account and start chatting with the world's best AI models." /></Helmet>
      <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center"><Zap className="w-5 h-5 text-white" /></div>
              <span className="font-bold text-xl text-foreground">AI Arena Pro</span>
            </Link>
            <h1 className="text-2xl font-bold text-foreground">{signup.hero.title}</h1>
            <p className="text-[hsl(var(--text-muted))] mt-1">{signup.hero.subtitle}</p>
          </div>
          {success ? (
            <div className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl p-8 text-center">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-foreground mb-2">{signup.success.title}</h2>
              <p className="text-[hsl(var(--text-muted))] text-sm">{signup.success.message}</p>
              <Link to="/login" className="mt-6 inline-block text-primary hover:underline text-sm">{signup.success.backLink}</Link>
            </div>
          ) : (
            <div className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl p-8">
              <button onClick={handleGoogle} className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-mid))] hover:bg-[hsl(var(--surface-subtle))] text-foreground text-sm font-medium transition-colors mb-6">
                <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                {signup.form.googleButton}
              </button>
              <div className="flex items-center gap-3 mb-6"><div className="flex-1 h-px bg-[hsl(var(--border-subtle))]" /><span className="text-xs text-[hsl(var(--text-faint))]">or</span><div className="flex-1 h-px bg-[hsl(var(--border-subtle))]" /></div>
              {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Full Name</label>
                  <input value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)} type="text" required placeholder={signup.form.namePlaceholder} className="w-full px-4 py-3 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))] text-foreground placeholder:text-[hsl(var(--text-faint))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
                  <input value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} type="email" required placeholder={signup.form.emailPlaceholder} className="w-full px-4 py-3 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))] text-foreground placeholder:text-[hsl(var(--text-faint))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Password</label>
                  <div className="relative">
                    <input value={password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} type={showPw ? 'text' : 'password'} required placeholder={signup.form.passwordPlaceholder} className="w-full px-4 py-3 pr-12 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))] text-foreground placeholder:text-[hsl(var(--text-faint))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all" />
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--text-faint))] hover:text-foreground">{showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Creating account...</> : signup.form.submitButton}
                </button>
              </form>
              <p className="text-center text-sm text-[hsl(var(--text-muted))] mt-6">{signup.form.loginPrompt} <Link to="/login" className="text-primary hover:underline">{signup.form.loginLink}</Link></p>
            </div>
          )}
        </motion.div>
      </div>
    </>
  );
}