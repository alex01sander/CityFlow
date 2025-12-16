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

/**
 * @openapi
 * tags:
 *   - name: Stores
 *     description: Operações CRUD sobre lojas
 */

/**
 * @openapi
 * /stores/near:
 *   get:
 *     tags: [Stores]
 *     summary: Encontrar lojas próximas
 *     parameters:
 *       - in: query
 *         name: lng
 *         schema: { type: number }
 *       - in: query
 *         name: lat
 *         schema: { type: number }
 *       - in: query
 *         name: radius
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Lista de lojas próximas
 */
// Rotas geoespaciais (ANTES das rotas por ID)
router.get('/near', validate(GetStoresNearSchema, 'query'), getStoresNear);

/**
 * @openapi
 * /stores:
 *   get:
 *     tags: [Stores]
 *     summary: Listar lojas com paginação
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: number }
 *       - in: query
 *         name: limit
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Lista paginada de lojas
 *   post:
 *     tags: [Stores]
 *     summary: Criar uma nova loja
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Store'
 *     responses:
 *       201:
 *         description: Loja criada
 */
// Rotas de lista e criação
router.get('/', validate(PaginationSchema, 'query'), getStores);
router.post('/', authMiddleware, validate(CreateStoreSchema, 'body'), createStore);

/**
 * @openapi
 * /stores/{id}:
 *   get:
 *     tags: [Stores]
 *     summary: Obter loja por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Loja encontrada
 *   put:
 *     tags: [Stores]
 *     summary: Atualizar loja
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Store'
 *     responses:
 *       200:
 *         description: Loja atualizada
 *   delete:
 *     tags: [Stores]
 *     summary: Deletar loja
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Deletado com sucesso
 */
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
