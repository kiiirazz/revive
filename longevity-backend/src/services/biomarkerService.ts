import { db } from '@config/database';
import { sql } from 'kysely';
import { AppError } from '@utils/errors';

interface TimelineFilters {
  startDate?: string;
  endDate?: string;
}

export const biomarkerService = {
  listCanonical: async () => {
    return db.selectFrom('biomarkers').selectAll().orderBy('canonical_name').execute();
  },

  getTimeline: async (userId: string, biomarkerName: string, filters: TimelineFilters) => {
    let query = db
      .selectFrom('user_biomarker_values')
      .innerJoin('biomarkers', 'biomarkers.id', 'user_biomarker_values.biomarker_id')
      .select([
        'user_biomarker_values.value as value',
        'user_biomarker_values.unit as unit',
        'user_biomarker_values.flag as flag',
        'user_biomarker_values.measured_at as measured_at',
        'biomarkers.reference_range_min as reference_range_min',
        'biomarkers.reference_range_max as reference_range_max',
      ])
      .where('user_biomarker_values.user_id', '=', userId)
      .where('biomarkers.canonical_name', '=', biomarkerName)
      .orderBy('user_biomarker_values.measured_at', 'asc');

    if (filters.startDate) {
      query = query.where('user_biomarker_values.measured_at', '>=', new Date(filters.startDate));
    }
    if (filters.endDate) {
      query = query.where('user_biomarker_values.measured_at', '<=', new Date(filters.endDate));
    }

    const markers = await query.execute();
    if (!markers.length) {
      throw new AppError('No biomarker data found', 404);
    }

    return markers;
  },

  getSummary: async (userId: string) => {
    const data = await db
      .selectFrom('user_biomarker_values')
      .innerJoin('biomarkers', 'biomarkers.id', 'user_biomarker_values.biomarker_id')
      .select([
        'biomarkers.canonical_name as biomarker',
        'user_biomarker_values.value as value',
        'user_biomarker_values.unit as unit',
        'user_biomarker_values.flag as flag',
        'user_biomarker_values.measured_at as measured_at',
        'biomarkers.reference_range_min as reference_range_min',
        'biomarkers.reference_range_max as reference_range_max',
      ])
      .where('user_biomarker_values.user_id', '=', userId)
      .orderBy('user_biomarker_values.measured_at', 'desc')
      .execute();

    const summaryMap = new Map<string, (typeof data)[number]>();
    data.forEach((item) => {
      if (!summaryMap.has(item.biomarker)) {
        summaryMap.set(item.biomarker, item);
      }
    });

    return Array.from(summaryMap.values());
  },
};

