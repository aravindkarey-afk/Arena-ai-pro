import type { Response } from 'express';
import { requireAuth, type AuthRequest } from '../../middleware/auth';
import { getSupabaseAdmin } from '../../lib/supabase-admin';
export { requireAuth };
export default async function handler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    const userId = req.user!.id;
    const [convResult, msgResult, usageResult] = await Promise.all([
      supabase.from('conversations').select('id', { count: 'exact' }).eq('user_id', userId),
      supabase.from('messages').select('id', { count: 'exact' }).eq('user_id', userId),
      supabase.from('usage_logs').select('model, tokens_used').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
    ]);
    const modelUsage: Record<string, number> = {};
    for (const row of (usageResult.data ?? []) as { model: string; tokens_used: number }[]) {
      modelUsage[row.model] = (modelUsage[row.model] ?? 0) + (row.tokens_used ?? 0);
    }
    res.json({
      conversations: convResult.count ?? 0,
      messages: msgResult.count ?? 0,
      modelUsage,
    });
  } catch (err) { res.status(500).json({ error: String(err) }); }
}