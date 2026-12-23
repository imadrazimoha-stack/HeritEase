import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import { env } from '../config/env';
import { AppError } from '../utils/apiResponse';
import { logger } from '../utils/logger';

export const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

// Ensure the temporary uploads folder exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXTENSION[file.mimetype.toLowerCase()] || '.img';
    const uniqueId = crypto.randomBytes(12).toString('hex');
    cb(null, `monument-${Date.now()}-${uniqueId}${ext}`);
  },
});

const imageFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  const mime = (file.mimetype || '').toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
    cb(
      new AppError(
        400,
        'Unsupported file type',
        'Only JPEG, PNG, and WebP images are supported.'
      )
    );
    return;
  }
  cb(null, true);
};

export const uploadMonumentImage = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: env.maxUploadSizeBytes,
    files: 1,
  },
});

/**
 * Verifies the actual binary magic bytes of an uploaded file so renamed
 * non-image files cannot bypass MIME-type checks.
 */
export async function validateUploadedImageFile(filePath: string): Promise<void> {
  const handle = await fs.promises.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(12);
    const { bytesRead } = await handle.read(buffer, 0, 12, 0);

    if (bytesRead < 4) {
      throw new AppError(
        400,
        'Invalid image file',
        'The uploaded file is empty or corrupted.'
      );
    }

    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng =
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47;
    const isWebp =
      bytesRead >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';

    if (!isJpeg && !isPng && !isWebp) {
      throw new AppError(
        400,
        'Invalid image file',
        'File contents do not match a valid JPEG, PNG, or WebP image.'
      );
    }
  } finally {
    await handle.close();
  }
}

/**
 * Deletes a temporary uploaded file if it exists. Never throws to callers.
 */
export async function safeDeleteFile(filePath?: string): Promise<void> {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch (err) {
    const nodeErr = err as NodeJS.ErrnoException;
    if (nodeErr.code !== 'ENOENT') {
      logger.warn('Failed to delete temporary uploaded file', {
        filePath,
        message: nodeErr.message,
      });
    }
  }
}
