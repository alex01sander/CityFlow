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

/**
 * @openapi
 * tags:
 *   - name: DeliveryPoints
 *     description: Pontos de entrega
 */

/**
 * @openapi
 * /delivery-points:
 *   get:
 *     tags: [DeliveryPoints]
 *     summary: Listar pontos de entrega com paginação
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: number }
 *       - in: query
 *         name: limit
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Lista paginada de pontos
 *   post:
 *     tags: [DeliveryPoints]
 *     summary: Criar ponto de entrega
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DeliveryPoint'
 *     responses:
 *       201:
 *         description: Ponto criado
 */
router.get('/', validate(PaginationSchema, 'query'), getDeliveryPoints);
router.post('/', authMiddleware, validate(CreateDeliveryPointSchema, 'body'), createDeliveryPoint);

/**
 * @openapi
 * /delivery-points/{id}:
 *   get:
 *     tags: [DeliveryPoints]
 *     summary: Obter ponto por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Ponto encontrado
 *   put:
 *     tags: [DeliveryPoints]
 *     summary: Atualizar ponto de entrega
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
 *             $ref: '#/components/schemas/DeliveryPoint'
 *     responses:
 *       200:
 *         description: Ponto atualizado
 *   delete:
 *     tags: [DeliveryPoints]
 *     summary: Deletar ponto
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
