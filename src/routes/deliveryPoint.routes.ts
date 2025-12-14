import { Router } from 'express';
import {
  createDeliveryPoint,
  getDeliveryPoints,
  getDeliveryPointById,
  updateDeliveryPoint,
  deleteDeliveryPoint,
} from '../controllers/deliveryPoint.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getDeliveryPoints);
router.post('/', authMiddleware, createDeliveryPoint);

router.get('/:id', getDeliveryPointById);
router.put('/:id', authMiddleware, updateDeliveryPoint);
router.delete('/:id', authMiddleware, deleteDeliveryPoint);

export default router;
