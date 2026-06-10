import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken, verifyRefreshToken, generateTokens } from './jwt';
import { JWTPayload, UserRole } from '../types';
import { UserModel } from '../db/models';
import { connectDB } from '../db/connection';

export interface AuthRequest extends NextRequest {
  user?: JWTPayload;
}

export async function authMiddleware(request: AuthRequest) {
  const token = request.headers.get('authorization')?.split(' ')[1];
  const refreshToken = request.cookies.get('refreshToken')?.value;

  if (!token && !refreshToken) {
    return NextResponse.json(
      { error: 'No authentication token provided' },
      { status: 401 }
    );
  }

  // Try to verify access token
  if (token) {
    const payload = verifyAccessToken(token);
    if (payload) {
      request.user = payload;
      return null;
    }
  }

  // Try to use refresh token
  if (refreshToken) {
    const payload = verifyRefreshToken(refreshToken);
    if (payload) {
      try {
        await connectDB();
        const user = await UserModel.findById(payload.userId);

        if (!user) {
          return NextResponse.json(
            { error: 'User not found' },
            { status: 401 }
          );
        }

        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = generateTokens(
          user._id!.toString(),
          user.email,
          user.role
        );

        const response = NextResponse.json({ success: true });
        response.cookies.set('refreshToken', newRefreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 7 * 24 * 60 * 60,
        });

        request.user = {
          userId: user._id!.toString(),
          email: user.email,
          role: user.role,
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + 15 * 60,
        };

        return null;
      } catch (error) {
        console.error('[v0] Error refreshing token:', error);
        return NextResponse.json(
          { error: 'Authentication service error' },
          { status: 500 }
        );
      }
    }
  }

  return NextResponse.json(
    { error: 'Invalid or expired token' },
    { status: 401 }
  );
}

export function requireAuth(allowedRoles?: UserRole[]) {
  return async (request: AuthRequest) => {
    const error = await authMiddleware(request);
    if (error) return error;

    if (!request.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (allowedRoles && !allowedRoles.includes(request.user.role)) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    return null;
  };
}

export function extractToken(request: NextRequest): string | null {
  return request.headers.get('authorization')?.split(' ')[1] || null;
}

export function extractRefreshToken(request: NextRequest): string | null {
  return request.cookies.get('refreshToken')?.value || null;
}
