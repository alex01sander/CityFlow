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
 *     description: Gerenciamento de zonas de entrega
 */

/**
 * @openapi
 * /zones/contains:
 *   get:
 *     tags: [Zones]
 *     summary: Encontrar zonas que contenham um ponto
 *     parameters:
 *       - in: query
 *         name: lng
 *         schema: { type: number }
 *       - in: query
 *         name: lat
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Zonas que contêm o ponto
 */
// Rotas geoespaciais e especiais (ANTES das rotas por ID)
router.get('/contains', validate(GetZonesContainsSchema, 'query'), getZonesContainsPoint);
/**
 * @openapi
 * /zones/near:
 *   get:
 *     tags: [Zones]
 *     summary: Encontrar zonas próximas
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
 *         description: Zonas próximas
 */
router.get('/near', validate(GetZonesNearSchema, 'query'), getZonesNear);

/**
 * @openapi
 * /zones/{zoneId}/delivery-points:
 *   get:
 *     tags: [Zones]
 *     summary: Listar pontos de entrega dentro da zona
 *     parameters:
 *       - in: path
 *         name: zoneId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Pontos de entrega na zona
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
 *     summary: Listar zonas com paginação
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: number }
 *       - in: query
 *         name: limit
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Lista paginada de zonas
 *   post:
 *     tags: [Zones]
 *     summary: Criar uma zona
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
 *         description: Zona criada
 */
// Rotas de lista e criação
router.get('/', validate(PaginationSchema, 'query'), getZones);
router.post('/', authMiddleware, validate(CreateZoneSchema, 'body'), createZone);

/**
 * @openapi
 * /zones/{id}:
 *   get:
 *     tags: [Zones]
 *     summary: Obter zona por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Zona encontrada
 *   put:
 *     tags: [Zones]
 *     summary: Atualizar zona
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
 *         description: Zona atualizada
 *   delete:
 *     tags: [Zones]
 *     summary: Deletar zona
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
