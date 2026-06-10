import jwt from 'jsonwebtoken';
import { JWTPayload, UserRole } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || '7f9b8c2e4d1a6b5c9e8f7a3d2c1b4e6f9a8d7c5b3e1f2a4d6c8e9f7a1b3d5c7';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || '9c4e7a1d8f2b5c6e3a9d7b4f1e8c2a5d6f9b3e7a1c4d8e2f5b6c9a3d7e1f4b8';

export function generateTokens(userId: string, email: string, role: UserRole) {
  const accessToken = jwt.sign(
    {
      userId,
      email,
      role,
    },
    JWT_SECRET,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    {
      userId,
    },
    JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
}

export function verifyAccessToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    return decoded;
  } catch (error) {
    console.warn('[jwt] Access token verification failed:', (error as Error).message);
    return null;
  }
}

// Alias for backward compatibility
export const verifyToken = verifyAccessToken;

export function verifyRefreshToken(token: string): { userId: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_REFRESH_SECRET) as { userId: string };
    return decoded;
  } catch (error) {
    console.warn('[jwt] Refresh token verification failed:', (error as Error).message);
    return null;
  }
}

export function decodeToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.decode(token) as JWTPayload;
    return decoded;
  } catch (error) {
    console.warn('[jwt] Token decode failed:', (error as Error).message);
    return null;
  }
}
