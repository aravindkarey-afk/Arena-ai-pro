import type { Response } from 'express';
import { requireAuth, type AuthRequest } from '../../../middleware/auth';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';
export { requireAuth };
export default async function handler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('profiles').select('*').eq('id', req.user!.id).single();
    if (error) { res.status(404).json({ error: 'Profile not found' }); return; }
    res.json(data);
  } catch (err) { res.status(500).json({ error: String(err) }); }
}