import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import { v4 as uuid } from 'uuid';
import { env } from '@config/env';
import { errorHandler } from '@middleware/errorHandler';
import { router } from '@routes/index';

const app = express();

app.use((req, _res, next) => {
  req.requestId = uuid();
  next();
});

app.use(helmet());
app.use(
  cors({
    origin: env.nodeEnv === 'production' ? ['https://app.longevity.example'] : true,
    credentials: true,
  }),
);
app.use(compression());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
  }),
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', env: env.nodeEnv });
});

app.use('/api/v1', router);

app.use(errorHandler);

export { app };

