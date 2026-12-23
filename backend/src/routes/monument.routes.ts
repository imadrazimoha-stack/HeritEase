import { Router } from 'express';
import {
  getMonumentById,
  identifyMonument,
  searchMonuments,
} from '../controllers/monument.controller';
import { uploadMonumentImage } from '../middleware/upload.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import {
  monumentIdParamsSchema,
  searchQuerySchema,
} from '../schemas/monument.schema';

const router = Router();

// Identify a monument from an uploaded image
router.post('/identify', uploadMonumentImage.single('image'), identifyMonument);

// Search stored monuments (must be registered before /:id)
router.get(
  '/search',
  validateRequest({ query: searchQuerySchema }),
  searchMonuments
);

// Retrieve a monument by database UUID
router.get(
  '/:id',
  validateRequest({ params: monumentIdParamsSchema }),
  getMonumentById
);

export default router;
