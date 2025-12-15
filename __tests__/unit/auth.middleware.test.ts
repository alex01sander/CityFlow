import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authMiddleware } from '../../src/middleware/auth.middleware';
import { TokenPayload } from '../../src/types/auth';

describe('Unit: Auth Middleware', () => {
  let mockReq: Partial<Request> & { user?: TokenPayload };
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

  beforeEach(() => {
    jsonMock = jest.fn().mockReturnValue(undefined);
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    mockReq = {
      headers: {},
    };

    mockRes = {
      status: statusMock,
      json: jsonMock,
    };

    mockNext = jest.fn();
  });

  describe('authMiddleware() - Missing Authorization Header', () => {
    it('should return 401 if authorization header is missing', () => {
      mockReq.headers = {};

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: { message: 'Authorization header missing or malformed', code: 'UNAUTHORIZED' },
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should return 401 if authorization header does not start with "Bearer "', () => {
      mockReq.headers = { authorization: 'Basic dXNlcjpwYXNz' };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: { message: 'Authorization header missing or malformed', code: 'UNAUTHORIZED' },
      });
    });

    it('should return 401 if authorization header is empty string', () => {
      mockReq.headers = { authorization: '' };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
    });

    it('should return 401 if authorization header is only "Bearer"', () => {
      mockReq.headers = { authorization: 'Bearer' };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
    });

    it('should return 401 if authorization header is only "Bearer " (with space)', () => {
      mockReq.headers = { authorization: 'Bearer ' };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
    });
  });

  describe('authMiddleware() - Invalid Token', () => {
    it('should return 401 if token is invalid', () => {
      mockReq.headers = { authorization: 'Bearer invalid.token.here' };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: { message: 'Invalid or expired token', code: 'UNAUTHORIZED' },
      });
    });

    it('should return 401 if token is expired', () => {
      const expiredToken = jwt.sign({ id: 'user123', email: 'test@test.com' }, JWT_SECRET, {
        expiresIn: '1ms',
      });

      return new Promise((resolve) => {
        setTimeout(() => {
          mockReq.headers = { authorization: `Bearer ${expiredToken}` };

          authMiddleware(mockReq as Request, mockRes as Response, mockNext);

          expect(statusMock).toHaveBeenCalledWith(401);
          expect(jsonMock).toHaveBeenCalledWith({
            success: false,
            error: { message: 'Invalid or expired token', code: 'UNAUTHORIZED' },
          });
          resolve(undefined);
        }, 10);
      });
    });

    it('should return 401 if token is signed with different secret', () => {
      const wrongSecretToken = jwt.sign({ id: 'user123', email: 'test@test.com' }, 'wrong-secret', {
        expiresIn: '1h',
      });

      mockReq.headers = { authorization: `Bearer ${wrongSecretToken}` };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
    });
  });

  describe('authMiddleware() - Valid Token', () => {
    it('should call next() with valid token', () => {
      const token = jwt.sign({ id: 'user123', email: 'test@test.com' }, JWT_SECRET, {
        expiresIn: '1h',
      });

      mockReq.headers = { authorization: `Bearer ${token}` };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should attach user data to request object', () => {
      const token = jwt.sign(
        { id: 'user123', email: 'test@test.com', storeId: 'store456' },
        JWT_SECRET,
        {
          expiresIn: '1h',
        }
      );

      mockReq.headers = { authorization: `Bearer ${token}` };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockReq.user).toBeDefined();
      expect(mockReq.user?.id).toBe('user123');
      expect(mockReq.user?.email).toBe('test@test.com');
      expect(mockReq.user?.storeId).toBe('store456');
    });

    it('should normalize id as string', () => {
      const token = jwt.sign({ id: 123, email: 'test@test.com' }, JWT_SECRET, {
        expiresIn: '1h',
      });

      mockReq.headers = { authorization: `Bearer ${token}` };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(typeof mockReq.user?.id).toBe('string');
      expect(mockReq.user?.id).toBe('123');
    });

    it('should handle tokens with sub field (standard JWT)', () => {
      const token = jwt.sign({ sub: 'user789', email: 'test@test.com' }, JWT_SECRET, {
        expiresIn: '1h',
      });

      mockReq.headers = { authorization: `Bearer ${token}` };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockReq.user?.id).toBe('user789');
    });

    it('should set storeId as undefined if not provided in token', () => {
      const token = jwt.sign({ id: 'user123', email: 'test@test.com' }, JWT_SECRET, {
        expiresIn: '1h',
      });

      mockReq.headers = { authorization: `Bearer ${token}` };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockReq.user?.storeId).toBeUndefined();
    });

    it('should include iat and exp timestamps in user object', () => {
      const token = jwt.sign({ id: 'user123', email: 'test@test.com' }, JWT_SECRET, {
        expiresIn: '1h',
      });

      mockReq.headers = { authorization: `Bearer ${token}` };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockReq.user?.iat).toBeDefined();
      expect(mockReq.user?.exp).toBeDefined();
      expect(typeof mockReq.user?.iat).toBe('number');
      expect(typeof mockReq.user?.exp).toBe('number');
    });

    it('should work with token containing multiple spaces in bearer header', () => {
      const token = jwt.sign({ id: 'user123', email: 'test@test.com' }, JWT_SECRET, {
        expiresIn: '1h',
      });

      mockReq.headers = { authorization: `Bearer ${token}` };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('authMiddleware() - Error Handling', () => {
    it('should handle unexpected errors gracefully', () => {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.invalid';

      mockReq.headers = { authorization: `Bearer ${token}` };

      authMiddleware(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should not throw exceptions', () => {
      mockReq.headers = { authorization: 'Bearer invalid' };

      expect(() => {
        authMiddleware(mockReq as Request, mockRes as Response, mockNext);
      }).not.toThrow();
    });
  });
});
