import { toPoint } from '../../src/utils/geo';

describe('Unit: Geo Utils - toPoint', () => {
  describe('toPoint()', () => {
    it('should create a valid GeoJSON Point object', () => {
      const result = toPoint(-49.5, -26.5);

      expect(result).toHaveProperty('type', 'Point');
      expect(result).toHaveProperty('coordinates');
      expect(Array.isArray(result.coordinates)).toBe(true);
      expect(result.coordinates).toHaveLength(2);
    });

    it('should set coordinates as [lng, lat]', () => {
      const lng = -49.123;
      const lat = -26.456;
      const result = toPoint(lng, lat);

      expect(result.coordinates[0]).toBe(lng);
      expect(result.coordinates[1]).toBe(lat);
    });

    it('should work with positive coordinates', () => {
      const result = toPoint(40.7128, 74.006);

      expect(result.type).toBe('Point');
      expect(result.coordinates).toEqual([40.7128, 74.006]);
    });

    it('should work with negative coordinates', () => {
      const result = toPoint(-122.4194, -37.8136);

      expect(result.type).toBe('Point');
      expect(result.coordinates).toEqual([-122.4194, -37.8136]);
    });

    it('should work with zero coordinates', () => {
      const result = toPoint(0, 0);

      expect(result.type).toBe('Point');
      expect(result.coordinates).toEqual([0, 0]);
    });

    it('should preserve decimal precision', () => {
      const lng = -49.123456789;
      const lat = -26.987654321;
      const result = toPoint(lng, lat);

      expect(result.coordinates[0]).toBe(lng);
      expect(result.coordinates[1]).toBe(lat);
    });

    it('should return a Point type constant', () => {
      const result = toPoint(10, 20);

      // Verify type is readonly Point
      expect(result.type).toBe('Point');
      expect(typeof result.type).toBe('string');
    });
  });
});
