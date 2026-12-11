import { fetchOverpassPois } from './poisApi.js';
import { distanceMeters } from './distance.js';
// Import statique : le JSON est embarqué dans le build, le fallback marche même hors-ligne.
import localPois from '../data/fallbackPois.json';

function withDistances(pois, origin) {
  return pois
    .map((poi) => ({ ...poi, distanceM: distanceMeters(origin, poi) }))
    .sort((a, b) => a.distanceM - b.distanceM);
}

/**
 * Charge les POIs autour de `position` : API d'abord, jeu local sinon.
 * @returns {Promise<{pois:Array, source:'api'|'local', reason:string|null}>}
 */
export async function loadPois(position) {
  let reason;
  try {
    const apiPois = await fetchOverpassPois(position);
    if (apiPois.length > 0) {
      return { pois: withDistances(apiPois, position), source: 'api', reason: null };
    }
    reason = "L'API n'a renvoyé aucun POI.";
  } catch (error) {
    reason = error.message;
  }
  return { pois: withDistances(localPois, position), source: 'local', reason };
}
