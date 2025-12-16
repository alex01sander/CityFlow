import { z } from 'zod';

// ===== AUTH SCHEMAS =====

export const RegisterSchema = z.object({
  email: z.string().email('Email inválido').toLowerCase().trim(),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

export const LoginSchema = z.object({
  email: z.string().email('Email inválido').toLowerCase().trim(),
  password: z.string().min(1, 'Senha é obrigatória'),
});

// ===== STORE SCHEMAS =====

const GeoJSONPoint = z.object({
  type: z.literal('Point'),
  coordinates: z
    .tuple([z.number(), z.number()])
    .refine(
      ([lng, lat]) => lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90,
      'Coordenadas inválidas (lng: -180 to 180, lat: -90 to 90)'
    ),
});

export const CreateStoreSchema = z
  .object({
    name: z.string().min(1, 'Nome é obrigatório').trim(),
    category: z.string().min(1, 'Categoria é obrigatória').trim(),
    address: z.string().trim().optional(),
    location: GeoJSONPoint.optional(),
  })
  .refine(
    (data) => {
      const hasAddress = Boolean(data.address?.trim?.());
      const hasLocation = Boolean(data.location?.coordinates);
      // Either address OR location, not both and not neither
      return (hasAddress && !hasLocation) || (!hasAddress && hasLocation);
    },
    {
      message: 'Forneça endereço OU localização, exatamente uma',
      path: ['address'],
    }
  );

export const UpdateStoreSchema = z
  .object({
    name: z.string().min(1, 'Nome é obrigatório').trim().optional(),
    category: z.string().min(1, 'Categoria é obrigatória').trim().optional(),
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
      message: 'Forneça endereço OU localização, não ambas',
      path: ['address'],
    }
  );

export const GetStoresNearSchema = z.object({
  lng: z.coerce.number().refine((n) => n >= -180 && n <= 180, 'Longitude inválida'),
  lat: z.coerce.number().refine((n) => n >= -90 && n <= 90, 'Latitude inválida'),
  radius: z.coerce.number().positive('Raio deve ser positivo').optional().default(10000),
  limit: z.coerce.number().positive('Limit deve ser positivo').optional().default(10),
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
            'Coordenadas inválidas'
          )
      )
    )
    .refine(
      (rings) => rings.length > 0 && rings[0].length >= 4,
      'Polígono deve ter pelo menos 4 pontos (primeiro e último iguais)'
    ),
});

export const CreateZoneSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').trim(),
  polygon: GeoJSONPolygon,
  ownerStoreId: z.string().min(1, 'Store ID é obrigatório'),
});

export const UpdateZoneSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').trim().optional(),
  polygon: GeoJSONPolygon.optional(),
});

export const GetZonesContainsSchema = z.object({
  lng: z.coerce.number().refine((n) => n >= -180 && n <= 180, 'Longitude inválida'),
  lat: z.coerce.number().refine((n) => n >= -90 && n <= 90, 'Latitude inválida'),
  limit: z.coerce.number().positive('Limit deve ser positivo').optional().default(10),
});

export const GetZonesNearSchema = z.object({
  lng: z.coerce.number().refine((n) => n >= -180 && n <= 180, 'Longitude inválida'),
  lat: z.coerce.number().refine((n) => n >= -90 && n <= 90, 'Latitude inválida'),
  radius: z.coerce.number().positive('Raio deve ser positivo').optional().default(10000),
  limit: z.coerce.number().positive('Limit deve ser positivo').optional().default(10),
});

// ===== DELIVERY POINT SCHEMAS =====

export const CreateDeliveryPointSchema = z.object({
  identifier: z.string().min(1, 'Identificador é obrigatório').trim(),
  location: GeoJSONPoint,
  description: z.string().trim().optional(),
  storeId: z.string().min(1, 'Store ID é obrigatório'),
});

export const UpdateDeliveryPointSchema = z.object({
  identifier: z.string().min(1, 'Identificador é obrigatório').trim().optional(),
  location: GeoJSONPoint.optional(),
  description: z.string().trim().optional(),
});

export const GetDeliveryPointsByZoneSchema = z.object({
  zoneId: z.string().min(1, 'Zone ID é obrigatório'),
  limit: z.coerce.number().positive('Limit deve ser positivo').optional().default(20),
});

// ===== COMMON QUERY SCHEMAS =====

export const PaginationSchema = z.object({
  page: z.coerce.number().positive('Página deve ser positiva').optional().default(1),
  limit: z.coerce.number().positive('Limit deve ser positivo').optional().default(10),
});

export const IdSchema = z.object({
  id: z.string().min(24, 'ID inválido'),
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
