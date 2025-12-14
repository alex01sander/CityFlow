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

const router = Router();

// Rotas de lista e criação
router.get('/', getStores);
router.post('/', authMiddleware, createStore);

// Rotas geoespaciais
router.get('/near', getStoresNear);

// Rotas de operações específicas por ID
router.get('/:id', getStoreById);
router.put('/:id', authMiddleware, updateStore);
router.delete('/:id', authMiddleware, deleteStore);

export default router;
