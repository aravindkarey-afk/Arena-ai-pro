import type { Response } from 'express';
import { requireAuth, type AuthRequest } from '../../middleware/auth';
import { getSupabaseAdmin } from '../../lib/supabase-admin';
export { requireAuth };
export default async function handler(req: AuthRequest, res: Response): Promise<void> {
  const { title, model } = req.body as { title: string; model: string };
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('conversations').insert({
      user_id: req.user!.id, title: title || 'New Chat', model: model || 'gpt-4o',
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(), message_count: 0
    } as never).select().single();
    if (error) { res.status(400).json({ error: error.message }); return; }
    res.status(201).json(data);
  } catch (err) { res.status(500).json({ error: String(err) }); }
}