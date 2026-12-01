import type { Request, Response, NextFunction } from 'express';
import handler, { requireAuth } from '../src/server/api/stats/GET';

export default async function stats(req: Request, res: Response): Promise<void> {
  const next: NextFunction = (error) => {
    if (error) { res.status(500).json({ error: 'Authentication check failed' }); return; }
    void handler(req, res);
  };
  await requireAuth(req, res, next);
}
