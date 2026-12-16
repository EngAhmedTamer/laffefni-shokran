// Extracts Egypt and its neighbours from Natural Earth (world-atlas, 1:50m) into a small GeoJSON.
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url)));
const keep = { '818': 'egypt', '434': 'n', '729': 'n', '376': 'n', '275': 'n', '400': 'n', '682': 'n', '196': 'n', '760': 'n', '422': 'n', '148': 'n', '231': 'n', '232': 'n', '887': 'n' };
const fc = feature(topo, topo.objects.countries);
const round = (c) => (typeof c[0] === 'number' ? [Math.round(c[0] * 1000) / 1000, Math.round(c[1] * 1000) / 1000] : c.map(round));
const out = {
  type: 'FeatureCollection',
  features: fc.features
    .filter((f) => keep[f.id])
    .map((f) => ({ type: 'Feature', properties: { role: keep[f.id], name: f.properties.name }, geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) } })),
};
writeFileSync(new URL('../src/data/egypt-geo.json', import.meta.url), JSON.stringify(out));
console.log(out.features.map((f) => f.properties.name).join(', '));
