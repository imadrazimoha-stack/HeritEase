import cors from 'cors';
import express, { Express } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import audioRoutes from './routes/audio.routes';
import healthRoutes from './routes/health.routes';
import monumentRoutes from './routes/monument.routes';

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  // Cross-Origin Resource Sharing
  app.use(
    cors({
      origin: env.frontendUrl,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // HTTP request logging (disabled in test mode to keep test output clean)
  if (!env.isTest) {
    app.use(morgan(env.isProduction ? 'combined' : 'dev'));
  }

  // Body parsers for JSON and URL-encoded requests
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Rate limiting for API endpoints
  const apiLimiter = rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.isTest,
    message: {
      success: false,
      message: 'Too many requests',
      error: 'You have exceeded the API rate limit. Please try again later.',
    },
  });

  app.use('/api', apiLimiter);

  // API Routes
  app.use('/api/health', healthRoutes);
  app.use('/api/monuments', monumentRoutes);
  app.use('/api/monuments', audioRoutes);

  // 404 and Global Error Handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
