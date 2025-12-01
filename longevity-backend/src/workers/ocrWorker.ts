import { MessagePublishedData, PubSubMessage } from '@google-cloud/pubsub/build/src/publisher';
import { ocrService } from '@services/ocrService';
import { logger } from '@config/logger';

interface OcrJobPayload {
  labReportId: string;
  userId: string;
  fileUrl: string;
}

export const handleOcrMessage = async (message: PubSubMessage<OcrJobPayload>): Promise<void> => {
  try {
    await ocrService.parseReport(message.data.labReportId, message.data.userId, message.data.fileUrl);
    logger.info('OCR job completed', { labReportId: message.data.labReportId });
  } catch (error) {
    logger.error('OCR job failed', { error, payload: message.data });
    throw error;
  }
};

