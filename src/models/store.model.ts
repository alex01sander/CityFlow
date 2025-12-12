import { Schema, model, Document } from 'mongoose';

export interface IStore extends Document {
  name: string;
  category: string;
  address?: string;
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
  createdAt: Date;
  updatedAt: Date;
}

const StoreSchema = new Schema<IStore>(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },

    address: {
      type: String,
      trim: true,
    },

    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        validate: {
          validator: function (coords: number[]) {
            if (!coords || coords.length !== 2) return false;

            const [lng, lat] = coords;
            const validLng = lng >= -180 && lng <= 180;
            const validLat = lat >= -90 && lat <= 90;

            return validLng && validLat;
          },
          message:
            'Coordinates must be valid GeoJSON [lng, lat] with lng between -180 and 180 and lat between -90 and 90.',
        },
      },
    },
  },
  { timestamps: true }
);

// índice geoespacial
StoreSchema.index({ location: '2dsphere' });

// Validação:
StoreSchema.pre<IStore>('validate', function () {
  const hasAddress = !!this.address?.trim();
  const hasLocation =
    Array.isArray(this.location?.coordinates) && this.location.coordinates.length === 2;

  // Se nenhum for fornecido → erro
  if (!hasAddress && !hasLocation) {
    throw new Error('Provide address OR location.');
  }

  // Ambos permitidos!
});

export const StoreModel = model<IStore>('Store', StoreSchema);
