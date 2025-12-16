import { Router } from 'express';
import {
  createDeliveryPoint,
  getDeliveryPoints,
  getDeliveryPointById,
  updateDeliveryPoint,
  deleteDeliveryPoint,
} from '../controllers/deliveryPoint.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  CreateDeliveryPointSchema,
  UpdateDeliveryPointSchema,
  IdSchema,
  PaginationSchema,
} from '../schemas';

const router = Router();

router.get('/', validate(PaginationSchema, 'query'), getDeliveryPoints);
router.post('/', authMiddleware, validate(CreateDeliveryPointSchema, 'body'), createDeliveryPoint);

router.get('/:id', validate(IdSchema, 'params'), getDeliveryPointById);
router.put(
  '/:id',
  authMiddleware,
  validate(IdSchema, 'params'),
  validate(UpdateDeliveryPointSchema, 'body'),
  updateDeliveryPoint
);
router.delete('/:id', authMiddleware, validate(IdSchema, 'params'), deleteDeliveryPoint);

export default router;
