import { Router } from 'express';
import {
  createZone,
  getZones,
  getZoneById,
  updateZone,
  deleteZone,
} from '../controllers/zone.controller';
import { getDeliveryPointsByZone } from '../controllers/deliveryPoint.controller';

const router = Router();

// Rotas de lista e criação
router.get('/', getZones);
router.post('/', createZone);

// Listar pontos de entrega dentro de uma zona
router.get('/:zoneId/delivery-points', getDeliveryPointsByZone);

// Rotas de operações específicas por ID
router.get('/:id', getZoneById);
router.put('/:id', updateZone);
router.delete('/:id', deleteZone);

export default router;
