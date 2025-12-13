import { Router } from 'express';
import {
  createZone,
  getZones,
  getZoneById,
  updateZone,
  deleteZone,
} from '../controllers/zone.controller';

const router = Router();

// Rotas de lista e criação
router.get('/', getZones);
router.post('/', createZone);

// Rotas de operações específicas por ID
router.get('/:id', getZoneById);
router.put('/:id', updateZone);
router.delete('/:id', deleteZone);

export default router;
