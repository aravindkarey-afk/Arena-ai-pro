import type { Request, Response } from 'express';
import { getSupabaseAnon } from '../../../lib/supabase-admin';

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const supabase = getSupabaseAnon();
    const redirectTo = (req.headers.origin ?? '') + '/auth/callback';
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
    if (error) { res.status(400).json({ error: error.message }); return; }
    res.json({ url: data.url });
  } catch (err) { res.status(500).json({ error: String(err) }); }
}