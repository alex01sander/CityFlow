import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { UserModel } from '../models/user.model';

dotenv.config();
import type { Secret } from 'jsonwebtoken';
const JWT_SECRET = (process.env.JWT_SECRET || 'dev-secret') as Secret;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, storeId } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { message: 'email and password are required', code: 'VALIDATION_ERROR' },
      });
    }

    const existing = await UserModel.findOne({ email });
    if (existing)
      return res.status(400).json({
        success: false,
        error: { message: 'Email already in use', code: 'VALIDATION_ERROR' },
      });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const created = await UserModel.create({ email, passwordHash: hash, storeId });

    return res.status(201).json({
      success: true,
      data: { id: created._id, email: created.email, storeId: created.storeId },
    });
  } catch (err: any) {
    console.error('Register error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({
        success: false,
        error: { message: 'email and password are required', code: 'VALIDATION_ERROR' },
      });

    const user = await UserModel.findOne({ email });
    if (!user)
      return res
        .status(401)
        .json({ success: false, error: { message: 'Invalid credentials', code: 'UNAUTHORIZED' } });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match)
      return res
        .status(401)
        .json({ success: false, error: { message: 'Invalid credentials', code: 'UNAUTHORIZED' } });

    const payload = {
      id: String(user._id),
      email: user.email,
      storeId: user.storeId ? String(user.storeId) : undefined,
    };
    const token = jwt.sign(payload as unknown as object, JWT_SECRET as unknown as jwt.Secret, {
      expiresIn: JWT_EXPIRES_IN,
    });

    return res.status(200).json({ success: true, data: { token } });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

export const me = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    if (!user)
      return res
        .status(401)
        .json({ success: false, error: { message: 'Not authenticated', code: 'UNAUTHORIZED' } });

    const dbUser = await UserModel.findById(user.id).select('-passwordHash');
    if (!dbUser)
      return res
        .status(404)
        .json({ success: false, error: { message: 'User not found', code: 'NOT_FOUND' } });

    return res.status(200).json({ success: true, data: dbUser });
  } catch (err: any) {
    console.error('Me error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};
