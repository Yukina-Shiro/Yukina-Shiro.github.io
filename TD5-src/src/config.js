// Toutes les valeurs « réglables » sont ici : aucun nombre magique dans le reste du code.

// Position de repli : Place Masséna, Nice (cohérente avec les POIs locaux de secours).
export const DEFAULT_POSITION = { lat: 43.697, lon: 7.271, label: 'Place Masséna, Nice' };

export const GEOLOCATION_OPTIONS = {
  enableHighAccuracy: true, // GPS si disponible
  timeout: 10_000, // sans limite, un utilisateur qui ignore la popup bloquerait l'appli
  maximumAge: 60_000, // une position vieille de 1 min suffit pour ce TD
};

export const OVERPASS = {
  endpoint: 'https://overpass-api.de/api/interpreter',
  radiusMeters: 1000,
  maxResults: 40,
  clientTimeoutMs: 8_000, // abandon côté navigateur
  serverTimeoutSec: 10, // abandon côté serveur Overpass
  // Tags OSM considérés comme « points d'intérêt touristiques »
  tourismTypes: ['attraction', 'museum', 'viewpoint', 'artwork', 'gallery'],
};

export const MAP = {
  initialZoom: 16,
  maxZoom: 19,
  tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  fitPaddingPx: 40,
};

export const EARTH_RADIUS_M = 6_371_000;
export const METERS_PER_KM = 1000;

// Flags de test via l'URL, pour simuler les pannes sans bidouiller le code :
//   ?geo=off    → comme si la géolocalisation était refusée
//   ?api=fail   → l'API échoue     ?api=slow → timeout     ?api=empty → 0 résultat
const params = new URLSearchParams(window.location.search);
export const DEBUG = {
  geo: params.get('geo'),
  api: params.get('api'),
};
