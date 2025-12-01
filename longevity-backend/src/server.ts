import { app } from './app';
import { env } from '@config/env';
import { logger } from '@config/logger';

const server = app.listen(env.port, () => {
  logger.info(`API listening on port ${env.port}`);
});

process.on('SIGINT', () => {
  server.close(() => {
    logger.info('Server gracefully shut down');
    process.exit(0);
  });
});

