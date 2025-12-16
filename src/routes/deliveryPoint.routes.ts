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
 *     description: Delivery points
 */

/**
 * @openapi
 * /delivery-points:
 *   get:
 *     tags: [DeliveryPoints]
 *     summary: List delivery points with pagination
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: number }
 *       - in: query
 *         name: limit
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Paginated list of delivery points
 *   post:
 *     tags: [DeliveryPoints]
 *     summary: Create delivery point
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
 *         description: Delivery point created
 */
router.get('/', validate(PaginationSchema, 'query'), getDeliveryPoints);
router.post('/', authMiddleware, validate(CreateDeliveryPointSchema, 'body'), createDeliveryPoint);

/**
 * @openapi
 * /delivery-points/{id}:
 *   get:
 *     tags: [DeliveryPoints]
 *     summary: Get delivery point by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Delivery point found
 *   put:
 *     tags: [DeliveryPoints]
 *     summary: Update delivery point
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
 *         description: Delivery point updated
 *   delete:
 *     tags: [DeliveryPoints]
 *     summary: Delete delivery point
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
