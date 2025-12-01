import { db } from '@config/database';
import { AppError } from '@utils/errors';
import { UpdateUserProfile } from '@models/database';

interface UpdateProfileInput {
  age?: number;
  sex?: 'male' | 'female' | 'other';
  height_cm?: number;
  weight_kg?: number;
  goals?: string[];
  health_conditions?: string[];
}

interface UpdateConsentInput {
  consent_data_sharing?: boolean;
  consent_wearables?: boolean;
}

export const profileService = {
  getProfile: async (userId: string) => {
    const profile = await db
      .selectFrom('user_profiles')
      .selectAll()
      .where('user_id', '=', userId)
      .executeTakeFirst();

    if (!profile) {
      throw new AppError('Profile not found', 404);
    }
    return profile;
  },

  updateProfile: async (userId: string, payload: UpdateProfileInput) => {
    const profile = await db
      .updateTable('user_profiles')
      .set({
        ...payload,
        goals: payload.goals ?? [],
        health_conditions: payload.health_conditions ?? [],
        updated_at: new Date(),
      } as UpdateUserProfile)
      .where('user_id', '=', userId)
      .returningAll()
      .executeTakeFirst();

    if (!profile) {
      throw new AppError('Profile not found', 404);
    }

    return profile;
  },

  updateConsents: async (userId: string, payload: UpdateConsentInput) => {
    const profile = await db
      .updateTable('user_profiles')
      .set({
        consent_data_sharing: payload.consent_data_sharing,
        consent_wearables: payload.consent_wearables,
        updated_at: new Date(),
      })
      .where('user_id', '=', userId)
      .returningAll()
      .executeTakeFirst();

    if (!profile) {
      throw new AppError('Profile not found', 404);
    }

    return profile;
  },
};

