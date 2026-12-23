import { env } from '../config/env';

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

const formatLog = (level: LogLevel, message: string, meta?: unknown): string => {
  const timestamp = new Date().toISOString();
  if (meta === undefined) {
    return `[${timestamp}] [${level}] ${message}`;
  }
  const safeMeta = meta instanceof Error ? { message: meta.message } : meta;
  return `[${timestamp}] [${level}] ${message} ${JSON.stringify(safeMeta)}`;
};

/**
 * Lightweight structured logger that avoids printing secrets or noisy logs during test runs.
 */
export const logger = {
  info(message: string, meta?: unknown): void {
    if (!env.isTest) {
      console.log(formatLog('INFO', message, meta));
    }
  },
  warn(message: string, meta?: unknown): void {
    if (!env.isTest) {
      console.warn(formatLog('WARN', message, meta));
    }
  },
  error(message: string, meta?: unknown): void {
    if (!env.isTest) {
      console.error(formatLog('ERROR', message, meta));
    }
  },
  debug(message: string, meta?: unknown): void {
    if (!env.isProduction && !env.isTest) {
      console.debug(formatLog('DEBUG', message, meta));
    }
  },
};
