import { v4 as uuid } from 'uuid';
import { rawBucket } from '@config/storage';
import { publishMessage } from '@config/pubsub';
import { env } from '@config/env';
import { db } from '@config/database';
import { AppError } from '@utils/errors';

interface UploadLabReportInput {
  userId: string;
  originalName: string;
  mimeType: string;
  buffer: Buffer;
  sampleDate?: string;
  labName?: string;
}

export const labReportService = {
  upload: async (input: UploadLabReportInput) => {
    const id = uuid();
    const objectPath = `${input.userId}/${id}-${input.originalName}`;
    const file = rawBucket.file(objectPath);

    await file.save(input.buffer, {
      contentType: input.mimeType,
      resumable: false,
    });

    const [report] = await db
      .insertInto('lab_reports')
      .values({
        id,
        user_id: input.userId,
        upload_date: new Date(),
        sample_date: input.sampleDate ? new Date(input.sampleDate) : null,
        lab_name: input.labName ?? null,
        status: 'pending_parsing',
        file_url: `gs://${rawBucket.name}/${objectPath}`,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .returningAll()
      .execute();

    await publishMessage(env.pubsubOcrTopic, {
      labReportId: id,
      userId: input.userId,
      fileUrl: report.file_url,
    });

    return report;
  },

  listForUser: async (userId: string) => {
    return db
      .selectFrom('lab_reports')
      .selectAll()
      .where('user_id', '=', userId)
      .orderBy('upload_date', 'desc')
      .execute();
  },

  getById: async (userId: string, reportId: string) => {
    const report = await db
      .selectFrom('lab_reports')
      .selectAll()
      .where('id', '=', reportId)
      .where('user_id', '=', userId)
      .executeTakeFirst();
    if (!report) {
      throw new AppError('Lab report not found', 404);
    }

    const biomarkers = await db
      .selectFrom('user_biomarker_values')
      .innerJoin('biomarkers', 'biomarkers.id', 'user_biomarker_values.biomarker_id')
      .select([
        'user_biomarker_values.value as value',
        'user_biomarker_values.unit as unit',
        'user_biomarker_values.flag as flag',
        'user_biomarker_values.measured_at as measured_at',
        'biomarkers.canonical_name as biomarker',
        'biomarkers.reference_range_min as reference_range_min',
        'biomarkers.reference_range_max as reference_range_max',
      ])
      .where('user_biomarker_values.lab_report_id', '=', reportId)
      .execute();

    return { report, biomarkers };
  },
};

