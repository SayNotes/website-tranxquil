// Salin Leaflet (peta) dari node_modules ke assets/vendor supaya situs tidak bergantung pada CDN.
import { cpSync, mkdirSync } from 'node:fs';

const from = 'node_modules/leaflet/dist';
const to = 'assets/vendor/leaflet';
mkdirSync(to, { recursive: true });
for (const f of ['leaflet.js', 'leaflet.css']) {
  cpSync(`${from}/${f}`, `${to}/${f}`, { recursive: true });
}
console.log('Leaflet disalin ke', to);
