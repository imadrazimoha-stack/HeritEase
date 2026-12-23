import fs from 'fs';
import axios, { AxiosError } from 'axios';
import FormData from 'form-data';
import { env, integrationStatus } from '../config/env';
import { n8nIdentifyResponseSchema } from '../schemas/monument.schema';
import {
  IdentifyMonumentInput,
  N8nIdentifyResponse,
} from '../types/monument.types';
import { AppError } from '../utils/apiResponse';
import { logger } from '../utils/logger';

/**
 * Maps and normalizes the raw JSON returned by the n8n workflow.
 *
 * If your n8n "Respond to Webhook" node returns a slightly different shape
 * (for example, wrapped inside an array `[ { ... } ]` or nested under `data`),
 * adjust ONLY this function so the rest of the backend stays unchanged.
 */
export function mapN8nResponse(rawPayload: unknown): N8nIdentifyResponse {
  // n8n nodes sometimes return a single-element array [ { ... } ]
  const unwrapped = Array.isArray(rawPayload) ? rawPayload[0] : rawPayload;

  if (!unwrapped || typeof unwrapped !== 'object') {
    throw new AppError(
      502,
      'Invalid response from n8n workflow',
      'The n8n workflow returned an unexpected or non-JSON response.'
    );
  }

  const parsed = n8nIdentifyResponseSchema.safeParse(unwrapped);
  if (!parsed.success) {
    const issues = parsed.error.errors
      .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
      .join('; ');
    logger.warn('n8n response validation failed', { issues });

    throw new AppError(
      502,
      'Invalid response structure from n8n workflow',
      `n8n response did not match the expected contract (${issues}).`
    );
  }

  return parsed.data;
}

export const n8nService = {
  /**
   * Forwards an uploaded monument image (as binary multipart/form-data) to the n8n webhook.
   */
  async sendImageToN8n(input: IdentifyMonumentInput): Promise<N8nIdentifyResponse> {
    if (!integrationStatus.isN8nConfigured()) {
      throw new AppError(
        503,
        'n8n integration is not configured',
        'N8N_WEBHOOK_URL is not set. Configure your n8n webhook URL in the .env file.'
      );
    }

    const form = new FormData();
    form.append('image', fs.createReadStream(input.filePath), {
      filename: input.originalName,
      contentType: input.mimeType,
    });

    if (input.language) {
      form.append('language', input.language);
    }
    if (input.locationHint) {
      form.append('locationHint', input.locationHint);
    }

    const headers: Record<string, string> = {
      ...form.getHeaders(),
    };

    if (env.n8nWebhookSecret) {
      headers[env.n8nAuthHeaderName] = env.n8nWebhookSecret;
    }

    try {
      const response = await axios.post(env.n8nWebhookUrl, form, {
        headers,
        timeout: env.n8nTimeoutMs,
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
        // Ensure axios does not silently return raw strings on malformed JSON
        transformResponse: [(data) => {
          if (typeof data === 'string') {
            if (!data.trim()) return null;
            try {
              return JSON.parse(data);
            } catch {
              return data;
            }
          }
          return data;
        }],
      });

      return mapN8nResponse(response.data);
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      if (axios.isAxiosError(err)) {
        throw mapAxiosErrorToAppError(err);
      }

      logger.error('Unexpected error calling n8n webhook', err);
      throw new AppError(
        502,
        'Failed to communicate with n8n workflow',
        'An unexpected error occurred while contacting the identification workflow.'
      );
    }
  },
};

function mapAxiosErrorToAppError(err: AxiosError): AppError {
  if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
    logger.warn('n8n webhook request timed out', { code: err.code });
    return new AppError(
      504,
      'Identification request timed out',
      'The monument identification workflow took too long to respond. Please try again.'
    );
  }

  // No HTTP response received -> n8n is down, unreachable, or DNS failed
  if (!err.response) {
    logger.error('n8n webhook unreachable', { code: err.code, message: err.message });
    return new AppError(
      503,
      'Identification service unavailable',
      'Unable to reach the n8n workflow. Verify that n8n is running and N8N_WEBHOOK_URL is correct.'
    );
  }

  const status = err.response.status;
  logger.error('n8n webhook returned error status', { status });

  if (status === 401 || status === 403) {
    return new AppError(
      502,
      'n8n webhook authentication failed',
      'The n8n webhook rejected the authentication header. Check N8N_WEBHOOK_SECRET and N8N_AUTH_HEADER_NAME.'
    );
  }

  // If n8n returned a structured JSON error payload matching our status contract, forward its safe message
  const responseData = err.response.data as Record<string, unknown> | undefined;
  const safeRemoteMessage =
    responseData && typeof responseData === 'object' && typeof responseData.message === 'string'
      ? responseData.message
      : `The n8n workflow responded with HTTP status ${status}.`;

  return new AppError(502, 'n8n workflow error', safeRemoteMessage);
}
