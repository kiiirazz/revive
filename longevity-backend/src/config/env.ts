import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const required = (value: string | undefined, name: string): string => {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required(process.env.DATABASE_URL, 'DATABASE_URL'),
  jwtSecret: required(process.env.JWT_SECRET, 'JWT_SECRET'),
  jwtRefreshSecret: required(process.env.JWT_REFRESH_SECRET, 'JWT_REFRESH_SECRET'),
  jwtAccessTtl: process.env.JWT_ACCESS_TTL ?? '15m',
  jwtRefreshTtl: process.env.JWT_REFRESH_TTL ?? '7d',
  gcpProjectId: required(process.env.GCP_PROJECT_ID, 'GCP_PROJECT_ID'),
  gcsRawBucket: required(process.env.GCS_RAW_BUCKET, 'GCS_RAW_BUCKET'),
  gcsProcessedBucket: required(process.env.GCS_PROCESSED_BUCKET, 'GCS_PROCESSED_BUCKET'),
  pubsubOcrTopic: process.env.PUBSUB_OCR_TOPIC ?? 'ocr-jobs',
  pubsubLabDataTopic: process.env.PUBSUB_LAB_DATA_TOPIC ?? 'new-lab-data',
  openAiApiKey: required(process.env.OPENAI_API_KEY, 'OPENAI_API_KEY'),
  appleAppSharedSecret: process.env.APPLE_APP_SHARED_SECRET ?? '',
};

export const isProd = env.nodeEnv === 'production';

