process.env.DATABASE_URL = process.env.DATABASE_URL ?? 'postgres://test:test@localhost:5432/test';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET ?? 'test-refresh';
process.env.GCP_PROJECT_ID = process.env.GCP_PROJECT_ID ?? 'test-project';
process.env.GCS_RAW_BUCKET = process.env.GCS_RAW_BUCKET ?? 'raw';
process.env.GCS_PROCESSED_BUCKET = process.env.GCS_PROCESSED_BUCKET ?? 'processed';
process.env.OPENAI_API_KEY = process.env.OPENAI_API_KEY ?? 'sk-test';

