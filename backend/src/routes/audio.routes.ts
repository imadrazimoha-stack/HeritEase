import { Router } from 'express';
import { generateMonumentAudio } from '../controllers/audio.controller';
import { validateRequest } from '../middleware/validation.middleware';
import {
  audioRequestBodySchema,
  monumentIdParamsSchema,
} from '../schemas/monument.schema';

const router = Router();

router.post(
  '/:id/audio',
  validateRequest({
    params: monumentIdParamsSchema,
    body: audioRequestBodySchema,
  }),
  generateMonumentAudio
);

export default router;
