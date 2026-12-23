import app from './app';
import { checkDatabaseConnection, closeDatabasePool } from './config/database';
import { env, integrationStatus } from './config/env';
import { logger } from './utils/logger';

async function startServer(): Promise<void> {
  const server = app.listen(env.port, () => {
    logger.info(`HeritEase backend server running on port ${env.port} (${env.nodeEnv})`);
    logger.info('Integration configuration status', {
      databaseConfigured: integrationStatus.isDatabaseConfigured(),
      n8nConfigured: integrationStatus.isN8nConfigured(),
      ttsConfigured: integrationStatus.isTtsConfigured(),
    });
  });

  if (integrationStatus.isDatabaseConfigured()) {
    const dbReady = await checkDatabaseConnection();
    if (dbReady) {
      logger.info('PostgreSQL/Supabase database connection verified');
    } else {
      logger.warn(
        'DATABASE_URL is set, but initial database connection failed. Database endpoints will return 503 until reachable.'
      );
    }
  } else {
    logger.warn(
      'DATABASE_URL is not configured. Search, lookup, and monument audio endpoints require it.'
    );
  }

  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await closeDatabasePool();
      logger.info('Server and database pool closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

void startServer();
