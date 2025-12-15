import {
  geocodeAddressToCoords,
  reverseGeocodeCoordsToAddress,
} from '../../src/services/geocoding.stub';

describe('Unit: Geocoding Stub Service', () => {
  describe('geocodeAddressToCoords()', () => {
    it('should return a valid GeoJSON Point object', async () => {
      const result = await geocodeAddressToCoords('Any Address');

      expect(result).toHaveProperty('type', 'Point');
      expect(result).toHaveProperty('coordinates');
      expect(Array.isArray(result.coordinates)).toBe(true);
      expect(result.coordinates).toHaveLength(2);
    });

    it('should always return the same fixed coordinates', async () => {
      const address1 = await geocodeAddressToCoords('Rua A, 123');
      const address2 = await geocodeAddressToCoords('Rua B, 456');
      const address3 = await geocodeAddressToCoords('Rua C, 789');

      expect(address1.coordinates).toEqual(address2.coordinates);
      expect(address2.coordinates).toEqual(address3.coordinates);
      expect(address1.coordinates).toEqual([-49.0, -26.0]);
    });

    it('should work with different address formats', async () => {
      const addresses = [
        'Rua Principal, 100',
        '123 Main Street, City, Country',
        'Av. Paulista, 1000, São Paulo, SP',
        'Random Address Text',
      ];

      for (const address of addresses) {
        const result = await geocodeAddressToCoords(address);
        expect(result.type).toBe('Point');
        expect(result.coordinates).toEqual([-49.0, -26.0]);
      }
    });

    it('should work with empty address', async () => {
      const result = await geocodeAddressToCoords('');

      expect(result.type).toBe('Point');
      expect(result.coordinates).toEqual([-49.0, -26.0]);
    });

    it('should return coordinates as [lng, lat] tuple', async () => {
      const result = await geocodeAddressToCoords('Test Address');

      expect(typeof result.coordinates[0]).toBe('number');
      expect(typeof result.coordinates[1]).toBe('number');
    });

    it('should be deterministic (same input = same output)', async () => {
      const address = 'Fixed Address for Testing';
      const result1 = await geocodeAddressToCoords(address);
      const result2 = await geocodeAddressToCoords(address);

      expect(result1).toEqual(result2);
    });
  });

  describe('reverseGeocodeCoordsToAddress()', () => {
    it('should return a string address', async () => {
      const result = await reverseGeocodeCoordsToAddress(-49.5, -26.5);

      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should include coordinates in the returned address', async () => {
      const lng = -49.5;
      const lat = -26.5;
      const result = await reverseGeocodeCoordsToAddress(lng, lat);

      expect(result).toContain(lat.toFixed(4));
      expect(result).toContain(lng.toFixed(4));
    });

    it('should format coordinates to 4 decimal places', async () => {
      const result = await reverseGeocodeCoordsToAddress(-49.123456, -26.987654);

      expect(result).toContain('-26.9877'); // lat rounded to 4 decimals
      expect(result).toContain('-49.1235'); // lng rounded to 4 decimals
    });

    it('should work with positive coordinates', async () => {
      const result = await reverseGeocodeCoordsToAddress(40.7128, 74.006);

      expect(result).toContain('74.0060');
      expect(result).toContain('40.7128');
    });

    it('should work with negative coordinates', async () => {
      const result = await reverseGeocodeCoordsToAddress(-122.4194, -37.8136);

      expect(result).toContain('-37.8136');
      expect(result).toContain('-122.4194');
    });

    it('should work with zero coordinates', async () => {
      const result = await reverseGeocodeCoordsToAddress(0, 0);

      expect(result).toContain('0.0000');
    });

    it('should return formatted address with "Stub address at" prefix', async () => {
      const result = await reverseGeocodeCoordsToAddress(-50, -25);

      expect(result).toMatch(/Stub address at/);
    });

    it('should be deterministic (same coords = same output)', async () => {
      const lng = -49.5;
      const lat = -26.5;
      const result1 = await reverseGeocodeCoordsToAddress(lng, lat);
      const result2 = await reverseGeocodeCoordsToAddress(lng, lat);

      expect(result1).toBe(result2);
    });
  });
});
