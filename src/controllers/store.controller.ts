import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { StoreModel } from '../models/store.model';
import { geocodeAddressToCoords, reverseGeocodeCoordsToAddress } from '../services/geocoding.stub';

/**
 * Helper: Valida se address XOR location está presente
 */
const validateStorePayload = (payload: any): { isValid: boolean; error?: string } => {
  const hasAddress = Boolean(payload.address?.trim?.());
  const hasLocation = Boolean(payload.location?.coordinates);

  // Nenhum fornecido
  if (!hasAddress && !hasLocation) {
    return { isValid: false, error: 'Provide address OR location.' };
  }

  // Ambos fornecidos
  if (hasAddress && hasLocation) {
    return { isValid: false, error: 'Provide address OR location, not both.' };
  }

  return { isValid: true };
};

/**
 * POST /stores - Criar loja
 */
export const createStore = async (req: Request, res: Response) => {
  try {
    const { name, category, address, location } = req.body;

    // Validar campos obrigatórios
    if (!name || !category) {
      return res.status(400).json({
        success: false,
        error: { message: 'Name and category are required.', code: 'VALIDATION_ERROR' },
      });
    }

    // Validar address XOR location
    const validation = validateStorePayload({ address, location });
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: { message: validation.error, code: 'VALIDATION_ERROR' },
      });
    }

    const payload: any = { name, category };

    // Caso 1: address → gerar location
    if (address?.trim()) {
      const coords = await geocodeAddressToCoords(address);

      if (!coords || !coords.coordinates) {
        return res.status(400).json({
          success: false,
          error: { message: 'Failed to geocode address.', code: 'GEOCODING_ERROR' },
        });
      }

      payload.address = address;
      payload.location = coords;
    }

    // Caso 2: location → gerar address
    if (location?.coordinates) {
      const [lng, lat] = location.coordinates;

      const resolvedAddress = await reverseGeocodeCoordsToAddress(lng, lat);

      if (!resolvedAddress) {
        return res.status(400).json({
          success: false,
          error: { message: 'Failed to reverse geocode coordinates.', code: 'GEOCODING_ERROR' },
        });
      }

      payload.location = {
        type: 'Point',
        coordinates: [lng, lat],
      };

      payload.address = resolvedAddress;
    }

    const created = await StoreModel.create(payload);

    return res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    console.error('Store creation error:', err);

    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * GET /stores - Listar lojas com paginação
 */
export const getStores = async (req: Request, res: Response) => {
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

    const total = await StoreModel.countDocuments();
    const stores = await StoreModel.find().skip(skip).limit(limit);

    return res.status(200).json({
      success: true,
      data: stores,
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    console.error('Get stores error:', err);

    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * GET /stores/:id - Obter loja por ID
 */
export const getStoreById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validar ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid store ID format.', code: 'VALIDATION_ERROR' },
      });
    }

    const store = await StoreModel.findById(id);

    if (!store) {
      return res.status(404).json({
        success: false,
        error: { message: 'Store not found.', code: 'NOT_FOUND' },
      });
    }

    return res.status(200).json({ success: true, data: store });
  } catch (err: any) {
    console.error('Get store by ID error:', err);

    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * PUT /stores/:id - Atualizar loja
 */
export const updateStore = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, category, address, location } = req.body;

    // Validar ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid store ID format.', code: 'VALIDATION_ERROR' },
      });
    }

    // Se address ou location está sendo atualizado, validar
    if (address !== undefined || location !== undefined) {
      const validation = validateStorePayload({ address, location });
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          error: { message: validation.error, code: 'VALIDATION_ERROR' },
        });
      }
    }

    const payload: any = {};

    // Atualizar campos simples
    if (name !== undefined) payload.name = name;
    if (category !== undefined) payload.category = category;

    // Processar address
    if (address?.trim()) {
      const coords = await geocodeAddressToCoords(address);

      if (!coords || !coords.coordinates) {
        return res.status(400).json({
          success: false,
          error: { message: 'Failed to geocode address.', code: 'GEOCODING_ERROR' },
        });
      }

      payload.address = address;
      payload.location = coords;
    }

    // Processar location
    if (location?.coordinates) {
      const [lng, lat] = location.coordinates;

      const resolvedAddress = await reverseGeocodeCoordsToAddress(lng, lat);

      if (!resolvedAddress) {
        return res.status(400).json({
          success: false,
          error: { message: 'Failed to reverse geocode coordinates.', code: 'GEOCODING_ERROR' },
        });
      }

      payload.location = {
        type: 'Point',
        coordinates: [lng, lat],
      };

      payload.address = resolvedAddress;
    }

    const updated = await StoreModel.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: { message: 'Store not found.', code: 'NOT_FOUND' },
      });
    }

    return res.status(200).json({ success: true, data: updated });
  } catch (err: any) {
    console.error('Update store error:', err);

    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};

/**
 * DELETE /stores/:id - Deletar loja
 */
export const deleteStore = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validar ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid store ID format.', code: 'VALIDATION_ERROR' },
      });
    }

    const deleted = await StoreModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: { message: 'Store not found.', code: 'NOT_FOUND' },
      });
    }

    return res.status(200).json({
      success: true,
      data: { message: 'Store deleted successfully.', id: deleted._id },
    });
  } catch (err: any) {
    console.error('Delete store error:', err);

    return res.status(500).json({
      success: false,
      error: { message: err.message || 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
};
