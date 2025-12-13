import { Schema, model, Document, Types } from 'mongoose';

export interface IZone extends Document {
  name: string;
  polygon: {
    type: 'Polygon';
    coordinates: number[][][];
  };
  ownerStoreId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ZoneSchema = new Schema<IZone>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    polygon: {
      type: {
        type: String,
        enum: ['Polygon'],
        required: true,
      },
      coordinates: {
        type: [[[Number]]],
        required: true,
        validate: {
          validator: function (coords: number[][][]) {
            // Validar estrutura básica
            if (!Array.isArray(coords) || coords.length === 0) {
              return false;
            }

            // Validar cada ring (exterior + possíveis furos)
            for (const ring of coords) {
              // Ring precisa ter mínimo 4 pontos (3 únicos + 1 fechamento)
              if (!Array.isArray(ring) || ring.length < 4) {
                return false;
              }

              // Validar que primeiro e último ponto são iguais (fechado)
              const first = ring[0];
              const last = ring[ring.length - 1];
              if (
                !Array.isArray(first) ||
                !Array.isArray(last) ||
                first[0] !== last[0] ||
                first[1] !== last[1]
              ) {
                return false;
              }

              // Validar coordenadas
              for (const point of ring) {
                if (!Array.isArray(point) || point.length !== 2) {
                  return false;
                }

                const [lng, lat] = point;
                const validLng = typeof lng === 'number' && lng >= -180 && lng <= 180;
                const validLat = typeof lat === 'number' && lat >= -90 && lat <= 90;

                if (!validLng || !validLat) {
                  return false;
                }
              }
            }

            return true;
          },
          message:
            'Invalid GeoJSON Polygon. Must have at least 4 points per ring (3 unique + closure), coordinates must be [lng, lat] with lng in [-180, 180] and lat in [-90, 90].',
        },
      },
    },

    ownerStoreId: {
      type: Schema.Types.ObjectId,
      ref: 'Store',
      required: true,
    },
  },
  { timestamps: true }
);

// Índice geoespacial para queries de cobertura
ZoneSchema.index({ polygon: '2dsphere' });

export const ZoneModel = model<IZone>('Zone', ZoneSchema);
