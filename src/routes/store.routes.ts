import { Router } from 'express';
import { createStore } from '../controllers/store.controller';

const router = Router();

router.post('/', createStore);
// depois iremos adicionar GET, PUT, DELETE etc.

export default router;
