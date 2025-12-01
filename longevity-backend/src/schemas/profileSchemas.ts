import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z.object({
    age: z.number().int().min(13).max(110).optional(),
    sex: z.enum(['male', 'female', 'other']).optional(),
    height_cm: z.number().min(50).max(250).optional(),
    weight_kg: z.number().min(20).max(300).optional(),
    goals: z.array(z.string()).optional(),
    health_conditions: z.array(z.string()).optional(),
  }),
});

export const updateConsentsSchema = z.object({
  body: z.object({
    consent_data_sharing: z.boolean(),
    consent_wearables: z.boolean(),
  }),
});

