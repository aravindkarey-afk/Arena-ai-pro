import type { Response } from 'express';
import { requireAdmin, type AuthRequest } from '../../../middleware/auth';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';
export { requireAdmin };
export default async function handler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    const page = parseInt(req.query.page as string ?? '1');
    const limit = 20;
    const { data, error, count } = await supabase.from('profiles').select('*', { count: 'exact' })
      .order('created_at', { ascending: false }).range((page-1)*limit, page*limit-1);
    if (error) { res.status(400).json({ error: error.message }); return; }
    res.json({ users: data ?? [], total: count ?? 0, page, limit });
  } catch (err) { res.status(500).json({ error: String(err) }); }
}