import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MAP } from '../config.js';

// On utilise des circleMarker (vectoriels) plutôt que les marqueurs PNG par défaut de Leaflet :
// avec un bundler, les chemins des images d'icônes sont cassés et demandent un contournement.
const STYLES = {
  user: { radius: 9, color: '#ffffff', weight: 3, fillColor: '#1d6fe5', fillOpacity: 1 },
  accuracy: { color: '#1d6fe5', weight: 1, fillOpacity: 0.1 },
  poi: { radius: 8, color: '#ffffff', weight: 2, fillColor: '#e5731d', fillOpacity: 0.95 },
  poiSelected: { radius: 12, color: '#222222', weight: 3, fillColor: '#f2c200', fillOpacity: 1 },
};

/**
 * Crée la carte et expose une API minimale (le reste de l'appli ne manipule jamais Leaflet).
 * Cela facilitera l'ajout de la 3D : seule la position/POI circuleront entre modules.
 */
export function createMap(containerId, center) {
  const map = L.map(containerId).setView([center.lat, center.lon], MAP.initialZoom);
  L.tileLayer(MAP.tileUrl, { maxZoom: MAP.maxZoom, attribution: MAP.attribution }).addTo(map);

  const userLayer = L.layerGroup().addTo(map);
  const poiLayer = L.layerGroup().addTo(map);
  const poiMarkers = new Map(); // id → circleMarker
  let userLatLng = [center.lat, center.lon];
  let selectedId = null;
  let onPoiSelected = () => {};

  function showUser(position) {
    userLayer.clearLayers();
    userLatLng = [position.lat, position.lon];
    // Le cercle de précision n'a de sens que pour une vraie position GPS.
    if (position.accuracy) {
      L.circle(userLatLng, { ...STYLES.accuracy, radius: position.accuracy }).addTo(userLayer);
    }
    L.circleMarker(userLatLng, STYLES.user).bindTooltip('Vous êtes ici').addTo(userLayer);
    map.setView(userLatLng, MAP.initialZoom);
  }

  function showPois(pois) {
    poiLayer.clearLayers();
    poiMarkers.clear();
    selectedId = null;
    for (const poi of pois) {
      const marker = L.circleMarker([poi.lat, poi.lon], STYLES.poi)
        .bindTooltip(poi.name)
        .on('click', () => onPoiSelected(poi.id))
        .addTo(poiLayer);
      poiMarkers.set(poi.id, marker);
    }
  }

  function selectPoi(id) {
    poiMarkers.get(selectedId)?.setStyle(STYLES.poi);
    const marker = poiMarkers.get(id);
    if (!marker) return;
    marker.setStyle(STYLES.poiSelected).bringToFront();
    selectedId = id;
  }

  /** Cadre utilisateur + POIs (utile si le jeu local est loin de la vraie position). */
  function fitToContent() {
    const points = [userLatLng, ...[...poiMarkers.values()].map((m) => m.getLatLng())];
    map.fitBounds(L.latLngBounds(points), {
      padding: [MAP.fitPaddingPx, MAP.fitPaddingPx],
      maxZoom: MAP.initialZoom,
    });
  }

  return {
    showUser,
    showPois,
    selectPoi,
    fitToContent,
    onPoiSelect: (callback) => { onPoiSelected = callback; },
  };
}
