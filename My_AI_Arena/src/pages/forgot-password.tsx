import { useState } from 'react';
import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Zap, Loader2, CheckCircle, ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api-client';
import { forgot_password } from 'virtual:content';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { await api.auth.resetPassword(email); setSent(true); }
    catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  };

  return (
    <>
      <Helmet><title>Reset Password — AI Arena Pro</title><meta name="description" content="Reset your AI Arena Pro password. Enter your email to receive a secure reset link." /></Helmet>
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center"><Zap className="w-5 h-5 text-white" /></div>
              <span className="font-bold text-xl text-foreground">AI Arena Pro</span>
            </Link>
            <h1 className="text-2xl font-bold text-foreground">{forgot_password.hero.title}</h1>
            <p className="text-[hsl(var(--text-muted))] mt-1">{forgot_password.hero.subtitle}</p>
          </div>
          <div className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl p-8">
            {sent ? (
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h2 className="text-lg font-semibold text-foreground mb-2">{forgot_password.success.title}</h2>
                <p className="text-[hsl(var(--text-muted))] text-sm mb-6">{forgot_password.success.message}</p>
                <Link to="/login" className="text-primary hover:underline text-sm">{forgot_password.success.backLink}</Link>
              </div>
            ) : (
              <>
                {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Email address</label>
                    <input value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} type="email" required placeholder={forgot_password.form.emailPlaceholder} className="w-full px-4 py-3 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))] text-foreground placeholder:text-[hsl(var(--text-faint))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all" />
                  </div>
                  <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                    {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Sending...</> : forgot_password.form.submitButton}
                  </button>
                </form>
                <Link to="/login" className="flex items-center justify-center gap-1.5 mt-6 text-sm text-[hsl(var(--text-muted))] hover:text-foreground transition-colors"><ArrowLeft className="w-3.5 h-3.5" />{forgot_password.form.backLink}</Link>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </>
  );
}