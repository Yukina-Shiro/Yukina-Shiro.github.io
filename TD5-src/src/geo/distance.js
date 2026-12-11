import { EARTH_RADIUS_M } from '../config.js';

const toRadians = (degrees) => (degrees * Math.PI) / 180;

/** Distance à vol d'oiseau (formule de Haversine) entre deux points {lat, lon}, en mètres. */
export function distanceMeters(a, b) {
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}
