import type { Request, Response, NextFunction } from 'express';
import getConversation, { requireAuth as requireGetAuth } from '../../src/server/api/conversations/[id]/GET';
import deleteConversation, { requireAuth as requireDeleteAuth } from '../../src/server/api/conversations/[id]/DELETE';

export default async function conversation(req: Request, res: Response): Promise<void> {
  const handler = req.method === 'GET' ? getConversation : req.method === 'DELETE' ? deleteConversation : null;
  const guard = req.method === 'GET' ? requireGetAuth : requireDeleteAuth;
  if (!handler) { res.setHeader('Allow', 'GET, DELETE'); res.status(405).json({ error: 'Method not allowed' }); return; }
  const url = new URL(req.url ?? '/', 'https://vercel.invalid');
  const id = (req.query.id as string | undefined) ?? url.pathname.split('/').filter(Boolean).at(-1) ?? '';
  (req as Request & { params: { id: string } }).params = { id };
  const next: NextFunction = (error) => {
    if (error) { res.status(500).json({ error: 'Authentication check failed' }); return; }
    void handler(req, res);
  };
  await guard(req, res, next);
}
