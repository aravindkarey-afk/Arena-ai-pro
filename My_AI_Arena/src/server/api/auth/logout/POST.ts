import type { Response } from 'express';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';
import type { AuthRequest } from '../../../middleware/auth';

export default async function handler(req: AuthRequest, res: Response): Promise<void> {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token) {
    try {
      const supabase = getSupabaseAdmin();
      await supabase.auth.admin.signOut(token);
    } catch { /* ignore */ }
  }
  res.json({ message: 'Logged out' });
}