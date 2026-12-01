import type { Request, Response, NextFunction } from 'express';
import getProfile, { requireAuth as requireGetAuth } from '../../src/server/api/users/profile/GET';
import updateProfile, { requireAuth as requirePutAuth } from '../../src/server/api/users/profile/PUT';

export default async function profile(req: Request, res: Response): Promise<void> {
  const handler = req.method === 'GET' ? getProfile : req.method === 'PUT' ? updateProfile : null;
  const guard = req.method === 'GET' ? requireGetAuth : requirePutAuth;
  if (!handler) { res.setHeader('Allow', 'GET, PUT'); res.status(405).json({ error: 'Method not allowed' }); return; }
  const next: NextFunction = (error) => {
    if (error) { res.status(500).json({ error: 'Authentication check failed' }); return; }
    void handler(req, res);
  };
  await guard(req, res, next);
}
