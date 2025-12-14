import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { DeliveryPointModel } from '../models/deliveryPoint.model';
import { StoreModel } from '../models/store.model';
import { ZoneModel } from '../models/zone.model';

/** Helper: valida storeId */
const validateStoreExists = async (storeId: any) => {
  if (!isValidObjectId(storeId)) return { ok: false, msg: 'Invalid storeId format.' };
  const store = await StoreModel.findById(storeId);
  if (!store) return { ok: false, msg: 'Store not found.' };
  return { ok: true };
};

export const createDeliveryPoint = async (req: Request, res: Response) => {
  try {
    const { identifier, location, description, storeId } = req.body;

    if (!identifier || !location || !location.coordinates || !storeId) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'identifier, location and storeId are required.',
          code: 'VALIDATION_ERROR',
        },
      });
    }

    const storeCheck = await validateStoreExists(storeId);
    if (!storeCheck.ok) {
      return res
        .status(400)
        .json({ success: false, error: { message: storeCheck.msg, code: 'VALIDATION_ERROR' } });
    }

    // If authenticated and user has a storeId, ensure they own the delivery point's store
    const user = (req as any).user;
    if (user && user.storeId) {
      const userStoreId = user.storeId.toString ? user.storeId.toString() : String(user.storeId);
      if (userStoreId !== String(storeId)) {
        return res
          .status(403)
          .json({
            success: false,
            error: {
              message: 'Forbidden: user does not own the specified store',
              code: 'FORBIDDEN',
            },
          });
      }
    }

    const created = await DeliveryPointModel.create({
      identifier,
      location: { type: 'Point', coordinates: location.coordinates },
      description,
      storeId,
    });

    return res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    console.error('Create delivery point error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

export const getDeliveryPoints = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const storeId = req.query.storeId as string | undefined;

    if (page < 1 || limit < 1) {
      return res.status(400).json({
        success: false,
        error: { message: 'Page and limit must be positive integers.', code: 'VALIDATION_ERROR' },
      });
    }

    const skip = (page - 1) * limit;

    const filter: any = {};
    if (storeId) {
      if (!isValidObjectId(storeId))
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid storeId format.', code: 'VALIDATION_ERROR' },
        });
      filter.storeId = storeId;
    }

    const total = await DeliveryPointModel.countDocuments(filter);
    const points = await DeliveryPointModel.find(filter)
      .skip(skip)
      .limit(limit)
      .populate('storeId', 'name category');

    return res.status(200).json({
      success: true,
      data: points,
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    console.error('Get delivery points error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

export const getDeliveryPointById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id))
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid ID format.', code: 'VALIDATION_ERROR' },
      });

    const point = await DeliveryPointModel.findById(id).populate('storeId', 'name category');
    if (!point)
      return res.status(404).json({
        success: false,
        error: { message: 'Delivery point not found.', code: 'NOT_FOUND' },
      });

    return res.status(200).json({ success: true, data: point });
  } catch (err: any) {
    console.error('Get delivery point by ID error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

export const updateDeliveryPoint = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { identifier, location, description, storeId } = req.body;

    if (!isValidObjectId(id))
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid ID format.', code: 'VALIDATION_ERROR' },
      });

    if (storeId !== undefined) {
      const storeCheck = await validateStoreExists(storeId);
      if (!storeCheck.ok)
        return res
          .status(400)
          .json({ success: false, error: { message: storeCheck.msg, code: 'VALIDATION_ERROR' } });
    }

    const payload: any = {};
    if (identifier !== undefined) payload.identifier = identifier;
    if (description !== undefined) payload.description = description;
    if (location !== undefined)
      payload.location = { type: 'Point', coordinates: location.coordinates };
    if (storeId !== undefined) payload.storeId = storeId;

    const updated = await DeliveryPointModel.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    }).populate('storeId', 'name category');
    if (!updated)
      return res.status(404).json({
        success: false,
        error: { message: 'Delivery point not found.', code: 'NOT_FOUND' },
      });

    return res.status(200).json({ success: true, data: updated });
  } catch (err: any) {
    console.error('Update delivery point error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

export const deleteDeliveryPoint = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id))
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid ID format.', code: 'VALIDATION_ERROR' },
      });

    const deleted = await DeliveryPointModel.findByIdAndDelete(id);
    if (!deleted)
      return res.status(404).json({
        success: false,
        error: { message: 'Delivery point not found.', code: 'NOT_FOUND' },
      });

    return res.status(200).json({
      success: true,
      data: { message: 'Delivery point deleted successfully.', id: deleted._id },
    });
  } catch (err: any) {
    console.error('Delete delivery point error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * GET /zones/:zoneId/delivery-points - Listar pontos dentro de uma zona
 */
export const getDeliveryPointsByZone = async (req: Request, res: Response) => {
  try {
    const { zoneId } = req.params;
    if (!isValidObjectId(zoneId))
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid zone ID format.', code: 'VALIDATION_ERROR' },
      });

    const zone = await ZoneModel.findById(zoneId);
    if (!zone)
      return res
        .status(404)
        .json({ success: false, error: { message: 'Zone not found.', code: 'NOT_FOUND' } });

    const points = await DeliveryPointModel.find({
      location: { $geoWithin: { $geometry: zone.polygon } },
    }).populate('storeId', 'name category');

    return res.status(200).json({ success: true, data: points });
  } catch (err: any) {
    console.error('Get delivery points by zone error:', err);
    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};
