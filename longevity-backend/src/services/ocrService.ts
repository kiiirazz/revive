import pdfParse from 'pdf-parse';
import { ImageAnnotatorClient } from '@google-cloud/vision';
import { storage } from '@config/storage';
import { db } from '@config/database';
import { AppError } from '@utils/errors';
import { publishMessage } from '@config/pubsub';
import { env } from '@config/env';

const visionClient = new ImageAnnotatorClient();

const biomarkerDictionary: Record<string, string> = {
  'vitamin d': 'vitamin_d',
  'vitamin d 25-oh': 'vitamin_d',
  '25-hydroxyvitamin d': 'vitamin_d',
  'vitamin b12': 'vitamin_b12',
  ferritin: 'ferritin',
  tsh: 'tsh',
  'free t3': 'free_t3',
  'free t4': 'free_t4',
  glucose: 'glucose',
  'hba1c': 'hba1c',
  cholesterol: 'total_cholesterol',
  'hdl cholesterol': 'hdl',
  'ldl cholesterol': 'ldl',
  triglycerides: 'triglycerides',
  'resting heart rate': 'resting_hr',
};

const unitConverters: Record<string, (value: number) => number> = {
  'nmol/l:ng/ml': (value) => value * 0.4,
  'ng/ml:nmol/l': (value) => value * 2.5,
  'mmol/l:mg/dl': (value) => value * 18.0182,
  'mg/dl:mmol/l': (value) => value / 18.0182,
};

interface ParsedBiomarkerRow {
  rawName: string;
  canonicalName: string;
  value: number;
  unit: string;
  referenceMin?: number;
  referenceMax?: number;
}

const mapName = (raw: string): string | null => {
  const key = raw.trim().toLowerCase();
  return biomarkerDictionary[key] ?? null;
};

const convertUnit = (value: number, fromUnit: string, toUnit: string): number => {
  if (fromUnit === toUnit) return value;
  const converter = unitConverters[`${fromUnit.toLowerCase()}:${toUnit.toLowerCase()}`];
  return converter ? converter(value) : value;
};

const deriveFlag = (
  value: number,
  referenceMin?: number,
  referenceMax?: number,
): 'low' | 'normal' | 'high' => {
  if (referenceMin != null && value < referenceMin) return 'low';
  if (referenceMax != null && value > referenceMax) return 'high';
  return 'normal';
};

const parseTable = (text: string): ParsedBiomarkerRow[] => {
  const rows: ParsedBiomarkerRow[] = [];
  const lines = text.split('\n');
  const regex = /([A-Za-z0-9 \-]+)\s+([\d.]+)\s+([a-zA-Z/]+)\s+(?:([<>\d.-]+)\s*-\s*([\d.-]+))?/;

  lines.forEach((line) => {
    const match = line.match(regex);
    if (!match) return;

    const canonicalName = mapName(match[1]);
    if (!canonicalName) return;

    rows.push({
      rawName: match[1].trim(),
      canonicalName,
      value: Number(match[2]),
      unit: match[3],
      referenceMin: match[4] ? Number(match[4].replace('<', '')) : undefined,
      referenceMax: match[5] ? Number(match[5]) : undefined,
    });
  });

  return rows;
};

const extractTextWithVision = async (buffer: Buffer): Promise<string> => {
  const [result] = await visionClient.documentTextDetection({ image: { content: buffer } });
  return result.fullTextAnnotation?.text ?? '';
};

const downloadReport = async (fileUrl: string): Promise<Buffer> => {
  const [, , bucketName, ...objectParts] = fileUrl.split('/');
  const filePath = objectParts.join('/');
  const file = storage.bucket(bucketName).file(filePath);
  const [buffer] = await file.download();
  return buffer;
};

export const ocrService = {
  parseReport: async (labReportId: string, userId: string, fileUrl: string) => {
    const buffer = await downloadReport(fileUrl);
    let text = '';

    try {
      const pdfResult = await pdfParse(buffer);
      text = pdfResult.text;
    } catch {
      text = await extractTextWithVision(buffer);
    }

    const rows = parseTable(text);
    if (!rows.length) {
      await db
        .updateTable('lab_reports')
        .set({ status: 'manual_review_needed', updated_at: new Date() })
        .where('id', '=', labReportId)
        .execute();
      throw new AppError('Unable to parse lab report', 422);
    }

    const biomarkers = await db
      .selectFrom('biomarkers')
      .selectAll()
      .where(
        'canonical_name',
        'in',
        rows.map((row) => row.canonicalName),
      )
      .execute();

    const biomarkerMap = new Map(biomarkers.map((b) => [b.canonical_name, b]));

    await db
      .insertInto('user_biomarker_values')
      .values(
        rows.map((row) => {
          const biomarker = biomarkerMap.get(row.canonicalName);
          const normalizedValue = biomarker
            ? convertUnit(row.value, row.unit, biomarker.default_unit)
            : row.value;
          return {
            user_id: userId,
            biomarker_id: biomarker?.id ?? row.canonicalName,
            value: row.value,
            unit: row.unit,
            normalized_value: normalizedValue,
            flag: deriveFlag(normalizedValue, biomarker?.reference_range_min, biomarker?.reference_range_max),
            lab_report_id: labReportId,
            measured_at: new Date(),
            created_at: new Date(),
            updated_at: new Date(),
          };
        }),
      )
      .execute();

    await db
      .updateTable('lab_reports')
      .set({ status: 'parsed', updated_at: new Date() })
      .where('id', '=', labReportId)
      .execute();

    await publishMessage(env.pubsubLabDataTopic, { labReportId, userId });
  },
};

