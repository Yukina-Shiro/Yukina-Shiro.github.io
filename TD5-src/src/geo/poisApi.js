import { OVERPASS, DEBUG } from '../config.js';

const SIMULATED_TIMEOUT_MS = 1; // timeout volontairement irréaliste pour ?api=slow

// Requête Overpass QL : lieux touristiques nommés + éléments historiques nommés autour du point.
// `nwr` = node/way/relation ; `out center` donne un point unique aux polygones (bâtiments…).
function buildQuery({ lat, lon }) {
  const around = `around:${OVERPASS.radiusMeters},${lat},${lon}`;
  const tourism = OVERPASS.tourismTypes.join('|');
  return `
    [out:json][timeout:${OVERPASS.serverTimeoutSec}];
    (
      nwr(${around})["tourism"~"^(${tourism})$"]["name"];
      nwr(${around})["historic"]["name"];
    );
    out center ${OVERPASS.maxResults};
  `;
}

// On convertit le format brut OSM en un format simple et stable pour toute l'appli.
function normalizeElement(element) {
  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;
  const tags = element.tags ?? {};
  if (lat === undefined || lon === undefined || !tags.name) return null;
  return {
    id: `${element.type}/${element.id}`,
    name: tags.name,
    category: tags.tourism ?? tags.historic ?? 'lieu',
    description: tags.description ?? null,
    lat,
    lon,
  };
}

/**
 * Récupère les POIs autour de `center` via Overpass.
 * Rejette en cas d'erreur HTTP, de réseau ou de timeout : l'appelant décide du repli.
 */
export async function fetchOverpassPois(center) {
  if (DEBUG.api === 'fail') throw new Error('Échec simulé (?api=fail).');
  if (DEBUG.api === 'empty') return [];

  const timeoutMs = DEBUG.api === 'slow' ? SIMULATED_TIMEOUT_MS : OVERPASS.clientTimeoutMs;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(OVERPASS.endpoint, {
      method: 'POST',
      body: new URLSearchParams({ data: buildQuery(center) }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Overpass a répondu HTTP ${response.status}.`);
    const json = await response.json();
    return json.elements.map(normalizeElement).filter(Boolean);
  } catch (error) {
    if (error.name === 'AbortError') throw new Error(`API trop lente (> ${timeoutMs} ms).`);
    throw error;
  } finally {
    clearTimeout(timer); // évite un abort tardif sur une requête déjà terminée
  }
}
