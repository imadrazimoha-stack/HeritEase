import fs from 'fs';
import path from 'path';
import axios from 'axios';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Ensure test mode before importing app/env
process.env.NODE_ENV = 'test';
process.env.FRONTEND_URL = 'http://localhost:5173';

import app from '../src/app';
import * as dbConfig from '../src/config/database';
import { env } from '../src/config/env';
import { UPLOAD_DIR } from '../src/middleware/upload.middleware';

// Minimal valid 1x1 JPEG header + EOI bytes for upload testing
const VALID_JPEG_BUFFER = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
  0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
]);

const SAMPLE_UUID = '550e8400-e29b-41d4-a716-446655440000';

const SAMPLE_MONUMENT = {
  id: SAMPLE_UUID,
  canonical_name: 'Taj Mahal',
  alternate_names: ['Crown of the Palace'],
  city: 'Agra',
  region: 'Uttar Pradesh',
  country: 'India',
  latitude: 27.1751,
  longitude: 78.0421,
  commissioned_by: 'Mughal Emperor Shah Jahan',
  main_architect: 'Ustad Ahmad Lahori',
  overview: 'An ivory-white marble mausoleum on the right bank of the river Yamuna.',
  history: 'Commissioned in 1632 by the Mughal emperor Shah Jahan.',
  architecture: 'Mughal architecture combining Persian, Islamic, and Indian styles.',
  cultural_significance: 'UNESCO World Heritage Site.',
  timeline: [{ year: '1632', event: 'Construction began' }],
  verification_status: 'verified',
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
};

describe('HeritEase Backend API', () => {
  const originalEnv = { ...env };

  beforeEach(() => {
    Object.assign(env, originalEnv);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.assign(env, originalEnv);

    // Ensure uploads directory stays clean after every test
    if (fs.existsSync(UPLOAD_DIR)) {
      for (const entry of fs.readdirSync(UPLOAD_DIR)) {
        if (entry !== '.gitkeep') {
          fs.rmSync(path.join(UPLOAD_DIR, entry), { force: true });
        }
      }
    }
  });

  // 1. Health endpoint
  describe('GET /api/health', () => {
    it('returns 200 and confirms the backend is running', async () => {
      const res = await request(app).get('/api/health');

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        success: true,
        message: 'HeritEase backend is running',
      });
    });
  });

  // 2. Uploading an invalid file / missing file
  describe('POST /api/monuments/identify - upload validation', () => {
    it('returns 400 when no image file is provided', async () => {
      const res = await request(app).post('/api/monuments/identify');

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Image file is required');
    });

    it('returns 400 for an unsupported file MIME type', async () => {
      const res = await request(app)
        .post('/api/monuments/identify')
        .attach('image', Buffer.from('plain text file'), {
          filename: 'notes.txt',
          contentType: 'text/plain',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Unsupported file type');
    });

    it('returns 400 and cleans up temporary file when image magic bytes are invalid', async () => {
      const res = await request(app)
        .post('/api/monuments/identify')
        .attach('image', Buffer.from('not-actually-a-jpeg-image'), {
          filename: 'fake.jpg',
          contentType: 'image/jpeg',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid image file');

      const remainingFiles = fs
        .readdirSync(UPLOAD_DIR)
        .filter((f) => f !== '.gitkeep');
      expect(remainingFiles).toHaveLength(0);
    });
  });

  // 3 & 4. Uploading a valid image & n8n webhook unavailable
  describe('POST /api/monuments/identify - n8n availability', () => {
    it('returns 503 when N8N_WEBHOOK_URL is not configured and cleans up temp file', async () => {
      env.n8nWebhookUrl = '';

      const res = await request(app)
        .post('/api/monuments/identify')
        .attach('image', VALID_JPEG_BUFFER, {
          filename: 'taj.jpg',
          contentType: 'image/jpeg',
        });

      expect(res.status).toBe(503);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('n8n integration is not configured');

      const remainingFiles = fs
        .readdirSync(UPLOAD_DIR)
        .filter((f) => f !== '.gitkeep');
      expect(remainingFiles).toHaveLength(0);
    });

    it('returns 503 when n8n webhook is unreachable (ECONNREFUSED)', async () => {
      env.n8nWebhookUrl = 'http://localhost:5678/webhook/test';
      env.n8nWebhookSecret = 'test-secret';

      const connError = Object.assign(new Error('connect ECONNREFUSED'), {
        isAxiosError: true,
        code: 'ECONNREFUSED',
      });
      vi.spyOn(axios, 'post').mockRejectedValueOnce(connError);
      vi.spyOn(axios, 'isAxiosError').mockReturnValue(true);

      const res = await request(app)
        .post('/api/monuments/identify')
        .attach('image', VALID_JPEG_BUFFER, {
          filename: 'taj.jpg',
          contentType: 'image/jpeg',
        });

      expect(res.status).toBe(503);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Identification service unavailable');
    });

    it('returns 504 when n8n webhook times out', async () => {
      env.n8nWebhookUrl = 'http://localhost:5678/webhook/test';

      const timeoutError = Object.assign(new Error('timeout of 60000ms exceeded'), {
        isAxiosError: true,
        code: 'ECONNABORTED',
      });
      vi.spyOn(axios, 'post').mockRejectedValueOnce(timeoutError);
      vi.spyOn(axios, 'isAxiosError').mockReturnValue(true);

      const res = await request(app)
        .post('/api/monuments/identify')
        .attach('image', VALID_JPEG_BUFFER, {
          filename: 'taj.jpg',
          contentType: 'image/jpeg',
        });

      expect(res.status).toBe(504);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Identification request timed out');
    });
  });

  // 5 & 6. Successful monument identification & Uncertain identification
  describe('POST /api/monuments/identify - n8n responses', () => {
    it('forwards binary multipart/form-data with auth header and returns identified monument', async () => {
      env.n8nWebhookUrl = 'http://localhost:5678/webhook/heritease';
      env.n8nWebhookSecret = 'super-secret-token';
      env.n8nAuthHeaderName = 'x-webhook-secret';

      const axiosPostSpy = vi.spyOn(axios, 'post').mockResolvedValueOnce({
        data: {
          success: true,
          status: 'identified',
          source_type: 'database',
          monument: SAMPLE_MONUMENT,
          sources: [
            {
              source_title: 'UNESCO World Heritage Centre - Taj Mahal',
              source_url: 'https://whc.unesco.org/en/list/252/',
              publisher: 'UNESCO',
              notes: 'Official listing',
            },
          ],
        },
      });

      const res = await request(app)
        .post('/api/monuments/identify')
        .field('language', 'en')
        .field('locationHint', 'Agra, India')
        .attach('image', VALID_JPEG_BUFFER, {
          filename: 'taj-mahal.jpg',
          contentType: 'image/jpeg',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Monument identified successfully');
      expect(res.body.data.status).toBe('identified');
      expect(res.body.data.monument.canonical_name).toBe('Taj Mahal');
      expect(res.body.data.monument.commissioned_by).toBe('Mughal Emperor Shah Jahan');
      expect(res.body.data.monument.main_architect).toBe('Ustad Ahmad Lahori');
      expect(res.body.data.sources).toHaveLength(1);

      expect(axiosPostSpy).toHaveBeenCalledTimes(1);
      const [calledUrl, , calledConfig] = axiosPostSpy.mock.calls[0];
      expect(calledUrl).toBe('http://localhost:5678/webhook/heritease');
      expect(calledConfig?.headers?.['x-webhook-secret']).toBe('super-secret-token');

      // Confirm temporary file was deleted after processing
      const remainingFiles = fs
        .readdirSync(UPLOAD_DIR)
        .filter((f) => f !== '.gitkeep');
      expect(remainingFiles).toHaveLength(0);
    });

    it('returns 422 when n8n returns status "uncertain"', async () => {
      env.n8nWebhookUrl = 'http://localhost:5678/webhook/heritease';

      vi.spyOn(axios, 'post').mockResolvedValueOnce({
        data: {
          success: false,
          status: 'uncertain',
          message: 'Image angle is too dark to identify confidently.',
          monument: null,
          sources: [],
        },
      });

      const res = await request(app)
        .post('/api/monuments/identify')
        .attach('image', VALID_JPEG_BUFFER, {
          filename: 'blurry.jpg',
          contentType: 'image/jpeg',
        });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Unable to identify the monument with certainty');
      expect(res.body.error).toContain('too dark');
    });

    it('returns 422 when n8n returns status "not_monument"', async () => {
      env.n8nWebhookUrl = 'http://localhost:5678/webhook/heritease';

      vi.spyOn(axios, 'post').mockResolvedValueOnce({
        data: {
          success: false,
          status: 'not_monument',
          message: 'Detected a modern coffee cup rather than a heritage structure.',
          monument: null,
          sources: [],
        },
      });

      const res = await request(app)
        .post('/api/monuments/identify')
        .attach('image', VALID_JPEG_BUFFER, {
          filename: 'cup.jpg',
          contentType: 'image/jpeg',
        });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('No heritage monument detected');
    });
  });

  // 7. Database search
  describe('GET /api/monuments/search', () => {
    it('returns 400 when search query "q" is missing', async () => {
      const res = await request(app).get('/api/monuments/search');

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Validation failed');
    });

    it('returns matching monuments using parameterized SQL queries', async () => {
      const querySpy = vi
        .spyOn(dbConfig, 'executeQuery')
        .mockResolvedValueOnce({ rows: [{ count: '1' }] } as never)
        .mockResolvedValueOnce({ rows: [SAMPLE_MONUMENT] } as never);

      const res = await request(app).get('/api/monuments/search?q=Taj');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.total).toBe(1);
      expect(res.body.data.monuments[0].canonical_name).toBe('Taj Mahal');
      expect(querySpy).toHaveBeenCalledTimes(2);
    });
  });

  // 8. Retrieving a monument by ID
  describe('GET /api/monuments/:id', () => {
    it('returns 400 for an invalid UUID parameter', async () => {
      const res = await request(app).get('/api/monuments/not-a-valid-uuid');

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Validation failed');
    });

    it('returns 404 when monument does not exist in the database', async () => {
      vi.spyOn(dbConfig, 'executeQuery').mockResolvedValueOnce({ rows: [] } as never);

      const res = await request(app).get(`/api/monuments/${SAMPLE_UUID}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Monument not found');
    });

    it('returns 200 with monument details and sources when found', async () => {
      vi.spyOn(dbConfig, 'executeQuery')
        .mockResolvedValueOnce({ rows: [SAMPLE_MONUMENT] } as never)
        .mockResolvedValueOnce({
          rows: [
            {
              id: '660e8400-e29b-41d4-a716-446655440001',
              monument_id: SAMPLE_UUID,
              source_title: 'ASI Heritage Archive',
              source_url: 'https://asi.nic.in/',
              publisher: 'Archaeological Survey of India',
              accessed_at: '2026-01-01T00:00:00.000Z',
              notes: null,
            },
          ],
        } as never);

      const res = await request(app).get(`/api/monuments/${SAMPLE_UUID}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.canonical_name).toBe('Taj Mahal');
      expect(res.body.data.commissioned_by).toBe('Mughal Emperor Shah Jahan');
      expect(res.body.data.main_architect).toBe('Ustad Ahmad Lahori');
      expect(res.body.data.sources).toHaveLength(1);
    });
  });

  // TTS configuration guard
  describe('POST /api/monuments/:id/audio', () => {
    it('returns 503 configuration error when TTS credentials are missing', async () => {
      env.ttsProvider = '';
      env.ttsApiKey = '';

      const res = await request(app)
        .post(`/api/monuments/${SAMPLE_UUID}/audio`)
        .send({ language: 'en', section: 'overview' });

      expect(res.status).toBe(503);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Text-to-speech provider is not configured');
    });
  });
});
