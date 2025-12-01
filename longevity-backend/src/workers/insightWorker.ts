import { insightService } from '@services/insightService';
import { logger } from '@config/logger';

interface InsightJobPayload {
  userId: string;
}

export const handleInsightJob = async (payload: InsightJobPayload): Promise<void> => {
  try {
    await insightService.generateForUser(payload.userId);
    logger.info('Generated insights', { userId: payload.userId });
  } catch (error) {
    logger.error('Insight job failed', { error, payload });
    throw error;
  }
};

