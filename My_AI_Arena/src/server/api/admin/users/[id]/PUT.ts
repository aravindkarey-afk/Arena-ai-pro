import type { Response } from 'express';
import { requireAdmin, type AuthRequest } from '../../../../middleware/auth';
import { getSupabaseAdmin } from '../../../../lib/supabase-admin';
export { requireAdmin };
export default async function handler(req: AuthRequest<{ id: string }>, res: Response): Promise<void> {
  const { role, is_banned } = req.body as { role?: string; is_banned?: boolean };
  try {
    const supabase = getSupabaseAdmin();
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (role) updates.role = role;
    if (is_banned !== undefined) updates.is_banned = is_banned;
    const { data, error } = await supabase.from('profiles').update(updates as never).eq('id', req.params.id).select().single();
    if (error) { res.status(400).json({ error: error.message }); return; }
    res.json(data);
  } catch (err) { res.status(500).json({ error: String(err) }); }
}