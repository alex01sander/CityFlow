import { Router } from 'express';
import {
  createDeliveryPoint,
  getDeliveryPoints,
  getDeliveryPointById,
  updateDeliveryPoint,
  deleteDeliveryPoint,
} from '../controllers/deliveryPoint.controller';

const router = Router();

router.get('/', getDeliveryPoints);
router.post('/', createDeliveryPoint);

router.get('/:id', getDeliveryPointById);
router.put('/:id', updateDeliveryPoint);
router.delete('/:id', deleteDeliveryPoint);

export default router;
