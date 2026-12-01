import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Loader2 } from 'lucide-react';
import { setToken } from '@/lib/api-client';

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  useEffect(() => {
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.replace('#', '?'));
    const token = params.get('access_token');
    if (token) { setToken(token); navigate('/dashboard'); }
    else navigate('/login');
  }, [navigate]);
  return (
    <>
      <Helmet><title>Signing in — AI Arena Pro</title><meta name="description" content="Completing sign in to AI Arena Pro." /><meta name="robots" content="noindex" /></Helmet>
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="sr-only">Signing in to AI Arena Pro</h1>
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
          <p className="text-[hsl(var(--text-muted))] text-sm">Signing you in...</p>
        </div>
      </div>
    </>
  );
}