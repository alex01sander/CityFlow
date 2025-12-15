// This module selects between the real Google Maps implementation and the test stub
// based on the environment variable `USE_REAL_GEOCODING`.

import * as real from './geocoding.real';
import * as stub from './geocoding.stub';

import { Client } from '@googlemaps/google-maps-services-js';

const useReal = process.env.USE_REAL_GEOCODING === 'true';

export const geocodeAddressToCoords = useReal
  ? real.geocodeAddressToCoords
  : stub.geocodeAddressToCoords;
export const reverseGeocodeCoordsToAddress = useReal
  ? real.reverseGeocodeCoordsToAddress
  : stub.reverseGeocodeCoordsToAddress;

export default { geocodeAddressToCoords, reverseGeocodeCoordsToAddress };
