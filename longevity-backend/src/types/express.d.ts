import 'express-serve-static-core';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'user' | 'admin' | 'coach';
  subscriptionTier?: 'basic' | 'pro' | 'coach';
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser;
    requestId?: string;
  }
}

