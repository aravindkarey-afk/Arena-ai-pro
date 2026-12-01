import type { Request, Response } from 'express';
import { getSupabaseAnon } from '../../../lib/supabase-admin';

export default async function handler(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };
  if (!email) { res.status(400).json({ error: 'email is required' }); return; }
  try {
    const supabase = getSupabaseAnon();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: req.headers.origin + '/reset-password',
    });
    if (error) { res.status(400).json({ error: error.message }); return; }
    res.json({ message: 'Password reset email sent' });
  } catch (err) { res.status(500).json({ error: String(err) }); }
}