import { Pool } from 'pg';
import { Kysely, PostgresDialect } from 'kysely';
import { env } from './env';
import { Database } from '@models/database';

const pool = new Pool({
  connectionString: env.databaseUrl,
  max: 10,
  ssl: env.nodeEnv === 'production' ? { rejectUnauthorized: false } : undefined,
});

export const db = new Kysely<Database>({
  dialect: new PostgresDialect({
    pool,
  }),
});

export const closeDb = async (): Promise<void> => {
  await db.destroy();
};

