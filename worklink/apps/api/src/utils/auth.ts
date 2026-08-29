import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev') as any;
    (req as any).userId = payload.sub;
    (req as any).role = payload.role;
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

export function requireRole(role: 'user' | 'provider' | 'admin') {
  return (req: Request, res: Response, next: NextFunction) => {
    if ((req as any).role !== role) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}
