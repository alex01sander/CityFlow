import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { ZoneModel } from '../models/zone.model';
import { StoreModel } from '../models/store.model';

/**
 * Helper: Valida se um polígono GeoJSON é válido
 */
const validatePolygon = (polygon: any): { isValid: boolean; error?: string } => {
  if (!polygon) {
    return { isValid: false, error: 'Polygon is required.' };
  }

  if (polygon.type !== 'Polygon') {
    return { isValid: false, error: 'Polygon type must be "Polygon".' };
  }

  if (!Array.isArray(polygon.coordinates) || polygon.coordinates.length === 0) {
    return { isValid: false, error: 'Polygon coordinates must be a non-empty array.' };
  }

  // Validar cada ring
  for (const ring of polygon.coordinates) {
    if (!Array.isArray(ring) || ring.length < 4) {
      return {
        isValid: false,
        error: 'Each ring must have at least 4 points (3 unique + closure).',
      };
    }

    // Validar fechamento
    const first = ring[0];
    const last = ring[ring.length - 1];

    if (
      !Array.isArray(first) ||
      !Array.isArray(last) ||
      first.length !== 2 ||
      last.length !== 2 ||
      first[0] !== last[0] ||
      first[1] !== last[1]
    ) {
      return { isValid: false, error: 'Polygon rings must be closed (first point = last point).' };
    }

    // Validar coordenadas
    for (const point of ring) {
      if (!Array.isArray(point) || point.length !== 2) {
        return { isValid: false, error: 'Each coordinate must be [lng, lat].' };
      }

      const [lng, lat] = point;

      if (typeof lng !== 'number' || typeof lat !== 'number') {
        return { isValid: false, error: 'Coordinates must be numbers.' };
      }

      if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
        return {
          isValid: false,
          error: 'Invalid coordinates: lng must be in [-180, 180], lat in [-90, 90].',
        };
      }
    }
  }

  return { isValid: true };
};

/**
 * POST /zones - Criar zona
 */
export const createZone = async (req: Request, res: Response) => {
  try {
    const { name, polygon, ownerStoreId } = req.body;

    // Validar campos obrigatórios
    if (!name || !polygon || !ownerStoreId) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Name, polygon, and ownerStoreId are required.',
          code: 'VALIDATION_ERROR',
        },
      });
    }

    // Validar ObjectId
    if (!isValidObjectId(ownerStoreId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid ownerStoreId format.', code: 'VALIDATION_ERROR' },
      });
    }

    // Validar polygon GeoJSON
    const polygonValidation = validatePolygon(polygon);
    if (!polygonValidation.isValid) {
      return res.status(400).json({
        success: false,
        error: { message: polygonValidation.error, code: 'VALIDATION_ERROR' },
      });
    }

    // Validar se loja existe
    const store = await StoreModel.findById(ownerStoreId);
    if (!store) {
      return res.status(400).json({
        success: false,
        error: { message: 'Owner store does not exist.', code: 'NOT_FOUND' },
      });
    }

    // If authenticated and user has a storeId, ensure they own the zone
    const user = (req as any).user;
    if (user && user.storeId) {
      const userStoreId = user.storeId.toString ? user.storeId.toString() : String(user.storeId);
      if (userStoreId !== String(ownerStoreId)) {
        return res.status(403).json({
          success: false,
          error: {
            message: 'Forbidden: user does not own the specified store',
            code: 'FORBIDDEN',
          },
        });
      }
    }

    // Criar zona
    const created = await ZoneModel.create({
      name,
      polygon: { type: 'Polygon', coordinates: polygon.coordinates },
      ownerStoreId,
    });

    return res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    console.error('Zone creation error:', err);

    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * GET /zones - Listar zonas com paginação
 */
export const getZones = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    // Validar paginação
    if (page < 1 || limit < 1) {
      return res.status(400).json({
        success: false,
        error: { message: 'Page and limit must be positive integers.', code: 'VALIDATION_ERROR' },
      });
    }

    const skip = (page - 1) * limit;

    const total = await ZoneModel.countDocuments();
    const zones = await ZoneModel.find()
      .populate('ownerStoreId', 'name category')
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      data: zones,
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    console.error('Get zones error:', err);

    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * GET /zones/:id - Obter zona por ID
 */
export const getZoneById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validar ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid zone ID format.', code: 'VALIDATION_ERROR' },
      });
    }

    const zone = await ZoneModel.findById(id).populate('ownerStoreId', 'name category');

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: { message: 'Zone not found.', code: 'NOT_FOUND' },
      });
    }

    return res.status(200).json({ success: true, data: zone });
  } catch (err: any) {
    console.error('Get zone by ID error:', err);

    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * PUT /zones/:id - Atualizar zona
 */
export const updateZone = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, polygon, ownerStoreId } = req.body;

    // Validar ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid zone ID format.', code: 'VALIDATION_ERROR' },
      });
    }

    // Validar polygon se fornecido
    if (polygon !== undefined) {
      const polygonValidation = validatePolygon(polygon);
      if (!polygonValidation.isValid) {
        return res.status(400).json({
          success: false,
          error: { message: polygonValidation.error, code: 'VALIDATION_ERROR' },
        });
      }
    }

    // Validar ownerStoreId se fornecido
    if (ownerStoreId !== undefined) {
      if (!isValidObjectId(ownerStoreId)) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid ownerStoreId format.', code: 'VALIDATION_ERROR' },
        });
      }

      const store = await StoreModel.findById(ownerStoreId);
      if (!store) {
        return res.status(400).json({
          success: false,
          error: { message: 'Owner store does not exist.', code: 'NOT_FOUND' },
        });
      }
    }

    // Construir payload
    const payload: any = {};

    if (name !== undefined) payload.name = name;
    if (polygon !== undefined) {
      payload.polygon = { type: 'Polygon', coordinates: polygon.coordinates };
    }
    if (ownerStoreId !== undefined) payload.ownerStoreId = ownerStoreId;

    // Atualizar
    const updated = await ZoneModel.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    }).populate('ownerStoreId', 'name category');

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: { message: 'Zone not found.', code: 'NOT_FOUND' },
      });
    }

    return res.status(200).json({ success: true, data: updated });
  } catch (err: any) {
    console.error('Update zone error:', err);

    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * DELETE /zones/:id - Deletar zona
 */
export const deleteZone = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validar ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid zone ID format.', code: 'VALIDATION_ERROR' },
      });
    }

    const deleted = await ZoneModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: { message: 'Zone not found.', code: 'NOT_FOUND' },
      });
    }

    return res.status(200).json({
      success: true,
      data: { message: 'Zone deleted successfully.', id: deleted._id },
    });
  } catch (err: any) {
    console.error('Delete zone error:', err);

    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * GET /zones/contains?lng=&lat= - Encontrar zonas que cobrem um ponto
 */
export const getZonesContainsPoint = async (req: Request, res: Response) => {
  try {
    const lng = parseFloat(req.query.lng as string);
    const lat = parseFloat(req.query.lat as string);

    if (isNaN(lng) || isNaN(lat)) {
      return res.status(400).json({
        success: false,
        error: { message: 'lng and lat must be valid numbers.', code: 'VALIDATION_ERROR' },
      });
    }

    if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Invalid coordinates: lng in [-180,180], lat in [-90,90].',
          code: 'VALIDATION_ERROR',
        },
      });
    }

    const point = { type: 'Point', coordinates: [lng, lat] };

    const zones = await ZoneModel.find({
      polygon: { $geoIntersects: { $geometry: point } },
    }).populate('ownerStoreId', 'name category');

    return res.status(200).json({ success: true, data: zones });
  } catch (err: any) {
    console.error('Get zones contains point error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * GET /zones/near?lng=&lat=&distance= - Encontrar zonas a uma certa distância (em metros)
 */
export const getZonesNear = async (req: Request, res: Response) => {
  try {
    const lng = parseFloat(req.query.lng as string);
    const lat = parseFloat(req.query.lat as string);
    const distance = parseFloat(req.query.distance as string);

    if (isNaN(lng) || isNaN(lat) || isNaN(distance)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'lng, lat, and distance must be valid numbers.',
          code: 'VALIDATION_ERROR',
        },
      });
    }

    if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Invalid coordinates: lng in [-180,180], lat in [-90,90].',
          code: 'VALIDATION_ERROR',
        },
      });
    }

    if (distance < 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'Distance must be positive.', code: 'VALIDATION_ERROR' },
      });
    }

    const point = { type: 'Point', coordinates: [lng, lat] };

    const zones = await ZoneModel.aggregate([
      {
        $geoNear: {
          near: point as any,
          distanceField: 'distance',
          maxDistance: distance,
          spherical: true,
        },
      },
      {
        $lookup: {
          from: 'stores',
          localField: 'ownerStoreId',
          foreignField: '_id',
          as: 'ownerStoreId',
        },
      },
      {
        $unwind: {
          path: '$ownerStoreId',
          preserveNullAndEmptyArrays: true,
        },
      },
    ]);

    return res.status(200).json({ success: true, data: zones });
  } catch (err: any) {
    console.error('Get zones near error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};
