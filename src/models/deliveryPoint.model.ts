import { Schema, model, Document, Types } from 'mongoose';

export interface IDeliveryPoint extends Document {
  identifier: string;
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  description?: string;
  storeId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DeliveryPointSchema = new Schema<IDeliveryPoint>(
  {
    identifier: { type: String, required: true, trim: true },

    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: function (coords: number[]) {
            if (!Array.isArray(coords) || coords.length !== 2) return false;

            const [lng, lat] = coords;
            const validLng = typeof lng === 'number' && lng >= -180 && lng <= 180;
            const validLat = typeof lat === 'number' && lat >= -90 && lat <= 90;

            return validLng && validLat;
          },
          message: 'Coordinates must be [lng, lat] with lng in [-180,180] and lat in [-90,90].',
        },
      },
    },

    description: { type: String, trim: true },

    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true },
  },
  { timestamps: true }
);

DeliveryPointSchema.index({ location: '2dsphere' });

export const DeliveryPointModel = model<IDeliveryPoint>('DeliveryPoint', DeliveryPointSchema);
