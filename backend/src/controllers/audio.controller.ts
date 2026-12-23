import { NextFunction, Request, Response } from 'express';
import { integrationStatus } from '../config/env';
import { audioRequestBodySchema } from '../schemas/monument.schema';
import { monumentService } from '../services/monument.service';
import { buildNarrationText, ttsService } from '../services/tts.service';
import { AppError, sendSuccess } from '../utils/apiResponse';

/**
 * POST /api/monuments/:id/audio
 * Generates text-to-speech narration for the selected monument.
 */
export async function generateMonumentAudio(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!integrationStatus.isTtsConfigured()) {
      throw new AppError(
        503,
        'Text-to-speech provider is not configured',
        'TTS_PROVIDER and TTS_API_KEY must be configured in your .env file before generating audio.'
      );
    }

    const { language, section, text } = audioRequestBodySchema.parse(req.body ?? {});
    const monument = await monumentService.getMonumentById(req.params.id);

    const narrationText = text ?? buildNarrationText(monument, section);
    const audioResult = await ttsService.generateSpeech(narrationText, language);

    sendSuccess(res, 200, 'Audio narration generated successfully', {
      monumentId: monument.id,
      canonicalName: monument.canonical_name,
      section,
      ...audioResult,
    });
  } catch (err) {
    next(err);
  }
}
