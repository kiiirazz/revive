import jwt from 'jsonwebtoken';
import { env } from '@config/env';
import { AuthenticatedUser } from '@types/express';

interface AccessTokenPayload {
  sub: string;
  email: string;
  role: string;
}

export const generateAccessToken = (payload: AccessTokenPayload): string => {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtAccessTtl });
};

export const generateRefreshToken = (payload: AccessTokenPayload): string => {
  return jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshTtl });
};

export const verifyAccessToken = (token: string): AuthenticatedUser => {
  const decoded = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
  return {
    id: decoded.sub as string,
    email: decoded.email as string,
    role: decoded.role as AuthenticatedUser['role'],
  };
};

export const verifyRefreshToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, env.jwtRefreshSecret) as jwt.JwtPayload;
  return {
    sub: decoded.sub as string,
    email: decoded.email as string,
    role: decoded.role as string,
  };
};

