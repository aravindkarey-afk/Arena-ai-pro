import type { Request, Response, NextFunction } from 'express';
import listConversations, { requireAuth as requireGetAuth } from '../../src/server/api/conversations/GET';
import createConversation, { requireAuth as requirePostAuth } from '../../src/server/api/conversations/POST';

export default async function conversations(req: Request, res: Response): Promise<void> {
  const handler = req.method === 'GET' ? listConversations : req.method === 'POST' ? createConversation : null;
  const guard = req.method === 'GET' ? requireGetAuth : requirePostAuth;
  if (!handler) { res.setHeader('Allow', 'GET, POST'); res.status(405).json({ error: 'Method not allowed' }); return; }
  const next: NextFunction = (error) => {
    if (error) { res.status(500).json({ error: 'Authentication check failed' }); return; }
    void handler(req, res);
  };
  await guard(req, res, next);
}
