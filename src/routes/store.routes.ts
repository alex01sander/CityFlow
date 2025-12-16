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
 *     description: CRUD operations for stores
 */

/**
 * @openapi
 * /stores/near:
 *   get:
 *     tags: [Stores]
 *     summary: Find nearby stores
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
 *         description: List of nearby stores
 */
// Rotas geoespaciais (ANTES das rotas por ID)
router.get('/near', validate(GetStoresNearSchema, 'query'), getStoresNear);

/**
 * @openapi
 * /stores:
 *   get:
 *     tags: [Stores]
 *     summary: List stores with pagination
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: number }
 *       - in: query
 *         name: limit
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Paginated list of stores
 *   post:
 *     tags: [Stores]
 *     summary: Create a new store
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
 *         description: Store created
 */
// Rotas de lista e criação
router.get('/', validate(PaginationSchema, 'query'), getStores);
router.post('/', authMiddleware, validate(CreateStoreSchema, 'body'), createStore);

/**
 * @openapi
 * /stores/{id}:
 *   get:
 *     tags: [Stores]
 *     summary: Get store by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Store found
 *   put:
 *     tags: [Stores]
 *     summary: Update store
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
 *         description: Store updated
 *   delete:
 *     tags: [Stores]
 *     summary: Delete store
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Deleted successfully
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
