import type { Response } from 'express';
import { requireAuth, type AuthRequest } from '../../../middleware/auth';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';
export { requireAuth };
export default async function handler(req: AuthRequest<{ id: string }>, res: Response): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    await supabase.from('messages').delete().eq('conversation_id', req.params.id);
    const { error } = await supabase.from('conversations').delete().eq('id', req.params.id).eq('user_id', req.user!.id);
    if (error) { res.status(400).json({ error: error.message }); return; }
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: String(err) }); }
}