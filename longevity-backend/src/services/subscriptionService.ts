import axios from 'axios';
import { db } from '@config/database';
import { Subscription } from '@models/database';
import { AppError } from '@utils/errors';
import { env } from '@config/env';

interface AppleReceiptResponse {
  productId: string;
  expiresDateMs: number;
  originalTransactionId: string;
  status: 'active' | 'expired';
}

const parseTier = (productId: string): Subscription['tier'] => {
  if (productId.includes('coach')) return 'coach';
  if (productId.includes('pro')) return 'pro';
  return 'basic';
};

const verifyAppleReceipt = async (receiptData: string): Promise<AppleReceiptResponse> => {
  const endpoint =
    env.nodeEnv === 'production'
      ? 'https://buy.itunes.apple.com/verifyReceipt'
      : 'https://sandbox.itunes.apple.com/verifyReceipt';

  const response = await axios.post(endpoint, {
    'receipt-data': receiptData,
    password: env.appleAppSharedSecret,
  });

  const latestReceipt = response.data?.latest_receipt_info?.[0];
  if (!latestReceipt) {
    throw new AppError('Invalid receipt', 400);
  }

  return {
    productId: latestReceipt.product_id,
    expiresDateMs: Number(latestReceipt.expires_date_ms),
    originalTransactionId: latestReceipt.original_transaction_id,
    status: Date.now() < Number(latestReceipt.expires_date_ms) ? 'active' : 'expired',
  };
};

export const subscriptionService = {
  upsertAppleReceipt: async (userId: string, receiptData: string) => {
    const verification = await verifyAppleReceipt(receiptData);
    if (verification.status === 'expired') {
      throw new AppError('Subscription expired', 402);
    }

    await db
      .insertInto('subscriptions')
      .values({
        user_id: userId,
        tier: parseTier(verification.productId),
        status: 'active',
        apple_original_transaction_id: verification.originalTransactionId,
        apple_latest_receipt: receiptData,
        expires_at: new Date(verification.expiresDateMs),
        created_at: new Date(),
        updated_at: new Date(),
      })
      .onConflict((oc) =>
        oc
          .column('user_id')
          .doUpdateSet({
            tier: parseTier(verification.productId),
            status: 'active',
            apple_original_transaction_id: verification.originalTransactionId,
            apple_latest_receipt: receiptData,
            expires_at: new Date(verification.expiresDateMs),
            updated_at: new Date(),
          }),
      )
      .execute();

    return verification;
  },

  getSubscription: async (userId: string) => {
    return db.selectFrom('subscriptions').selectAll().where('user_id', '=', userId).executeTakeFirst();
  },

  getEntitlements: async (userId: string) => {
    const subscription = await db
      .selectFrom('subscriptions')
      .select(['tier', 'status', 'expires_at'])
      .where('user_id', '=', userId)
      .executeTakeFirst();

    if (!subscription || subscription.status !== 'active') {
      return { tier: 'basic', active: false, expiresAt: null };
    }

    return {
      tier: subscription.tier,
      active: true,
      expiresAt: subscription.expires_at,
    };
  },
};

