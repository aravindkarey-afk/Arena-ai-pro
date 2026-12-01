import type { Response } from 'express';
import { requireAuth, type AuthRequest } from '../../../middleware/auth';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';

export { requireAuth };

export default async function handler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', req.user!.id).single();
    res.json({ user: req.user, profile });
  } catch (err) { res.status(500).json({ error: String(err) }); }
}