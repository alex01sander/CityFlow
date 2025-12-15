import { Client } from '@googlemaps/google-maps-services-js';

const client = new Client({});
const KEY = process.env.GOOGLE_MAPS_API_KEY || '';

// Simple in-memory cache to reduce requests during runtime
const geocodeCache = new Map<string, { type: 'Point'; coordinates: [number, number] }>();
const reverseCache = new Map<string, string>();

export async function geocodeAddressToCoords(address: string) {
  if (!address) return null;

  if (geocodeCache.has(address)) return geocodeCache.get(address)!;

  const res = await client.geocode({ params: { address, key: KEY }, timeout: 5000 });

  const first = res.data.results?.[0];
  if (!first?.geometry?.location) return null;

  const { lng, lat } = first.geometry.location;
  const result = { type: 'Point' as const, coordinates: [lng, lat] as [number, number] };

  geocodeCache.set(address, result);
  return result;
}

export async function reverseGeocodeCoordsToAddress(lng: number, lat: number) {
  const key = `${lng},${lat}`;
  if (reverseCache.has(key)) return reverseCache.get(key)!;

  const res = await client.reverseGeocode({
    params: { latlng: `${lat},${lng}`, key: KEY },
    timeout: 5000,
  });
  const first = res.data.results?.[0];
  const address = first?.formatted_address || `Unknown location ${lat}, ${lng}`;

  reverseCache.set(key, address);
  return address;
}

export default { geocodeAddressToCoords, reverseGeocodeCoordsToAddress };
