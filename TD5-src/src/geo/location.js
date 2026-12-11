import { DEFAULT_POSITION, GEOLOCATION_OPTIONS, DEBUG } from '../config.js';

// Codes d'erreur standard de GeolocationPositionError
const ERROR_MESSAGES = {
  1: 'Permission de géolocalisation refusée.',
  2: 'Position indisponible (GPS ou réseau).',
  3: 'Délai dépassé pour obtenir la position.',
};

function defaultPosition(reason) {
  return {
    lat: DEFAULT_POSITION.lat,
    lon: DEFAULT_POSITION.lon,
    accuracy: null,
    source: 'default',
    reason,
  };
}

// getCurrentPosition utilise des callbacks : on l'enveloppe dans une Promise pour pouvoir utiliser await.
function requestBrowserPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, GEOLOCATION_OPTIONS);
  });
}

/**
 * Retourne TOUJOURS une position utilisable : la promesse ne rejette jamais.
 * Ainsi le reste de l'appli n'a pas à gérer les erreurs : elle lit `source` et `reason`.
 * @returns {Promise<{lat:number, lon:number, accuracy:number|null, source:'gps'|'default', reason:string|null}>}
 */
export async function getUserPosition() {
  if (DEBUG.geo === 'off') {
    return defaultPosition('Géolocalisation désactivée (mode test ?geo=off).');
  }
  if (!('geolocation' in navigator)) {
    return defaultPosition("Géolocalisation non supportée par ce navigateur.");
  }
  try {
    const { coords } = await requestBrowserPosition();
    return {
      lat: coords.latitude,
      lon: coords.longitude,
      accuracy: coords.accuracy,
      source: 'gps',
      reason: null,
    };
  } catch (error) {
    return defaultPosition(ERROR_MESSAGES[error.code] ?? 'Erreur de géolocalisation inconnue.');
  }
}
