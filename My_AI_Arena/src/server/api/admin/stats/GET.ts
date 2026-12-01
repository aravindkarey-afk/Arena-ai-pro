import type { Response } from 'express';
import { requireAdmin, type AuthRequest } from '../../../middleware/auth';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';
export { requireAdmin };
export default async function handler(_req: AuthRequest, res: Response): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    const [users, convs, msgs, usage] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact' }),
      supabase.from('conversations').select('id', { count: 'exact' }),
      supabase.from('messages').select('id', { count: 'exact' }),
      supabase.from('usage_logs').select('model, tokens_used').order('created_at', { ascending: false }).limit(500),
    ]);
    const modelUsage: Record<string, number> = {};
    for (const row of (usage.data ?? []) as { model: string; tokens_used: number }[]) {
      modelUsage[row.model] = (modelUsage[row.model] ?? 0) + 1;
    }
    res.json({
      totalUsers: users.count ?? 0,
      totalConversations: convs.count ?? 0,
      totalMessages: msgs.count ?? 0,
      modelUsage,
    });
  } catch (err) { res.status(500).json({ error: String(err) }); }
}