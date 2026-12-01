import type { Request, Response } from 'express';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';

export default async function handler(req: Request, res: Response): Promise<void> {
  const { email, password, name } = req.body as { email: string; password: string; name: string };
  if (!email || !password || !name) { res.status(400).json({ error: 'email, password and name are required' }); return; }
  if (password.length < 8) { res.status(400).json({ error: 'Password must be at least 8 characters' }); return; }
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.admin.createUser({
      email, password, email_confirm: false,
      user_metadata: { name, avatar_url: '' },
    });
    if (error) { res.status(400).json({ error: error.message }); return; }
    await supabase.from('profiles').upsert({ id: data.user.id, name, email, role: 'user', created_at: new Date().toISOString() } as never);
    res.status(201).json({ message: 'Account created. Please check your email to verify.' });
  } catch (err) { res.status(500).json({ error: String(err) }); }
}