import type { Response } from 'express';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';
import { requireAuth, type AuthRequest } from '../../../middleware/auth';

export { requireAuth };

export default async function handler(req: AuthRequest, res: Response): Promise<void> {
  const { password } = req.body as { password?: string };
  if (!password || password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters' });
    return;
  }
  try {
    const { error } = await getSupabaseAdmin().auth.admin.updateUserById(req.user!.id, { password });
    if (error) { res.status(400).json({ error: error.message }); return; }
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
}
