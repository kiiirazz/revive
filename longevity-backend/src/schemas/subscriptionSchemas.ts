import { z } from 'zod';

export const verifyReceiptSchema = z.object({
  body: z.object({
    receiptData: z.string().min(10),
  }),
});

