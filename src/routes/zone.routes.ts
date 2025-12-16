import { Router } from 'express';
import {
  createZone,
  getZones,
  getZoneById,
  updateZone,
  deleteZone,
  getZonesContainsPoint,
  getZonesNear,
} from '../controllers/zone.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { getDeliveryPointsByZone } from '../controllers/deliveryPoint.controller';
import { validate } from '../middleware/validate.middleware';
import {
  CreateZoneSchema,
  UpdateZoneSchema,
  GetZonesContainsSchema,
  GetZonesNearSchema,
  IdSchema,
  PaginationSchema,
  GetDeliveryPointsByZoneSchema,
} from '../schemas';

const router = Router();

// Rotas geoespaciais e especiais (ANTES das rotas por ID)
router.get('/contains', validate(GetZonesContainsSchema, 'query'), getZonesContainsPoint);
router.get('/near', validate(GetZonesNearSchema, 'query'), getZonesNear);
router.get(
  '/:zoneId/delivery-points',
  validate(GetDeliveryPointsByZoneSchema, 'params'),
  getDeliveryPointsByZone
);

// Rotas de lista e criação
router.get('/', validate(PaginationSchema, 'query'), getZones);
router.post('/', authMiddleware, validate(CreateZoneSchema, 'body'), createZone);

// Rotas de operações específicas por ID
router.get('/:id', validate(IdSchema, 'params'), getZoneById);
router.put(
  '/:id',
  authMiddleware,
  validate(IdSchema, 'params'),
  validate(UpdateZoneSchema, 'body'),
  updateZone
);
router.delete('/:id', authMiddleware, validate(IdSchema, 'params'), deleteZone);

export default router;
