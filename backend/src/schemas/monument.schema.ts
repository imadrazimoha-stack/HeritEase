import { z } from 'zod';

/**
 * Request validation schemas
 */
export const identifyBodySchema = z.object({
  language: z
    .string()
    .trim()
    .min(2, 'Language code must be at least 2 characters')
    .max(15, 'Language code must be at most 15 characters')
    .optional(),
  locationHint: z
    .string()
    .trim()
    .max(200, 'Location hint must be at most 200 characters')
    .optional(),
});

export const searchQuerySchema = z.object({
  q: z
    .string({ required_error: 'Search query parameter "q" is required' })
    .trim()
    .min(1, 'Search query parameter "q" cannot be empty')
    .max(150, 'Search query must be at most 150 characters'),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const monumentIdParamsSchema = z.object({
  id: z.string().uuid('Invalid monument ID. Expected a valid UUID.'),
});

export const audioRequestBodySchema = z.object({
  language: z
    .string()
    .trim()
    .min(2, 'Language code must be at least 2 characters')
    .max(15, 'Language code must be at most 15 characters')
    .default('en'),
  section: z
    .enum(['overview', 'history', 'architecture', 'cultural_significance', 'full'])
    .default('overview'),
  text: z
    .string()
    .trim()
    .min(1, 'Narration text cannot be empty when provided')
    .max(4000, 'Narration text must be at most 4000 characters')
    .optional(),
});

/**
 * Response validation schemas for n8n webhook output
 */
export const n8nStatusSchema = z.enum([
  'identified',
  'not_monument',
  'uncertain',
  'invalid_request',
  'error',
]);

export const monumentSourceSchema = z.object({
  id: z.string().optional(),
  monument_id: z.string().optional(),
  source_title: z.string().nullable().optional().default(null),
  source_url: z.string().nullable().optional().default(null),
  publisher: z.string().nullable().optional().default(null),
  accessed_at: z.string().nullable().optional().default(null),
  notes: z.string().nullable().optional().default(null),
});

export const monumentSchema = z.object({
  id: z.string().min(1),
  canonical_name: z.string().min(1),
  alternate_names: z.array(z.unknown()).optional().default([]),
  city: z.string().nullable().optional().default(null),
  region: z.string().nullable().optional().default(null),
  country: z.string().nullable().optional().default(null),
  latitude: z.number().nullable().optional().default(null),
  longitude: z.number().nullable().optional().default(null),
  commissioned_by: z.string().nullable().optional().default(null),
  main_architect: z.string().nullable().optional().default(null),
  overview: z.string().nullable().optional().default(null),
  history: z.string().nullable().optional().default(null),
  architecture: z.string().nullable().optional().default(null),
  cultural_significance: z.string().nullable().optional().default(null),
  timeline: z.array(z.unknown()).optional().default([]),
  verification_status: z.string().optional().default('unreviewed'),
  created_at: z.string().nullable().optional().default(null),
  updated_at: z.string().nullable().optional().default(null),
});

export const n8nIdentifyResponseSchema = z
  .object({
    success: z.boolean(),
    status: n8nStatusSchema,
    source_type: z.string().nullable().optional().default(null),
    message: z.string().nullable().optional().default(null),
    monument: monumentSchema.nullable().optional().default(null),
    sources: z.array(monumentSourceSchema).optional().default([]),
  })
  .superRefine((data, ctx) => {
    if (data.status === 'identified' && !data.monument) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['monument'],
        message: 'Monument object is required when status is "identified"',
      });
    }
  });
