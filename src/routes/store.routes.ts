import { Router } from 'express';
import {
  createStore,
  getStores,
  getStoreById,
  updateStore,
  deleteStore,
  getStoresNear,
} from '../controllers/store.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  CreateStoreSchema,
  UpdateStoreSchema,
  GetStoresNearSchema,
  IdSchema,
  PaginationSchema,
} from '../schemas';

const router = Router();

// Rotas geoespaciais (ANTES das rotas por ID)
router.get('/near', validate(GetStoresNearSchema, 'query'), getStoresNear);

// Rotas de lista e criação
router.get('/', validate(PaginationSchema, 'query'), getStores);
router.post('/', authMiddleware, validate(CreateStoreSchema, 'body'), createStore);

// Rotas de operações específicas por ID
router.get('/:id', validate(IdSchema, 'params'), getStoreById);
router.put(
  '/:id',
  authMiddleware,
  validate(IdSchema, 'params'),
  validate(UpdateStoreSchema, 'body'),
  updateStore
);
router.delete('/:id', authMiddleware, validate(IdSchema, 'params'), deleteStore);

export default router;
