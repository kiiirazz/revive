import { z } from 'zod';

const metricSchema = z.object({
  metricType: z.string(),
  value: z.number(),
  unit: z.string(),
  recordedAt: z.string(),
  source: z.string().optional(),
});

export const appleHealthSyncSchema = z.object({
  body: z.object({
    metrics: z.array(metricSchema).nonempty(),
  }),
});

