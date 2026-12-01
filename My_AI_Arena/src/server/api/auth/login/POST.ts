import type { Request, Response } from 'express';
import { getSupabaseAnon } from '../../../lib/supabase-admin';

export default async function handler(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email: string; password: string };
  if (!email || !password) { res.status(400).json({ error: 'email and password are required' }); return; }
  try {
    const supabase = getSupabaseAnon();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { res.status(401).json({ error: error.message }); return; }
    const { data: profile } = await getSupabaseAnon().from('profiles').select('*').eq('id', data.user.id).single();
    res.json({ session: data.session, user: { ...data.user, profile } });
  } catch (err) { res.status(500).json({ error: String(err) }); }
}