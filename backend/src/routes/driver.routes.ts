import express from 'express';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import {
  getMyRoutes,
  getMySchedule,
  markTripCompleted
} from '../controllers/driver.controller';

const router = express.Router();

// Все маршруты требуют аутентификации и роль DRIVER
router.use(authenticate);
router.use(requireRole('DRIVER'));

router.get('/routes', getMyRoutes);
router.get('/schedule', getMySchedule);
router.post('/trips', markTripCompleted);

export default router;


