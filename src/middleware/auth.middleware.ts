import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res
        .status(401)
        .json({
          success: false,
          error: { message: 'Authorization header missing or malformed', code: 'UNAUTHORIZED' },
        });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    // attach user info to request
    (req as any).user = { id: decoded.id, email: decoded.email, storeId: decoded.storeId };

    next();
  } catch (err: any) {
    return res
      .status(401)
      .json({
        success: false,
        error: { message: 'Invalid or expired token', code: 'UNAUTHORIZED' },
      });
  }
};
