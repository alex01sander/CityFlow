import { Request, Response } from 'express';
import { StoreModel } from '../models/store.model';
import { geocodeAddressToCoords, reverseGeocodeCoordsToAddress } from '../services/geocoding.stub';

export const createStore = async (req: Request, res: Response) => {
  try {
    const { name, category, address, location } = req.body;

    if (!name || !category) {
      return res.status(400).json({ message: 'Name and category are required.' });
    }

    const hasAddress = Boolean(address);
    const hasLocation = Boolean(location?.coordinates);

    if (!hasAddress && !hasLocation) {
      return res.status(400).json({
        message: 'Provide address OR location.',
      });
    }

    const payload: any = { name, category };

    // caso 1: address → gerar location
    if (hasAddress) {
      const coords = await geocodeAddressToCoords(address);

      if (!coords || !coords.coordinates) {
        return res.status(400).json({ message: 'Failed to geocode address.' });
      }

      payload.address = address;
      payload.location = coords;
    }

    // caso 2: location → gerar address
    if (hasLocation) {
      const [lng, lat] = location.coordinates;

      const resolvedAddress = await reverseGeocodeCoordsToAddress(lng, lat);

      if (!resolvedAddress) {
        return res.status(400).json({ message: 'Failed to reverse geocode coordinates.' });
      }

      payload.location = {
        type: 'Point',
        coordinates: [lng, lat],
      };

      payload.address = resolvedAddress;
    }

    const created = await StoreModel.create(payload);

    return res.status(201).json(created);
  } catch (err: any) {
    console.error('Store creation error:', err);

    return res.status(500).json({
      message: err.message || 'Internal server error',
    });
  }
};
