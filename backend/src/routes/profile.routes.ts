import express from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import {
  getProfile,
  updateProfile
} from '../controllers/profile.controller';

const router = express.Router();

// Все маршруты требуют аутентификации
router.use(authenticate);

router.get('/', getProfile);
router.put('/', updateProfile);

export default router;


