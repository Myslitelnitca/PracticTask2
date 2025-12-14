import express from 'express';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import { getDrivers } from '../controllers/admin.controller';

const router = express.Router();

// Все маршруты требуют аутентификации и роль ADMIN
router.use(authenticate);
router.use(requireRole('ADMIN'));

router.get('/drivers', getDrivers);

export default router;


