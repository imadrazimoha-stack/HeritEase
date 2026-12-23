import dotenv from 'dotenv';
import path from 'path';

// Load variables from backend/.env into process.env
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const parsePositiveInt = (value: string | undefined, fallback: number): number => {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const normalizeOptional = (value: string | undefined): string => {
  return (value ?? '').trim();
};

export interface EnvConfig {
  port: number;
  nodeEnv: string;
  isProduction: boolean;
  isTest: boolean;
  frontendUrl: string;
  databaseUrl: string;
  databaseSsl: boolean;
  n8nWebhookUrl: string;
  n8nWebhookSecret: string;
  n8nAuthHeaderName: string;
  n8nTimeoutMs: number;
  ttsProvider: string;
  ttsApiKey: string;
  ttsVoiceId: string;
  maxUploadSizeMb: number;
  maxUploadSizeBytes: number;
  rateLimitWindowMs: number;
  rateLimitMax: number;
}

const maxUploadSizeMb = parsePositiveInt(process.env.MAX_UPLOAD_SIZE_MB, 10);

export const env: EnvConfig = {
  port: parsePositiveInt(process.env.PORT, 5000),
  nodeEnv: normalizeOptional(process.env.NODE_ENV) || 'development',
  isProduction: normalizeOptional(process.env.NODE_ENV) === 'production',
  isTest: normalizeOptional(process.env.NODE_ENV) === 'test',
  frontendUrl: normalizeOptional(process.env.FRONTEND_URL) || 'http://localhost:5173',
  databaseUrl: normalizeOptional(process.env.DATABASE_URL),
  databaseSsl: normalizeOptional(process.env.DATABASE_SSL).toLowerCase() !== 'false',
  n8nWebhookUrl: normalizeOptional(process.env.N8N_WEBHOOK_URL),
  n8nWebhookSecret: normalizeOptional(process.env.N8N_WEBHOOK_SECRET),
  n8nAuthHeaderName: normalizeOptional(process.env.N8N_AUTH_HEADER_NAME) || 'x-webhook-secret',
  n8nTimeoutMs: parsePositiveInt(process.env.N8N_TIMEOUT_MS, 60000),
  ttsProvider: normalizeOptional(process.env.TTS_PROVIDER).toLowerCase(),
  ttsApiKey: normalizeOptional(process.env.TTS_API_KEY),
  ttsVoiceId: normalizeOptional(process.env.TTS_VOICE_ID),
  maxUploadSizeMb,
  maxUploadSizeBytes: maxUploadSizeMb * 1024 * 1024,
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: parsePositiveInt(process.env.RATE_LIMIT_MAX, 100),
};

export const integrationStatus = {
  isDatabaseConfigured: (): boolean => env.databaseUrl.length > 0,
  isN8nConfigured: (): boolean => env.n8nWebhookUrl.length > 0,
  isTtsConfigured: (): boolean => env.ttsProvider.length > 0 && env.ttsApiKey.length > 0,
};
