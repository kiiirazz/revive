import { db } from '@config/database';
import { comparePassword, hashPassword } from '@utils/password';
import { AppError } from '@utils/errors';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '@utils/tokens';
import { InsertUserProfile, User } from '@models/database';
import { v4 as uuid } from 'uuid';
import { createHash } from 'crypto';

interface RegisterInput {
  email: string;
  password: string;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

const computeHash = (value: string): string => createHash('sha256').update(value).digest('hex');

const sanitizeUser = (user: User): Omit<User, 'password_hash' | 'refresh_token_hash'> => {
  const { password_hash, refresh_token_hash, ...rest } = user;
  return rest;
};

const buildTokens = async (user: User): Promise<AuthTokens> => {
  const payload = { sub: user.id, email: user.email, role: user.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  await db
    .updateTable('users')
    .set({ refresh_token_hash: computeHash(refreshToken), last_login_at: new Date() })
    .where('id', '=', user.id)
    .execute();

  return { accessToken, refreshToken };
};

const createProfile = async (userId: string): Promise<void> => {
  const profile: InsertUserProfile = {
    user_id: userId,
    age: null,
    sex: null,
    height_cm: null,
    weight_kg: null,
    goals: [],
    health_conditions: [],
    consent_data_sharing: false,
    consent_wearables: false,
  };

  await db.insertInto('user_profiles').values(profile).execute();
};

export const authService = {
  register: async (input: RegisterInput): Promise<{ user: ReturnType<typeof sanitizeUser>; tokens: AuthTokens }> => {
    const existingUser = await db
      .selectFrom('users')
      .selectAll()
      .where('email', '=', input.email.toLowerCase())
      .executeTakeFirst();

    if (existingUser) {
      throw new AppError('Email already in use', 409);
    }

    const id = uuid();
    const password_hash = await hashPassword(input.password);

    const [user] = await db
      .insertInto('users')
      .values({
        id,
        email: input.email.toLowerCase(),
        password_hash,
        role: 'user',
        email_verified: false,
        refresh_token_hash: null,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .returningAll()
      .execute();

    await createProfile(user.id);
    const tokens = await buildTokens(user);
    return { user: sanitizeUser(user), tokens };
  },

  login: async (email: string, password: string) => {
    const user = await db.selectFrom('users').selectAll().where('email', '=', email.toLowerCase()).executeTakeFirst();
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }
    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) {
      throw new AppError('Invalid credentials', 401);
    }
    const tokens = await buildTokens(user);
    return { user: sanitizeUser(user), tokens };
  },

  refresh: async (refreshToken: string) => {
    const payload = verifyRefreshToken(refreshToken);
    const user = await db.selectFrom('users').selectAll().where('id', '=', payload.sub).executeTakeFirst();
    if (!user || !user.refresh_token_hash) {
      throw new AppError('Invalid refresh token', 401);
    }
    if (computeHash(refreshToken) !== user.refresh_token_hash) {
      throw new AppError('Invalid refresh token', 401);
    }
    const tokens = await buildTokens(user);
    return { user: sanitizeUser(user), tokens };
  },

  logout: async (userId: string) => {
    await db
      .updateTable('users')
      .set({ refresh_token_hash: null })
      .where('id', '=', userId)
      .execute();
  },
};

