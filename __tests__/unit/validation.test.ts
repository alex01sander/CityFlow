import { validate } from '../../src/middleware/validate.middleware';
import {
  RegisterSchema,
  LoginSchema,
  CreateStoreSchema,
  UpdateStoreSchema,
  GetStoresNearSchema,
  CreateZoneSchema,
  UpdateZoneSchema,
  GetZonesContainsSchema,
  CreateDeliveryPointSchema,
} from '../../src/schemas';

describe('Unit: Zod Validation Schemas', () => {
  describe('RegisterSchema', () => {
    it('should validate valid registration data', async () => {
      const data = { email: 'test@example.com', password: 'password123' };
      const result = await RegisterSchema.parseAsync(data);
      expect(result.email).toBe('test@example.com');
      expect(result.password).toBe('password123');
    });

    it('should fail with invalid email', async () => {
      const data = { email: 'invalid-email', password: 'password123' };
      await expect(RegisterSchema.parseAsync(data)).rejects.toThrow();
    });

    it('should fail with short password', async () => {
      const data = { email: 'test@example.com', password: '123' };
      await expect(RegisterSchema.parseAsync(data)).rejects.toThrow();
    });

    it('should lowercase email', async () => {
      const data = { email: 'TEST@EXAMPLE.COM', password: 'password123' };
      const result = await RegisterSchema.parseAsync(data);
      expect(result.email).toBe('test@example.com');
    });
  });

  describe('LoginSchema', () => {
    it('should validate valid login data', async () => {
      const data = { email: 'test@example.com', password: 'anypassword' };
      const result = await LoginSchema.parseAsync(data);
      expect(result.email).toBe('test@example.com');
    });

    it('should fail with invalid email', async () => {
      const data = { email: 'not-an-email', password: 'password' };
      await expect(LoginSchema.parseAsync(data)).rejects.toThrow();
    });
  });

  describe('CreateStoreSchema', () => {
    it('should validate store with address', async () => {
      const data = { name: 'Store 1', category: 'Grocery', address: 'Rua A, 100' };
      const result = await CreateStoreSchema.parseAsync(data);
      expect(result.name).toBe('Store 1');
      expect(result.address).toBe('Rua A, 100');
    });

    it('should validate store with coordinates', async () => {
      const data = {
        name: 'Store 2',
        category: 'Retail',
        location: { type: 'Point', coordinates: [-49.5, -26.5] },
      };
      const result = await CreateStoreSchema.parseAsync(data);
      expect(result.location?.coordinates).toEqual([-49.5, -26.5]);
    });

    it('should fail with both address and location', async () => {
      const data = {
        name: 'Store 3',
        category: 'Retail',
        address: 'Rua B',
        location: { type: 'Point', coordinates: [-49.5, -26.5] },
      };
      await expect(CreateStoreSchema.parseAsync(data)).rejects.toThrow();
    });

    it('should fail with neither address nor location', async () => {
      const data = { name: 'Store 4', category: 'Retail' };
      await expect(CreateStoreSchema.parseAsync(data)).rejects.toThrow();
    });

    it('should fail with invalid coordinates', async () => {
      const data = {
        name: 'Store 5',
        category: 'Retail',
        location: { type: 'Point', coordinates: [-200, -26.5] },
      };
      await expect(CreateStoreSchema.parseAsync(data)).rejects.toThrow();
    });
  });

  describe('GetStoresNearSchema', () => {
    it('should parse numeric query parameters', async () => {
      const data = { lng: '-49.5', lat: '-26.5', radius: '5000', limit: '20' };
      const result = await GetStoresNearSchema.parseAsync(data);
      expect(result.lng).toBe(-49.5);
      expect(result.lat).toBe(-26.5);
      expect(result.radius).toBe(5000);
      expect(result.limit).toBe(20);
    });

    it('should use default radius and limit', async () => {
      const data = { lng: '-49.5', lat: '-26.5' };
      const result = await GetStoresNearSchema.parseAsync(data);
      expect(result.radius).toBe(10000);
      expect(result.limit).toBe(10);
    });

    it('should fail with invalid latitude', async () => {
      const data = { lng: '-49.5', lat: '-100' };
      await expect(GetStoresNearSchema.parseAsync(data)).rejects.toThrow();
    });
  });

  describe('CreateZoneSchema', () => {
    it('should validate valid zone with polygon', async () => {
      const data = {
        name: 'Zone 1',
        polygon: {
          type: 'Polygon',
          coordinates: [
            [
              [-49.5, -26.5],
              [-49.4, -26.5],
              [-49.4, -26.4],
              [-49.5, -26.5],
            ],
          ],
        },
        ownerStoreId: '123456789012345678901234',
      };
      const result = await CreateZoneSchema.parseAsync(data);
      expect(result.name).toBe('Zone 1');
    });

    it('should fail with insufficient polygon points', async () => {
      const data = {
        name: 'Zone 2',
        polygon: {
          type: 'Polygon',
          coordinates: [
            [
              [-49.5, -26.5],
              [-49.4, -26.5],
              [-49.5, -26.5],
            ],
          ],
        },
        ownerStoreId: '123456789012345678901234',
      };
      await expect(CreateZoneSchema.parseAsync(data)).rejects.toThrow();
    });
  });

  describe('CreateDeliveryPointSchema', () => {
    it('should validate valid delivery point', async () => {
      const data = {
        identifier: 'DP-001',
        location: { type: 'Point', coordinates: [-49.5, -26.5] },
        description: 'Main warehouse',
        storeId: '123456789012345678901234',
      };
      const result = await CreateDeliveryPointSchema.parseAsync(data);
      expect(result.identifier).toBe('DP-001');
    });

    it('should fail with missing identifier', async () => {
      const data = {
        location: { type: 'Point', coordinates: [-49.5, -26.5] },
        storeId: '123456789012345678901234',
      };
      await expect(CreateDeliveryPointSchema.parseAsync(data)).rejects.toThrow();
    });
  });
});
