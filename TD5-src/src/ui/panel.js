import { METERS_PER_KM } from '../config.js';

const statusEl = document.getElementById('status');
const detailsEl = document.getElementById('details');
const listEl = document.getElementById('poi-list');

export function formatDistance(meters) {
  return meters >= METERS_PER_KM
    ? `${(meters / METERS_PER_KM).toFixed(1)} km`
    : `${Math.round(meters)} m`;
}

/** level : 'info' | 'warn' | 'ok' (sert uniquement à la couleur via CSS) */
export function setStatus(message, level = 'info') {
  statusEl.textContent = message;
  statusEl.dataset.level = level;
}

// Les noms viennent d'OpenStreetMap (données externes) : on utilise textContent, jamais innerHTML.
export function showDetails(poi) {
  detailsEl.replaceChildren();
  const title = document.createElement('h2');
  title.textContent = poi.name;
  const meta = document.createElement('p');
  meta.textContent = `${poi.category} · à ${formatDistance(poi.distanceM)}`;
  detailsEl.append(title, meta);
  if (poi.description) {
    const description = document.createElement('p');
    description.textContent = poi.description;
    detailsEl.append(description);
  }
}

export function renderPoiList(pois, onClick) {
  listEl.replaceChildren();
  for (const poi of pois) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${poi.name} (${formatDistance(poi.distanceM)})`;
    button.addEventListener('click', () => onClick(poi.id));
    item.append(button);
    listEl.append(item);
  }
}
