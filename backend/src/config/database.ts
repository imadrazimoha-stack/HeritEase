import { Pool, QueryResult, QueryResultRow } from 'pg';
import { env, integrationStatus } from './env';
import { AppError } from '../utils/apiResponse';
import { logger } from '../utils/logger';

let pool: Pool | null = null;

/**
 * Lazily initializes and returns the PostgreSQL connection pool.
 * Returns null if DATABASE_URL is not configured.
 */
export function getDatabasePool(): Pool | null {
  if (!integrationStatus.isDatabaseConfigured()) {
    return null;
  }

  if (!pool) {
    pool = new Pool({
      connectionString: env.databaseUrl,
      ssl: env.databaseSsl ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    pool.on('error', (err) => {
      logger.error('Unexpected PostgreSQL pool error', { message: err.message });
    });
  }

  return pool;
}

/**
 * Executes a parameterized SQL query and maps connection/configuration failures
 * to safe operational AppError instances without leaking credentials.
 */
export async function executeQuery<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  const activePool = getDatabasePool();
  if (!activePool) {
    throw new AppError(
      503,
      'Database is not configured',
      'DATABASE_URL is missing. Configure PostgreSQL/Supabase credentials in your .env file.'
    );
  }

  try {
    return await activePool.query<T>(text, params);
  } catch (err) {
    const pgErr = err as { code?: string; message?: string };
    logger.error('Database query failed', { code: pgErr.code, message: pgErr.message });

    if (
      pgErr.code === 'ECONNREFUSED' ||
      pgErr.code === 'ENOTFOUND' ||
      pgErr.code === 'ETIMEDOUT' ||
      pgErr.code === '28P01' ||
      pgErr.code === '3D000'
    ) {
      throw new AppError(
        503,
        'Database connection failed',
        'Unable to connect to the PostgreSQL/Supabase database. Check your DATABASE_URL configuration.'
      );
    }

    throw new AppError(
      500,
      'Database query failed',
      'An error occurred while querying the database.'
    );
  }
}

/**
 * Checks database connectivity at startup or health checks.
 */
export async function checkDatabaseConnection(): Promise<boolean> {
  if (!integrationStatus.isDatabaseConfigured()) {
    return false;
  }

  try {
    await executeQuery('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

/**
 * Gracefully closes the connection pool on server shutdown.
 */
export async function closeDatabasePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
