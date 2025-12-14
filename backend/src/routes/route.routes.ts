import express from 'express';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import {
  getAllRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute,
  assignTransportAndDriver,
  createReverseRoute
} from '../controllers/route.controller';

const router = express.Router();

// Все маршруты требуют аутентификации и роль ADMIN
router.use(authenticate);
router.use(requireRole('ADMIN'));

router.get('/', getAllRoutes);
router.get('/:id', getRouteById);
router.post('/', createRoute);
router.post('/:id/reverse', createReverseRoute);
router.put('/:id', updateRoute);
router.delete('/:id', deleteRoute);
router.post('/:id/assign', assignTransportAndDriver);

export default router;


