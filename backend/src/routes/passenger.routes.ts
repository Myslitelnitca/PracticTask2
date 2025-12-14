import express from 'express';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import {
  getSchedule,
  searchRoutes,
  getUpcomingTrips
} from '../controllers/passenger.controller';

const router = express.Router();

// Все маршруты требуют аутентификации и роль PASSENGER
router.use(authenticate);
router.use(requireRole('PASSENGER'));

router.get('/schedule', getSchedule);
router.get('/routes/search', searchRoutes);
router.get('/upcoming', getUpcomingTrips);

export default router;


