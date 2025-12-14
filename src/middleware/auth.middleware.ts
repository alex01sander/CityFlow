import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import dotenv from 'dotenv';
import { TokenPayload } from '../types/auth';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { message: 'Authorization header missing or malformed', code: 'UNAUTHORIZED' },
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload | TokenPayload;

    // Normalize decoded into TokenPayload
    const user: TokenPayload = {
      id: (decoded as any).id
        ? String((decoded as any).id)
        : String((decoded as JwtPayload).sub || ''),
      email: (decoded as any).email || '',
      storeId: (decoded as any).storeId || undefined,
      iat: (decoded as JwtPayload).iat,
      exp: (decoded as JwtPayload).exp,
    };

    req.user = user;

    next();
  } catch (err: any) {
    return res.status(401).json({
      success: false,
      error: { message: 'Invalid or expired token', code: 'UNAUTHORIZED' },
    });
  }
};
