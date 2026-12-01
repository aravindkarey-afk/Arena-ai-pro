import type { Response } from 'express';
import { requireAuth, type AuthRequest } from '../../middleware/auth';
import { getSupabaseAdmin } from '../../lib/supabase-admin';
export { requireAuth };
export default async function handler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('conversations')
      .select('id, title, model, created_at, updated_at, message_count')
      .eq('user_id', req.user!.id)
      .order('updated_at', { ascending: false })
      .limit(100);
    if (error) { res.status(400).json({ error: error.message }); return; }
    res.json(data ?? []);
  } catch (err) { res.status(500).json({ error: String(err) }); }
}