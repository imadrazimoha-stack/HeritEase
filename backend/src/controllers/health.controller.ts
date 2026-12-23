import { Request, Response } from 'express';

/**
 * GET /api/health
 * Returns basic service availability status.
 */
export function getHealth(_req: Request, res: Response): Response {
  return res.status(200).json({
    success: true,
    message: 'HeritEase backend is running',
  });
}
