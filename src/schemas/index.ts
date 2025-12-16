import { z } from 'zod';

// ===== AUTH SCHEMAS =====
export const RegisterSchema = z.object({
  email: z.string().email('Invalid email').toLowerCase().trim(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

// ===== STORE SCHEMAS =====
const GeoJSONPoint = z.object({
  type: z.literal('Point'),
  coordinates: z
    .tuple([z.number(), z.number()])
    .refine(
      ([lng, lat]) => lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90,
      'Invalid coordinates (lng: -180 to 180, lat: -90 to 90)'
    ),
});

export const CreateStoreSchema = z
  .object({
    name: z.string().min(1, 'Name is required').trim(),
    category: z.string().min(1, 'Category is required').trim(),
    address: z.string().trim().optional(),
    location: GeoJSONPoint.optional(),
  })
  .refine(
    (data) => {
      const hasAddress = Boolean(data.address?.trim?.());
      const hasLocation = Boolean(data.location?.coordinates);
      return (hasAddress && !hasLocation) || (!hasAddress && hasLocation);
    },
    {
      message: 'Provide address OR location, exactly one',
      path: ['address'],
    }
  );

export const UpdateStoreSchema = z
  .object({
    name: z.string().min(1, 'Name is required').trim().optional(),
    category: z.string().min(1, 'Category is required').trim().optional(),
    address: z.string().trim().optional(),
    location: GeoJSONPoint.optional(),
  })
  .refine(
    (data) => {
      if ((data.address || data.location) && data.address && data.location) {
        return false;
      }
      return true;
    },
    {
      message: 'Provide address OR location, not both',
      path: ['address'],
    }
  );

export const GetStoresNearSchema = z.object({
  lng: z.coerce.number().refine((n) => n >= -180 && n <= 180, 'Invalid longitude'),
  lat: z.coerce.number().refine((n) => n >= -90 && n <= 90, 'Invalid latitude'),
  radius: z.coerce.number().positive('Radius must be positive').optional().default(10000),
  limit: z.coerce.number().positive('Limit must be positive').optional().default(10),
});

// ===== ZONE SCHEMAS =====
const GeoJSONPolygon = z.object({
  type: z.literal('Polygon'),
  coordinates: z
    .array(
      z.array(
        z
          .tuple([z.number(), z.number()])
          .refine(
            ([lng, lat]) => lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90,
            'Invalid coordinates'
          )
      )
    )
    .refine(
      (rings) => rings.length > 0 && rings[0].length >= 4,
      'Polygon must have at least 4 points (first and last must be equal)'
    ),
});

export const CreateZoneSchema = z.object({
  name: z.string().min(1, 'Name is required').trim(),
  polygon: GeoJSONPolygon,
  ownerStoreId: z.string().min(1, 'Store ID is required'),
});

export const UpdateZoneSchema = z.object({
  name: z.string().min(1, 'Name is required').trim().optional(),
  polygon: GeoJSONPolygon.optional(),
});

export const GetZonesContainsSchema = z.object({
  lng: z.coerce.number().refine((n) => n >= -180 && n <= 180, 'Invalid longitude'),
  lat: z.coerce.number().refine((n) => n >= -90 && n <= 90, 'Invalid latitude'),
  limit: z.coerce.number().positive('Limit must be positive').optional().default(10),
});

export const GetZonesNearSchema = z.object({
  lng: z.coerce.number().refine((n) => n >= -180 && n <= 180, 'Invalid longitude'),
  lat: z.coerce.number().refine((n) => n >= -90 && n <= 90, 'Invalid latitude'),
  radius: z.coerce.number().positive('Radius must be positive').optional().default(10000),
  limit: z.coerce.number().positive('Limit must be positive').optional().default(10),
});

// ===== DELIVERY POINT SCHEMAS =====
export const CreateDeliveryPointSchema = z.object({
  identifier: z.string().min(1, 'Identifier is required').trim(),
  location: GeoJSONPoint,
  description: z.string().trim().optional(),
  storeId: z.string().min(1, 'Store ID is required'),
});

export const UpdateDeliveryPointSchema = z.object({
  identifier: z.string().min(1, 'Identifier is required').trim().optional(),
  location: GeoJSONPoint.optional(),
  description: z.string().trim().optional(),
});

export const GetDeliveryPointsByZoneSchema = z.object({
  zoneId: z.string().min(1, 'Zone ID is required'),
  limit: z.coerce.number().positive('Limit must be positive').optional().default(20),
});

// ===== COMMON QUERY SCHEMAS =====
export const PaginationSchema = z.object({
  page: z.coerce.number().positive('Page must be positive').optional().default(1),
  limit: z.coerce.number().positive('Limit must be positive').optional().default(10),
});

export const IdSchema = z.object({
  id: z.string().min(24, 'Invalid ID'),
});

// Export all types for TypeScript
export type RegisterType = z.infer<typeof RegisterSchema>;
export type LoginType = z.infer<typeof LoginSchema>;
export type CreateStoreType = z.infer<typeof CreateStoreSchema>;
export type UpdateStoreType = z.infer<typeof UpdateStoreSchema>;
export type CreateZoneType = z.infer<typeof CreateZoneSchema>;
export type UpdateZoneType = z.infer<typeof UpdateZoneSchema>;
export type CreateDeliveryPointType = z.infer<typeof CreateDeliveryPointSchema>;
export type UpdateDeliveryPointType = z.infer<typeof UpdateDeliveryPointSchema>;
