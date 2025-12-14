import express from 'express';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import {
  getStatistics,
  exportReport
} from '../controllers/report.controller';

const router = express.Router();

// Все маршруты требуют аутентификации и роль ADMIN
router.use(authenticate);
router.use(requireRole('ADMIN'));

router.get('/statistics', getStatistics);
router.get('/export', exportReport);

export default router;


