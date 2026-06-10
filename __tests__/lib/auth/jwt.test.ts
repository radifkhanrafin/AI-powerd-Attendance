import {
  generateTokens,
  verifyAccessToken,
  verifyRefreshToken,
  decodeToken,
} from '@/lib/auth/jwt';
import jwt from 'jsonwebtoken';

const JWT_SECRET =
  process.env.JWT_SECRET ||
  '7f9b8c2e4d1a6b5c9e8f7a3d2c1b4e6f9a8d7c5b3e1f2a4d6c8e9f7a1b3d5c7';
const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET ||
  '9c4e7a1d8f2b5c6e3a9d7b4f1e8c2a5d6f9b3e7a1c4d8e2f5b6c9a3d7e1f4b8';

describe('JWT utilities', () => {
  const userId = '507f1f77bcf86cd799439011';
  const email = 'test@example.com';
  const role = 'teacher' as const;

  describe('generateTokens', () => {
    it('should return an accessToken and refreshToken', () => {
      const tokens = generateTokens(userId, email, role);
      expect(tokens).toHaveProperty('accessToken');
      expect(tokens).toHaveProperty('refreshToken');
      expect(typeof tokens.accessToken).toBe('string');
      expect(typeof tokens.refreshToken).toBe('string');
    });

    it('should produce a valid access token with correct payload', () => {
      const { accessToken } = generateTokens(userId, email, role);
      const decoded = jwt.verify(accessToken, JWT_SECRET) as Record<string, unknown>;
      expect(decoded.userId).toBe(userId);
      expect(decoded.email).toBe(email);
      expect(decoded.role).toBe(role);
    });

    it('should produce a valid refresh token containing userId', () => {
      const { refreshToken } = generateTokens(userId, email, role);
      const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as Record<string, unknown>;
      expect(decoded.userId).toBe(userId);
    });
  });

  describe('verifyAccessToken', () => {
    it('should return the payload for a valid token', () => {
      const { accessToken } = generateTokens(userId, email, role);
      const payload = verifyAccessToken(accessToken);
      expect(payload).not.toBeNull();
      expect(payload!.userId).toBe(userId);
      expect(payload!.email).toBe(email);
      expect(payload!.role).toBe(role);
    });

    it('should return null for an invalid token', () => {
      expect(verifyAccessToken('invalid.token.here')).toBeNull();
    });

    it('should return null for an expired token', () => {
      const expired = jwt.sign(
        { userId, email, role },
        JWT_SECRET,
        { expiresIn: '0s' },
      );
      expect(verifyAccessToken(expired)).toBeNull();
    });

    it('should return null for a token signed with wrong secret', () => {
      const bad = jwt.sign({ userId, email, role }, 'wrong-secret', { expiresIn: '15m' });
      expect(verifyAccessToken(bad)).toBeNull();
    });
  });

  describe('verifyRefreshToken', () => {
    it('should return { userId } for a valid refresh token', () => {
      const { refreshToken } = generateTokens(userId, email, role);
      const payload = verifyRefreshToken(refreshToken);
      expect(payload).not.toBeNull();
      expect(payload!.userId).toBe(userId);
    });

    it('should return null for an invalid refresh token', () => {
      expect(verifyRefreshToken('bad')).toBeNull();
    });

    it('should return null for a token signed with wrong secret', () => {
      const bad = jwt.sign({ userId }, 'wrong-secret', { expiresIn: '7d' });
      expect(verifyRefreshToken(bad)).toBeNull();
    });
  });

  describe('decodeToken', () => {
    it('should decode a valid token without verification', () => {
      const { accessToken } = generateTokens(userId, email, role);
      const decoded = decodeToken(accessToken);
      expect(decoded).not.toBeNull();
      expect(decoded!.userId).toBe(userId);
      expect(decoded!.email).toBe(email);
      expect(decoded!.role).toBe(role);
    });

    it('should decode a token even if signed with a different secret', () => {
      const token = jwt.sign({ userId, email, role }, 'other-secret');
      const decoded = decodeToken(token);
      expect(decoded).not.toBeNull();
      expect(decoded!.userId).toBe(userId);
    });

    it('should return null for a completely malformed string', () => {
      expect(decodeToken('not-a-jwt')).toBeNull();
    });
  });
});
