// ================= DRIVER PAY CONFIG =================
// Change only this file to change how much a driver earns per delivery.
// The first slab whose `upToKm` covers the distance is used, so keep them
// in order: 5 km means "0 to 5 km", 10 km means "above 5 to 10 km", etc.

export const DRIVER_PAY_SLABS = [
  { upToKm: 5, amount: 30 },
  { upToKm: 10, amount: 50 },
  { upToKm: 15, amount: 70 },
  { upToKm: Infinity, amount: 100 }, // above 15 km
];

// Roads are longer than a straight line on the map, so the straight distance
// between store and customer is multiplied by this.
export const ROAD_DISTANCE_FACTOR = 1.3;
