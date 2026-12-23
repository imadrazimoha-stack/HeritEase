import { Response } from 'express';

export interface SuccessApiResponse<T = unknown> {
  success: true;
  message: string;
  data?: T;
}

export interface ErrorApiResponse {
  success: false;
  message: string;
  error: string;
}

/**
 * Custom operational error carrying an HTTP status code and a safe client-facing error message.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly safeError: string;
  public readonly isOperational: boolean;

  constructor(statusCode: number, message: string, safeError?: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.safeError = safeError ?? message;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function sendSuccess<T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T
): Response<SuccessApiResponse<T>> {
  const payload: SuccessApiResponse<T> = {
    success: true,
    message,
  };
  if (data !== undefined) {
    payload.data = data;
  }
  return res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  statusCode: number,
  message: string,
  error: string
): Response<ErrorApiResponse> {
  return res.status(statusCode).json({
    success: false,
    message,
    error,
  });
}
