import { openaiClient } from '@config/openai';
import { db } from '@config/database';
import { AppError } from '@utils/errors';
import { biomarkerService } from './biomarkerService';
import { wearableService } from './wearableService';

interface GeneratedInsight {
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  category: 'biomarker' | 'lifestyle' | 'sleep' | 'training';
  recommendations: Array<{
    title: string;
    description: string;
    category: 'supplement' | 'lifestyle' | 'training';
    priority: 'low' | 'medium' | 'high';
  }>;
}

const buildPrompt = (payload: {
  profile: unknown;
  biomarkers: unknown;
  wearables: unknown;
}) => `
You are a longevity coach that provides non-diagnostic insights.

Context:
- Profile: ${JSON.stringify(payload.profile)}
- Biomarkers: ${JSON.stringify(payload.biomarkers)}
- Wearables: ${JSON.stringify(payload.wearables)}

Guidelines:
- NEVER provide a medical diagnosis.
- Provide at most 4 concise insights.
- Each insight must include supporting metrics and a friendly tone.
- Include actionable recommendations tied to each insight.
`;

export const insightService = {
  generateForUser: async (userId: string) => {
    const [profile] = await db
      .selectFrom('user_profiles')
      .select(['age', 'sex', 'goals', 'health_conditions'])
      .where('user_id', '=', userId)
      .execute();

    const biomarkers = await biomarkerService.getSummary(userId);
    const wearables = await wearableService.getSummary(userId);

    const prompt = buildPrompt({ profile, biomarkers, wearables });

    const response = await openaiClient.responses.create({
      model: 'gpt-4o-mini',
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'insight_schema',
          schema: {
            type: 'object',
            properties: {
              insights: {
                type: 'array',
                items: {
                  type: 'object',
                  required: ['title', 'content', 'priority', 'category', 'recommendations'],
                  properties: {
                    title: { type: 'string' },
                    content: { type: 'string' },
                    priority: { type: 'string', enum: ['low', 'medium', 'high'] },
                    category: {
                      type: 'string',
                      enum: ['biomarker', 'lifestyle', 'sleep', 'training'],
                    },
                    recommendations: {
                      type: 'array',
                      items: {
                        type: 'object',
                        required: ['title', 'description', 'category', 'priority'],
                        properties: {
                          title: { type: 'string' },
                          description: { type: 'string' },
                          category: { type: 'string', enum: ['supplement', 'lifestyle', 'training'] },
                          priority: { type: 'string', enum: ['low', 'medium', 'high'] },
                        },
                      },
                    },
                  },
                },
              },
            },
            required: ['insights'],
          },
        },
      },
      input: [
        {
          role: 'system',
          content: 'You are a supportive longevity assistant providing educational insights only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = response.output[0]?.content?.[0]?.text ?? '{"insights": []}';
    let parsed: { insights: GeneratedInsight[] } = { insights: [] };
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new AppError('Unable to parse AI response', 500);
    }

    if (!parsed.insights.length) {
      throw new AppError('No insights generated', 400);
    }

    const inserted = await db
      .insertInto('insights')
      .values(
        parsed.insights.map((insight) => ({
          user_id: userId,
          type: insight.category,
          title: insight.title,
          content: insight.content,
          priority: insight.priority,
          dismissible: true,
          dismissed: false,
          generated_at: new Date(),
          created_at: new Date(),
          updated_at: new Date(),
        })),
      )
      .returningAll()
      .execute();

    const recommendations = parsed.insights.flatMap((insight) =>
      insight.recommendations.map((rec) => ({
        user_id: userId,
        category: rec.category,
        title: rec.title,
        description: rec.description,
        priority: rec.priority,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      })),
    );

    if (recommendations.length) {
      await db.insertInto('recommendations').values(recommendations).execute();
    }

    return inserted;
  },

  listInsights: async (userId: string) => {
    return db
      .selectFrom('insights')
      .selectAll()
      .where('user_id', '=', userId)
      .where('dismissed', '=', false)
      .orderBy('generated_at', 'desc')
      .execute();
  },

  listRecommendations: async (userId: string) => {
    return db
      .selectFrom('recommendations')
      .selectAll()
      .where('user_id', '=', userId)
      .where('status', '=', 'active')
      .orderBy('priority', 'desc')
      .execute();
  },

  dismissInsight: async (userId: string, insightId: string) => {
    const result = await db
      .updateTable('insights')
      .set({ dismissed: true, updated_at: new Date() })
      .where('id', '=', insightId)
      .where('user_id', '=', userId)
      .executeTakeFirst();

    if (result.numUpdatedRows === BigInt(0)) {
      throw new AppError('Insight not found', 404);
    }
  },
};

