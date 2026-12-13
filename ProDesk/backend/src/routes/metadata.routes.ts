import { Router } from 'express';

import {
  getGenresController,
  getSubgenresController,
  getMoodsController,
  getLicensesController,
} from '../controllers/metadata.controller.js';

import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

// تمام مسیرهای این فایل نیاز به ورود کاربر دارند.
router.use(authenticate);

// Genres
router.get('/genres', getGenresController);

// Subgenres
router.get('/subgenres', getSubgenresController);

// Moods
router.get('/moods', getMoodsController);

// Licenses
router.get('/licenses', getLicensesController);

export default router;