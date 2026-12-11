import './style.css';
import { DEFAULT_POSITION } from './config.js';
import { getUserPosition } from './geo/location.js';
import { loadPois } from './geo/poiService.js';
import { createMap } from './map/leafletMap.js';
import { setStatus, showDetails, renderPoiList } from './ui/panel.js';

async function main() {
  // La carte s'affiche immédiatement sur la position par défaut :
  // l'utilisateur voit quelque chose pendant que la popup de géolocalisation attend sa réponse.
  const map = createMap('map', DEFAULT_POSITION);
  setStatus('Recherche de votre position…');

  const position = await getUserPosition();
  map.showUser(position);
  setStatus(
    position.source === 'gps'
      ? `Position détectée (±${Math.round(position.accuracy)} m).`
      : `${position.reason} Position par défaut : ${DEFAULT_POSITION.label}.`,
    position.source === 'gps' ? 'ok' : 'warn',
  );

  setStatus('Chargement des points d\'intérêt…');
  const { pois, source, reason } = await loadPois(position);

  // État partagé minimal : les POIs triés par distance, retrouvés par id.
  const poisById = new Map(pois.map((poi) => [poi.id, poi]));
  function selectPoi(id) {
    map.selectPoi(id);
    showDetails(poisById.get(id));
  }

  map.showPois(pois);
  map.onPoiSelect(selectPoi);
  renderPoiList(pois, selectPoi);
  map.fitToContent();

  setStatus(
    source === 'api'
      ? `${pois.length} POIs chargés depuis OpenStreetMap (Overpass).`
      : `${reason} Utilisation des POIs locaux de secours (${pois.length}).`,
    source === 'api' ? 'ok' : 'warn',
  );
}

main();
