import { db } from '@config/database';
import { sql } from 'kysely';

interface HealthMetricInput {
  metricType: string;
  value: number;
  unit: string;
  recordedAt: string;
  source?: string;
}

export const wearableService = {
  syncAppleHealth: async (userId: string, metrics: HealthMetricInput[]) => {
    if (!metrics.length) {
      return;
    }

    await db
      .insertInto('health_metrics')
      .values(
        metrics.map((metric) => ({
          user_id: userId,
          metric_type: metric.metricType,
          value: metric.value,
          unit: metric.unit,
          recorded_at: new Date(metric.recordedAt),
          source: metric.source ?? 'wearable',
          created_at: new Date(),
          updated_at: new Date(),
        })),
      )
      .execute();
  },

  getSummary: async (userId: string, days = 7) => {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const rows = await db
      .selectFrom('health_metrics')
      .select([
        'metric_type',
        sql<number>`AVG(value)`.as('average'),
        sql<number>`MAX(value)`.as('max'),
        sql<number>`MIN(value)`.as('min'),
        sql<number>`COUNT(*)`.as('samples'),
      ])
      .where('user_id', '=', userId)
      .where('recorded_at', '>=', since)
      .groupBy('metric_type')
      .execute();

    return rows;
  },
};

