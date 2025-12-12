// Very simple deterministic stub for tests/dev
export const geocodeAddressToCoords = async (address: string) => {
  // stub: hash address to coords — here, return a fixed nearby point for demo
  return { type: 'Point', coordinates: [-49.0, -26.0] as [number, number] };
};

export const reverseGeocodeCoordsToAddress = async (lng: number, lat: number) => {
  return `Stub address at ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
};
