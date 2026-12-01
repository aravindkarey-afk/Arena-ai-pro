import type { Request, Response, NextFunction } from 'express';
import handler, { requireAdmin } from '../../../src/server/api/admin/users/[id]/PUT';

export default async function updateUser(req: Request, res: Response): Promise<void> {
  if (req.method !== 'PUT') { res.setHeader('Allow', 'PUT'); res.status(405).json({ error: 'Method not allowed' }); return; }
  const url = new URL(req.url ?? '/', 'https://vercel.invalid');
  const id = (req.query.id as string | undefined) ?? url.pathname.split('/').filter(Boolean).at(-1) ?? '';
  (req as Request & { params: { id: string } }).params = { id };
  const next: NextFunction = (error) => {
    if (error) { res.status(500).json({ error: 'Authorization check failed' }); return; }
    void handler(req, res);
  };
  await requireAdmin(req, res, next);
}
