import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { AppError, sendError } from '../utils/apiResponse';
import { logger } from '../utils/logger';
import { safeDeleteFile } from './upload.middleware';

/**
 * Handles requests to undefined API routes.
 */
export function notFoundHandler(req: Request, res: Response): Response {
  return sendError(
    res,
    404,
    'Endpoint not found',
    `No route matches ${req.method} ${req.originalUrl}`
  );
}

/**
 * Global Express error handling middleware.
 * Ensures temporary files are deleted and internal secrets/stack traces are never leaked.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): Response {
  // Always clean up any temporary file left on disk from Multer
  if (req.file?.path) {
    void safeDeleteFile(req.file.path);
  }

  // Handle Multer upload errors
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(
        res,
        413,
        'Uploaded image is too large',
        `Maximum allowed image size is ${env.maxUploadSizeMb} MB.`
      );
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return sendError(
        res,
        400,
        'Invalid upload field',
        'Expected a single image file in the "image" field.'
      );
    }
    return sendError(res, 400, 'File upload error', err.message);
  }

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const details = err.errors
      .map((issue) => {
        const field = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
        return `${field}${issue.message}`;
      })
      .join('; ');

    return sendError(res, 400, 'Validation failed', details);
  }

  // Handle malformed JSON request bodies
  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    return sendError(
      res,
      400,
      'Invalid JSON payload',
      'Request body contains malformed JSON.'
    );
  }

  // Handle known operational AppErrors
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.safeError);
  }

  // Log unexpected internal errors server-side without exposing details to the client
  const unexpectedMessage = err instanceof Error ? err.message : 'Unknown error';
  logger.error('Unhandled server error', {
    path: req.originalUrl,
    method: req.method,
    message: unexpectedMessage,
  });

  return sendError(
    res,
    500,
    'Internal server error',
    'An unexpected error occurred while processing your request.'
  );
}
