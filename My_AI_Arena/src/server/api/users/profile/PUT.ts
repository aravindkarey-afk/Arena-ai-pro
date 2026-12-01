import type { Response } from 'express';
import { requireAuth, type AuthRequest } from '../../../middleware/auth';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';
export { requireAuth };
export default async function handler(req: AuthRequest, res: Response): Promise<void> {
  const { name, bio, avatar_url } = req.body as { name?: string; bio?: string; avatar_url?: string };
  try {
    const supabase = getSupabaseAdmin();
    const updates: Record<string, string> = { updated_at: new Date().toISOString() };
    if (name) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (avatar_url !== undefined) updates.avatar_url = avatar_url;
    const { data, error } = await supabase.from('profiles').update(updates as never).eq('id', req.user!.id).select().single();
    if (error) { res.status(400).json({ error: error.message }); return; }
    res.json(data);
  } catch (err) { res.status(500).json({ error: String(err) }); }
}