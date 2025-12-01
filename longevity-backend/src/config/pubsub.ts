import { PubSub } from '@google-cloud/pubsub';
import { env } from './env';

export const pubsub = new PubSub({
  projectId: env.gcpProjectId,
});

export const publishMessage = async (topicName: string, payload: object): Promise<string> => {
  const buffer = Buffer.from(JSON.stringify(payload));
  const topic = pubsub.topic(topicName);
  const messageId = await topic.publishMessage({ data: buffer });
  return messageId;
};

