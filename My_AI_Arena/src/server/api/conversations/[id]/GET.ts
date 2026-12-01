import type { Response } from 'express';
import { requireAuth, type AuthRequest } from '../../../middleware/auth';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';
export { requireAuth };
export default async function handler(req: AuthRequest<{ id: string }>, res: Response): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    const { data: conv } = await supabase.from('conversations').select('*').eq('id', req.params.id).eq('user_id', req.user!.id).single();
    if (!conv) { res.status(404).json({ error: 'Conversation not found' }); return; }
    const { data: messages } = await supabase.from('messages').select('*').eq('conversation_id', req.params.id).order('created_at', { ascending: true });
    res.json({ ...(conv as Record<string, unknown>), messages: messages ?? [] });
  } catch (err) { res.status(500).json({ error: String(err) }); }
}