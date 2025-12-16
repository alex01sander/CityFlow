import { Router } from 'express';
import {
  createZone,
  getZones,
  getZoneById,
  updateZone,
  deleteZone,
  getZonesContainsPoint,
  getZonesNear,
} from '../controllers/zone.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { getDeliveryPointsByZone } from '../controllers/deliveryPoint.controller';
import { validate } from '../middleware/validate.middleware';
import {
  CreateZoneSchema,
  UpdateZoneSchema,
  GetZonesContainsSchema,
  GetZonesNearSchema,
  IdSchema,
  PaginationSchema,
  GetDeliveryPointsByZoneSchema,
} from '../schemas';

const router = Router();

/**
 * @openapi
 * tags:
 *   - name: Zones
 *     description: Delivery zones management
 */

/**
 * @openapi
 * /zones/contains:
 *   get:
 *     tags: [Zones]
 *     summary: Find zones that contain a point
 *     parameters:
 *       - in: query
 *         name: lng
 *         schema: { type: number }
 *       - in: query
 *         name: lat
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Zones that contain the point
 */
// Rotas geoespaciais e especiais (ANTES das rotas por ID)
router.get('/contains', validate(GetZonesContainsSchema, 'query'), getZonesContainsPoint);
/**
 * @openapi
 * /zones/near:
 *   get:
 *     tags: [Zones]
 *     summary: Find nearby zones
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
 *         description: Nearby zones
 */
router.get('/near', validate(GetZonesNearSchema, 'query'), getZonesNear);

/**
 * @openapi
 * /zones/{zoneId}/delivery-points:
 *   get:
 *     tags: [Zones]
 *     summary: List delivery points in a zone
 *     parameters:
 *       - in: path
 *         name: zoneId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Delivery points in the zone
 */
router.get(
  '/:zoneId/delivery-points',
  validate(GetDeliveryPointsByZoneSchema, 'params'),
  getDeliveryPointsByZone
);

/**
 * @openapi
 * /zones:
 *   get:
 *     tags: [Zones]
 *     summary: List zones with pagination
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: number }
 *       - in: query
 *         name: limit
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Paginated list of zones
 *   post:
 *     tags: [Zones]
 *     summary: Create a zone
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Zone'
 *     responses:
 *       201:
 *         description: Zone created
 */
// Rotas de lista e criação
router.get('/', validate(PaginationSchema, 'query'), getZones);
router.post('/', authMiddleware, validate(CreateZoneSchema, 'body'), createZone);

/**
 * @openapi
 * /zones/{id}:
 *   get:
 *     tags: [Zones]
 *     summary: Get zone by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Zone found
 *   put:
 *     tags: [Zones]
 *     summary: Update zone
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
 *             $ref: '#/components/schemas/Zone'
 *     responses:
 *       200:
 *         description: Zone updated
 *   delete:
 *     tags: [Zones]
 *     summary: Delete zone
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
// Rotas por ID
router.get('/:id', validate(IdSchema, 'params'), getZoneById);
router.put(
  '/:id',
  authMiddleware,
  validate(IdSchema, 'params'),
  validate(UpdateZoneSchema, 'body'),
  updateZone
);
router.delete('/:id', authMiddleware, validate(IdSchema, 'params'), deleteZone);

export default router;
