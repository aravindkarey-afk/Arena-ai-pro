import type { Request, Response, NextFunction } from 'express';
import handler, { requireAdmin } from '../../src/server/api/admin/stats/GET';

export default async function adminStats(req: Request, res: Response): Promise<void> {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); res.status(405).json({ error: 'Method not allowed' }); return; }
  const next: NextFunction = (error) => {
    if (error) { res.status(500).json({ error: 'Authorization check failed' }); return; }
    void handler(req, res);
  };
  await requireAdmin(req, res, next);
}
