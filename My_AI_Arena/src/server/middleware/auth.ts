import type { Request, Response, NextFunction } from 'express';
import { getSupabaseAdmin } from '../lib/supabase-admin';

export interface AuthRequest<P = Record<string, string>> extends Request<P> {
  user?: { id: string; email: string; role: string; };
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) { res.status(401).json({ error: 'Unauthorized' }); return; }
  try {
    const supabase = getSupabaseAdmin();
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) { res.status(401).json({ error: 'Invalid token' }); return; }
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    const profileData = profile as { role?: string } | null;
    req.user = { id: user.id, email: user.email ?? '', role: profileData?.role ?? 'user' };
    next();
  } catch { res.status(401).json({ error: 'Auth error' }); }
}

export async function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  await requireAuth(req, res, async () => {
    if (req.user?.role !== 'admin') { res.status(403).json({ error: 'Admin access required' }); return; }
    next();
  });
}

export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction): void {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) { next(); return; }
  const supabase = getSupabaseAdmin();
  supabase.auth.getUser(token).then(({ data: { user } }) => {
    if (user) {
      supabase.from('profiles').select('role').eq('id', user.id).single().then(({ data: profile }) => {
        const pd = profile as { role?: string } | null;
        req.user = { id: user.id, email: user.email ?? '', role: pd?.role ?? 'user' };
        next();
      });
    } else next();
  }).catch(() => next());
}