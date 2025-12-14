import express from 'express';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import {
  getAllTransport,
  getTransportById,
  createTransport,
  updateTransport,
  deleteTransport
} from '../controllers/transport.controller';

const router = express.Router();

// Все маршруты требуют аутентификации и роль ADMIN
router.use(authenticate);
router.use(requireRole('ADMIN'));

router.get('/', getAllTransport);
router.get('/:id', getTransportById);
router.post('/', createTransport);
router.put('/:id', updateTransport);
router.delete('/:id', deleteTransport);

export default router;


