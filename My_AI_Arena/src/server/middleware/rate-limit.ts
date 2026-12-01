import type { Request, Response, NextFunction } from 'express';

const store = new Map<string, { count: number; reset: number }>();

export function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip ?? 'unknown';
    const now = Date.now();
    const entry = store.get(key);
    if (!entry || now > entry.reset) {
      store.set(key, { count: 1, reset: now + windowMs });
      next(); return;
    }
    if (entry.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please slow down.' }); return;
    }
    entry.count++;
    next();
  };
}