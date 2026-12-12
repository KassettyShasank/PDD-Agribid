import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export type AuthRole = 'farmer' | 'dealer' | 'admin';

export interface AuthPayload {
  userId: string;
  role: AuthRole;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload;
    }
  }
}

const JWT_SECRET =
  process.env.JWT_SECRET || 'agribid-dev-jwt-secret-change-in-prod';

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    if (!decoded?.userId || !decoded?.role) {
      res.status(401).json({ error: 'Invalid authentication token' });
      return;
    }
    req.auth = { userId: String(decoded.userId), role: decoded.role };
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Please login again.' });
  }
}

export function requireRole(...roles: AuthRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.auth) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!roles.includes(req.auth.role)) {
      res.status(403).json({ error: 'Forbidden for your account role' });
      return;
    }
    next();
  };
}
