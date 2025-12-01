import { Storage } from '@google-cloud/storage';
import { env } from './env';

export const storage = new Storage({
  projectId: env.gcpProjectId,
});

export const rawBucket = storage.bucket(env.gcsRawBucket);
export const processedBucket = storage.bucket(env.gcsProcessedBucket);

