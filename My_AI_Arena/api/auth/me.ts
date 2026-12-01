import type { Request, Response, NextFunction } from 'express';
import handler, { requireAuth } from '../../src/server/api/auth/me/GET';

// Vercel serverless route with the same auth middleware as the local Express app.
export default function me(req: Request, res: Response): void {
  const next: NextFunction = (error) => {
    if (error) {
      res.status(500).json({ error: 'Authentication check failed' });
      return;
    }
    void handler(req, res);
  };
  void requireAuth(req, res, next);
}
