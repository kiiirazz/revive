import { createLogger, format, transports } from 'winston';
import { isProd } from './env';

export const logger = createLogger({
  level: isProd ? 'info' : 'debug',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.splat(),
    format.json(),
  ),
  defaultMeta: { service: 'longevity-backend' },
  transports: [
    new transports.Console({
      format: format.combine(format.colorize(), format.simple()),
      silent: isProd ? false : false,
    }),
  ],
});

