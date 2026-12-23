import { NextFunction, Request, Response } from 'express';
import {
  safeDeleteFile,
  validateUploadedImageFile,
} from '../middleware/upload.middleware';
import { identifyBodySchema, searchQuerySchema } from '../schemas/monument.schema';
import { monumentService } from '../services/monument.service';
import { AppError, sendSuccess } from '../utils/apiResponse';

/**
 * POST /api/monuments/identify
 * Accepts an uploaded monument image, validates it, forwards it to n8n as
 * binary multipart/form-data, and cleans up the temporary file afterwards.
 */
export async function identifyMonument(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const uploadedFilePath = req.file?.path;

  try {
    if (!req.file) {
      throw new AppError(
        400,
        'Image file is required',
        'Please attach an image file in the "image" form-data field.'
      );
    }

    const { language, locationHint } = identifyBodySchema.parse(req.body ?? {});

    // Verify the file's actual binary header matches JPEG, PNG, or WebP
    await validateUploadedImageFile(req.file.path);

    const identificationResult = await monumentService.identifyMonument({
      filePath: req.file.path,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      language,
      locationHint,
    });

    sendSuccess(res, 200, 'Monument identified successfully', {
      status: identificationResult.status,
      source_type: identificationResult.source_type ?? null,
      monument: identificationResult.monument ?? null,
      sources: identificationResult.sources,
    });
  } catch (err) {
    next(err);
  } finally {
    await safeDeleteFile(uploadedFilePath);
  }
}

/**
 * GET /api/monuments/search?q=...
 * Searches monuments stored in PostgreSQL/Supabase by name or location.
 */
export async function searchMonuments(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { q, limit, offset } = searchQuerySchema.parse(req.query);
    const result = await monumentService.searchMonuments(q, limit, offset);
    sendSuccess(res, 200, 'Monuments retrieved successfully', result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/monuments/:id
 * Retrieves a single monument and its sources by UUID.
 */
export async function getMonumentById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const monument = await monumentService.getMonumentById(req.params.id);
    sendSuccess(res, 200, 'Monument retrieved successfully', monument);
  } catch (err) {
    next(err);
  }
}
