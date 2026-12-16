import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GeoJSON, MapContainer, Marker, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { FeatureCollection } from 'geojson';
import geo from '../data/egypt-geo.json';
import { DESTINATIONS } from '../data/destinations';
import type { Destination } from '../data/types';
import { useI18n } from '../lib/i18n';
import Photo from './Photo';
import { Arrow } from './DestinationCard';

const icon = (active: boolean) =>
  L.divIcon({ className: `ls-marker${active ? ' active' : ''}`, html: '<span></span>', iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -10] });

const CROWDED = new Set(['el-gouna', 'ain-sokhna', 'ras-sudr', 'nuweiba']);

function FlyTo({ target }: { target: Destination | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target.coords, Math.max(map.getZoom(), 6), { duration: 0.8 });
  }, [target, map]);
  return null;
}

export default function EgyptMap({ height = 560, showList = true }: { height?: number; showList?: boolean }) {
  const { tr, lang, t } = useI18n();
  const [active, setActive] = useState<Destination | null>(null);
  const [tiles, setTiles] = useState<'pending' | 'ok' | 'failed'>('pending');
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const on = () => setNarrow(window.innerWidth < 768);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  const offline = tiles !== 'ok';
  const style = useMemo(
    () => (f?: GeoJSON.Feature) => {
      const egypt = f?.properties?.role === 'egypt';
      return egypt
        ? { color: '#123B50', weight: 1.4, fillColor: '#E8D5B5', fillOpacity: offline ? 0.95 : 0.12 }
        : { color: '#123B50', weight: 0.6, opacity: 0.35, fillColor: '#F1E4CC', fillOpacity: offline ? 0.55 : 0 };
    },
    [offline],
  );

  const sorted = useMemo(() => [...DESTINATIONS].sort((a, b) => b.coords[0] - a.coords[0]), []);

  return (
    <div className={`grid gap-6 ${showList ? 'lg:grid-cols-[1fr_320px]' : ''}`}>
      <div className="relative overflow-hidden rounded-[26px] border border-sea/10" style={{ height }}>
        <MapContainer
          center={[26.9, 30.9]}
          zoom={narrow ? 5 : 6}
          minZoom={4}
          maxZoom={12}
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
          attributionControl
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Natural Earth'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            eventHandlers={{
              tileload: () => setTiles('ok'),
              tileerror: () => setTiles((s) => (s === 'ok' ? s : 'failed')),
            }}
          />
          <GeoJSON key={String(offline)} data={geo as FeatureCollection} style={style} interactive={false} />
          <FlyTo target={active} />
          {DESTINATIONS.map((d) => (
            <Marker key={d.slug} position={d.coords} icon={icon(active?.slug === d.slug)} eventHandlers={{ click: () => setActive(d) }} title={tr(d.name)}>
              {!narrow && !CROWDED.has(d.slug) && (
                <Tooltip direction={d.coords[1] > 33 ? 'right' : 'left'} offset={[d.coords[1] > 33 ? 8 : -8, 0]} permanent className="ls-label">
                  {tr(d.name)}
                </Tooltip>
              )}
              <Popup closeButton={false}>
                <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className={lang === 'ar' ? 'font-ar' : 'font-en'}>
                  <Photo id={d.card} className="h-32 w-full" sizes="240px" />
                  <div className="p-3.5">
                    <p className="text-[17px] font-bold text-sea">{tr(d.name)}</p>
                    <p className="mt-1 text-[13px] leading-snug text-ink-600">{tr(d.tagline)}</p>
                    <Link to={`/destinations/${d.slug}`} className="mt-2.5 inline-flex items-center gap-1 text-[13px] font-bold !text-sunset-600">
                      {t('exploreDest')} <Arrow size={14} />
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        {tiles === 'failed' && (
          <p className="pointer-events-none absolute bottom-3 start-3 z-[400] rounded-full bg-paper/90 px-3 py-1 text-[11.5px] text-ink-600">
            {lang === 'ar' ? 'خريطة مبسطة — طبقة OpenStreetMap غير متاحة حالياً' : 'Simplified map — OpenStreetMap tiles unavailable right now'}
          </p>
        )}
      </div>
      {showList && (
        <ul className="no-scrollbar flex gap-2 overflow-x-auto lg:max-h-[560px] lg:flex-col lg:overflow-y-auto">
          {sorted.map((d) => (
            <li key={d.slug} className="flex-none lg:flex-auto">
              <button
                type="button"
                onClick={() => setActive(d)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-2 text-start transition ${active?.slug === d.slug ? 'border-sea bg-white' : 'border-transparent hover:bg-white'}`}
              >
                <Photo id={d.card} className="h-12 w-14 flex-none rounded-lg" sizes="60px" />
                <span className="min-w-0">
                  <span className="block whitespace-nowrap font-semibold text-sea">{tr(d.name)}</span>
                  <span className="hidden text-[12.5px] text-ink-400 lg:line-clamp-1">{tr(d.tagline)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {active && (
        <div className="rounded-2xl bg-sea p-5 text-paper lg:col-span-2 lg:hidden">
          <p className="text-lg font-bold text-white">{tr(active.name)}</p>
          <p className="mt-1 text-[14px] text-paper/80">{tr(active.tagline)}</p>
          <Link to={`/destinations/${active.slug}`} className="mt-3 inline-flex items-center gap-1 font-semibold text-sand">
            {t('exploreDest')} <Arrow size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
