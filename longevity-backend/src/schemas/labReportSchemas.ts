import { z } from 'zod';

export const uploadLabReportSchema = z.object({
  body: z.object({
    sampleDate: z.string().optional(),
    labName: z.string().max(120).optional(),
  }),
});

