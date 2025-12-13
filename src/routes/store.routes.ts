import { Router } from 'express';
import {
  createStore,
  getStores,
  getStoreById,
  updateStore,
  deleteStore,
} from '../controllers/store.controller';

const router = Router();

// Rotas de lista e criação
router.get('/', getStores);
router.post('/', createStore);

// Rotas de operações específicas por ID
router.get('/:id', getStoreById);
router.put('/:id', updateStore);
router.delete('/:id', deleteStore);

export default router;
