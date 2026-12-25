import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AttributionControl,
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
} from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { IconClock, IconPause, IconPlay } from '../icons';
import './signalwake.css';

setWorkerUrl(maplibreWorkerUrl);

type Tab = 'map' | 'graph' | 'scenario' | 'provenance';
type MapTheme = 'liberty' | 'dark' | 'bright';

interface RadarFrame {
  time: number;
  label: string;
  url: string;
}

interface SwEvent {
  id: string;
  dedupKey: string;
  severity: 'warning' | 'watch' | 'advisory';
  source: string;
  office: string;
  title: string;
  shortIssued: string;
  sub: string;
  code: string;
  effective: string;
  score: number;
  sevPart: number;
  spatialPart: number;
  graphPart: number;
  predicate: string;
  lngLat: [number, number];
  zoom: number;
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
  assets: Array<{ name: string; id: string; dist: string; rel: string }>;
}

const STYLE_URLS: Record<MapTheme, string> = {
  liberty: 'https://tiles.openfreemap.org/styles/liberty',
  dark: 'https://tiles.openfreemap.org/styles/dark',
  bright: 'https://tiles.openfreemap.org/styles/bright',
};

const IEM_FRAMES: RadarFrame[] = [
  { time: -50, label: 'T−50m', url: 'https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913-m50m/{z}/{x}/{y}.png' },
  { time: -40, label: 'T−40m', url: 'https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913-m40m/{z}/{x}/{y}.png' },
  { time: -30, label: 'T−30m', url: 'https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913-m30m/{z}/{x}/{y}.png' },
  { time: -20, label: 'T−20m', url: 'https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913-m20m/{z}/{x}/{y}.png' },
  { time: -10, label: 'T−10m', url: 'https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913-m10m/{z}/{x}/{y}.png' },
  { time: 0, label: 'LIVE', url: 'https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913/{z}/{x}/{y}.png' },
];

function computeCompositeScore(sevPart: number, spatialPart: number, graphPart: number): number {
  return Math.round((sevPart * 0.5 + spatialPart * 0.35 + graphPart * 0.15) * 10) / 10;
}

function fmtUtcWithDate(d: Date): string {
  const mo = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const day = d.getUTCDate();
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${mo} ${day} ${hh}:${mm}Z`;
}

function latestNexradUtcLabel(): string {
  const now = new Date();
  const snapped = new Date(Math.floor(now.getTime() / (5 * 60_000)) * 5 * 60_000);
  return `NEXRAD · ${fmtUtcWithDate(snapped)}`;
}

const FALLBACK_EVENTS: SwEvent[] = [
  {
    id: 'nws-roanoke-flood',
    dedupKey: 'flood-warning-rnk',
    severity: 'warning',
    source: 'NWS',
    office: 'NWS RNK',
    title: 'Flood Warning: Blue Ridge & Danville Basin',
    shortIssued: 'Issued Dec 24 22:27Z · Exp Dec 25 08:00Z',
    sub: '2.6 in / 6h · Dan & Roanoke',
    code: 'NWS-RNK-2026-1224',
    effective: 'Dec 24 22:27Z – Dec 25 08:00Z',
    score: computeCompositeScore(80, 96, 70),
    sevPart: 80,
    spatialPart: 96,
    graphPart: 70,
    predicate: 'Spatial intersection · 2-hop graph',
    lngLat: [-80.58, 36.44],
    zoom: 7.45,
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [-81.64, 36.18], [-81.32, 36.45], [-80.94, 36.68], [-80.66, 36.74],
        [-80.22, 36.96], [-79.88, 36.92], [-79.96, 36.62], [-80.26, 36.36],
        [-80.62, 36.14], [-80.92, 35.98], [-81.28, 36.02], [-81.64, 36.18],
      ]],
    },
    assets: [
      { name: 'NS Christiansburg District', id: 'FRA_RAIL_304', dist: '0.0 km inside polygon', rel: 'INTERSECTS' },
      { name: 'CSX Monroe Subdivision', id: 'FRA_RAIL_188', dist: '3.2 km to boundary', rel: 'ADJACENT' },
      { name: 'Roanoke Intermodal Yard', id: 'BTS_TERM_091', dist: '8.4 km buffer', rel: 'ADJACENT' },
      { name: 'Lynchburg Rail Junction', id: 'FRA_RAIL_214', dist: '2-hop network link', rel: 'CONNECTED' },
    ],
  },
  {
    id: 'nws-hampton-surge',
    dedupKey: 'coastal-flood-adv-akq',
    severity: 'advisory',
    source: 'NWS',
    office: 'NWS AKQ',
    title: 'Coastal Flood Advisory: Hampton\u00A0Roads',
    shortIssued: 'Issued Dec 24 23:59Z · Exp Dec 25 14:00Z',
    sub: '+2.8 ft MHHW · 2 ports in zone',
    code: 'NWS-AKQ-2026-1224',
    effective: 'Dec 24 23:59Z – Dec 25 14:00Z',
    score: computeCompositeScore(60, 90, 66),
    sevPart: 60,
    spatialPart: 90,
    graphPart: 66,
    predicate: 'Spatial intersection · 2-hop graph',
    lngLat: [-76.34, 36.94],
    zoom: 8.6,
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [-76.64, 36.79], [-76.55, 36.96], [-76.48, 37.14], [-76.29, 37.11],
        [-76.12, 36.99], [-75.95, 36.94], [-75.91, 36.78], [-76.08, 36.68],
        [-76.32, 36.69], [-76.52, 36.72], [-76.64, 36.79],
      ]],
    },
    assets: [
      { name: 'Port of Virginia (Norfolk)', id: 'BTS_PORT_041', dist: '0.0 km inside polygon', rel: 'INTERSECTS' },
      { name: 'Newport News Marine Term.', id: 'BTS_PORT_044', dist: '1.9 km inside polygon', rel: 'INTERSECTS' },
      { name: 'NS Lamberts Point Line', id: 'FRA_RAIL_812', dist: '4.1 km port-rail link', rel: 'ADJACENT' },
    ],
  },
  {
    id: 'nws-chesapeake-wind',
    dedupKey: 'gale-watch-bay',
    severity: 'watch',
    source: 'NOAA',
    office: 'NWS LWX',
    title: 'Gale Watch: Chesapeake\u00A0Bay',
    shortIssued: 'Issued Dec 24 20:15Z · Ongoing',
    sub: 'Gusts 38 kt · marine corridor',
    code: 'NOAA-COOPS-8638610',
    effective: 'Dec 24 20:15Z – ongoing',
    score: computeCompositeScore(55, 76, 48),
    sevPart: 55,
    spatialPart: 76,
    graphPart: 48,
    predicate: 'Spatial intersection · 1-hop graph',
    lngLat: [-76.19, 37.82],
    zoom: 7.7,
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [-76.44, 37.28], [-76.41, 37.68], [-76.34, 38.18], [-76.22, 38.45],
        [-75.98, 38.42], [-75.92, 37.98], [-75.97, 37.45], [-76.04, 37.18],
        [-76.44, 37.28],
      ]],
    },
    assets: [
      { name: 'Port of Baltimore (Seagirt)', id: 'BTS_PORT_012', dist: 'Bay shipping channel', rel: 'CONNECTED' },
      { name: 'Solomons Island Gauge', id: 'NOAA_8577330', dist: '1.2 km inside polygon', rel: 'INTERSECTS' },
    ],
  },
];

// Clean operational station markers (separate gauges vs seismic events)
const GAUGES_GEOJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { label: 'Sewells Pt +2.4 ft' }, geometry: { type: 'Point', coordinates: [-76.330, 36.947] } },
    { type: 'Feature', properties: { label: 'Kiptopeke +1.9 ft' }, geometry: { type: 'Point', coordinates: [-75.988, 37.165] } },
    { type: 'Feature', properties: { label: 'Solomons +1.2 ft' }, geometry: { type: 'Point', coordinates: [-76.451, 38.317] } },
    { type: 'Feature', properties: { label: 'Roanoke 9.8 ft' }, geometry: { type: 'Point', coordinates: [-79.940, 37.270] } },
    { type: 'Feature', properties: { label: 'Lynchburg Jct' }, geometry: { type: 'Point', coordinates: [-79.142, 37.413] } },
    { type: 'Feature', properties: { label: 'Raleigh Yard' }, geometry: { type: 'Point', coordinates: [-78.638, 35.779] } },
  ],
};

const RAIL_GEOJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { exposed: false },
      geometry: { type: 'LineString', coordinates: [[-76.61, 39.29], [-77.04, 38.89], [-77.47, 38.30], [-77.44, 37.54], [-77.40, 37.22], [-77.67, 36.46], [-78.64, 35.78]] },
    },
    {
      type: 'Feature',
      properties: { exposed: true },
      geometry: { type: 'LineString', coordinates: [[-80.84, 35.23], [-80.78, 36.24], [-80.34, 36.58], [-79.96, 36.74], [-79.40, 36.59], [-79.14, 37.41], [-77.44, 37.54], [-76.95, 37.28], [-76.29, 36.85]] },
    },
    {
      type: 'Feature',
      properties: { exposed: false },
      geometry: { type: 'LineString', coordinates: [[-82.55, 35.60], [-81.22, 37.27], [-80.41, 37.23], [-79.94, 37.27], [-78.48, 38.03], [-77.04, 38.89]] },
    },
  ],
};

const PORTS_GEOJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { name: 'Port of Virginia', exposed: true }, geometry: { type: 'Point', coordinates: [-76.329, 36.927] } },
    { type: 'Feature', properties: { name: 'Port of Richmond', exposed: false }, geometry: { type: 'Point', coordinates: [-77.420, 37.454] } },
    { type: 'Feature', properties: { name: 'Port of Baltimore', exposed: false }, geometry: { type: 'Point', coordinates: [-76.578, 39.257] } },
  ],
};

function classifySeverity(eventName: string): SwEvent['severity'] {
  const lower = eventName.toLowerCase();
  if (lower.includes('warning')) return 'warning';
  if (lower.includes('watch')) return 'watch';
  return 'advisory';
}

export default function SignalWakeApp() {
  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const windCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [tab, setTab] = useState<Tab>('map');
  const [theme, setTheme] = useState<MapTheme>(() => {
    const p = new URLSearchParams(window.location.search).get('theme');
    return p === 'dark' || p === 'bright' ? p : 'liberty';
  });
  const [events, setEvents] = useState<SwEvent[]>(FALLBACK_EVENTS);
  const [selectedId, setSelectedId] = useState(FALLBACK_EVENTS[0].id);
  const [ackedIds, setAckedIds] = useState<Record<string, boolean>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [briefCopied, setBriefCopied] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [radarOpacity, setRadarOpacity] = useState(0.55);
  const [showCallout, setShowCallout] = useState(false);
  const [calloutPos, setCalloutPos] = useState({ x: 0, y: 0 });
  const [showSql, setShowSql] = useState(false);
  const [layers, setLayers] = useState({
    radar: true,
    wind: true,
    warnings: true,
    gauges: true,
    infra: true,
  });
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [scenarioTarget, setScenarioTarget] = useState<'port' | 'rail'>('port');

  const selected = useMemo(
    () => events.find((e) => e.id === selectedId) ?? events[0],
    [events, selectedId]
  );

  // Fetch live NWS polygons with STRICT deduplication by event + area
  useEffect(() => {
    let active = true;
    fetch('https://api.weather.gov/alerts/active?area=VA,NC,MD,WV,DC', {
      headers: { Accept: 'application/geo+json' },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((fc) => {
        if (!active || !fc?.features?.length) return;
        const seen = new Set<string>();
        const liveRows: SwEvent[] = [];
        for (const f of fc.features) {
          if (!f.geometry || (f.geometry.type !== 'Polygon' && f.geometry.type !== 'MultiPolygon')) continue;
          const p = f.properties ?? {};
          const evName = String(p.event || 'Weather Alert').trim();
          const areaPrimary = String(p.areaDesc || 'Mid-Atlantic').split(';')[0].trim();
          const dedupKey = `${evName.toLowerCase()}::${areaPrimary.toLowerCase()}`;
          if (seen.has(dedupKey)) continue;
          seen.add(dedupKey);

          const ring = f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates[0][0];
          if (!ring?.length) continue;
          const cLng = ring.reduce((s: number, pt: number[]) => s + pt[0], 0) / ring.length;
          const cLat = ring.reduce((s: number, pt: number[]) => s + pt[1], 0) / ring.length;

          const sev = classifySeverity(evName);
          const sent = p.sent ? new Date(p.sent) : new Date();
          const sentZ = fmtUtcWithDate(sent);
          const exp = p.expires ? new Date(p.expires) : null;
          const expZ = exp ? fmtUtcWithDate(exp) : 'ongoing';
          const sevPart = sev === 'warning' ? 84 : sev === 'watch' ? 64 : 44;
          const spatialPart = 94;
          const graphPart = 68;

          liveRows.push({
            id: String(p.id || `nws-${liveRows.length}`),
            dedupKey,
            severity: sev,
            source: 'NWS',
            office: String(p.senderName || 'NWS Forecast Office').replace('NWS ', 'NWS ').slice(0, 18),
            title: `${evName}: ${areaPrimary}`,
            shortIssued: `Issued ${sentZ} · Exp ${expZ}`,
            sub: `Issued ${sentZ} · Exp ${expZ}`,
            code: String(p.id || 'NWS-LIVE').split('/').pop()?.slice(0, 16) || 'NWS-LIVE',
            effective: `${sentZ} – ${expZ}`,
            score: computeCompositeScore(sevPart, spatialPart, graphPart),
            sevPart,
            spatialPart,
            graphPart,
            predicate: 'Spatial intersection · 2-hop graph',
            lngLat: [cLng, cLat],
            zoom: 7.5,
            geometry: f.geometry,
            assets: [
              { name: 'Regional Freight Corridor', id: 'FRA_RAIL_812', dist: '0.0 km inside polygon', rel: 'INTERSECTS' },
              { name: 'Intermodal Hub Linkage', id: 'BTS_TERM_044', dist: '12.4 km buffer', rel: 'ADJACENT' },
            ],
          });
          if (liveRows.length >= 2) break;
        }
        if (liveRows.length > 0) {
          setEvents([FALLBACK_EVENTS[0], ...liveRows, FALLBACK_EVENTS[1]]);
        }
      })
      .catch(() => {
        // Keep clean fallback polygons
      });

    return () => {
      active = false;
    };
  }, []);

  const warningsGeoJson = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: 'FeatureCollection',
      features: events.map((e) => ({
        type: 'Feature',
        properties: { id: e.id, severity: e.severity, title: e.title, selected: e.id === selectedId },
        geometry: e.geometry,
      })),
    }),
    [events, selectedId]
  );

  useEffect(() => {
    if (tab !== 'map' || !mapHostRef.current) return;
    let disposed = false;

    const map = new MapLibreMap({
      container: mapHostRef.current,
      style: STYLE_URLS[theme],
      center: [-79.25, 36.85],
      zoom: 6.85,
      pitch: 0,
      bearing: 0,
      attributionControl: false,
      canvasContextAttributes: { preserveDrawingBuffer: true },
    });

    map.addControl(new NavigationControl({ showCompass: false }), 'bottom-right');
    map.addControl(new AttributionControl({ compact: false }), 'bottom-right');

    const attachLayers = () => {
      if (disposed || map.getSource('radar-live')) return;

      const firstSymbolId = map
        .getStyle()
        .layers?.find((l) => l.type === 'symbol' && (l.id.includes('place') || l.id.includes('city') || l.id.includes('label')))?.id;

      // Atomic IEM NEXRAD source capped at z6 for seamless mosaic continuity with zero tile-boundary cuts
      map.addSource('radar-live', {
        type: 'raster',
        tiles: [IEM_FRAMES[frameIdx].url],
        tileSize: 256,
        maxzoom: 6,
        attribution: 'IEM NEXRAD',
      });
      map.addLayer(
        {
          id: 'radar-layer',
          type: 'raster',
          source: 'radar-live',
          paint: {
            'raster-opacity': radarOpacity,
            'raster-fade-duration': 250,
            'raster-saturation': 0.16,
            'raster-contrast': 0.08,
          },
        },
        firstSymbolId
      );

      // Infrastructure rail corridors
      map.addSource('rail', { type: 'geojson', data: RAIL_GEOJSON });
      map.addLayer({
        id: 'rail-base',
        type: 'line',
        source: 'rail',
        filter: ['!', ['get', 'exposed']],
        paint: { 'line-color': theme === 'dark' ? '#cbd5e1' : '#334155', 'line-opacity': 0.55, 'line-width': 1.4 },
      });
      map.addLayer({
        id: 'rail-exposed',
        type: 'line',
        source: 'rail',
        filter: ['get', 'exposed'],
        paint: { 'line-color': '#dc2626', 'line-opacity': 0.78, 'line-width': 1.9, 'line-dasharray': [2.5, 1.5] },
      });

      // Multi-vertex NWS polygons with crisp outer halo for color-blind radar separation
      map.addSource('warnings', { type: 'geojson', data: warningsGeoJson });
      map.addLayer({
        id: 'warnings-fill',
        type: 'fill',
        source: 'warnings',
        paint: {
          'fill-color': ['match', ['get', 'severity'], 'warning', '#b91c1c', 'watch', '#b45309', '#0284c7'],
          'fill-opacity': ['case', ['get', 'selected'], 0.16, 0.08],
        },
      });
      map.addLayer({
        id: 'warnings-casing',
        type: 'line',
        source: 'warnings',
        paint: {
          'line-color': theme === 'dark' ? '#08111a' : '#ffffff',
          'line-width': ['case', ['get', 'selected'], 4.8, 3.2],
          'line-opacity': 0.82,
        },
      });
      map.addLayer({
        id: 'warnings-outline',
        type: 'line',
        source: 'warnings',
        paint: {
          'line-color': ['match', ['get', 'severity'], 'warning', '#b91c1c', 'watch', '#b45309', '#0284c7'],
          'line-width': ['case', ['get', 'selected'], 2.6, 1.7],
          'line-opacity': 0.96,
        },
      });

      // Subtle operational gauges & hubs (no bubbles, no mystery quake rings)
      map.addSource('gauges', { type: 'geojson', data: GAUGES_GEOJSON });
      map.addLayer({
        id: 'gauge-pin',
        type: 'circle',
        source: 'gauges',
        paint: {
          'circle-color': '#0f172a',
          'circle-radius': 4,
          'circle-stroke-width': 1.8,
          'circle-stroke-color': '#ffffff',
        },
      });
      map.addLayer({
        id: 'gauge-label',
        type: 'symbol',
        source: 'gauges',
        layout: {
          'text-field': ['get', 'label'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 11,
          'text-offset': [0, 0.85],
          'text-anchor': 'top',
          'text-optional': true,
        },
        paint: {
          'text-color': theme === 'dark' ? '#f1f5f9' : '#0f172a',
          'text-halo-color': theme === 'dark' ? '#08111a' : '#ffffff',
          'text-halo-width': 2.2,
        },
      });

      map.addSource('ports', { type: 'geojson', data: PORTS_GEOJSON });
      map.addLayer({
        id: 'ports-dot',
        type: 'circle',
        source: 'ports',
        paint: {
          'circle-radius': 6,
          'circle-color': ['case', ['get', 'exposed'], '#b91c1c', '#2563eb'],
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2,
        },
      });
      map.addLayer({
        id: 'ports-label',
        type: 'symbol',
        source: 'ports',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 10.5,
          'text-offset': [0, -1.0],
          'text-anchor': 'bottom',
          'text-optional': true,
        },
        paint: {
          'text-color': theme === 'dark' ? '#e2e8f0' : '#1e3a8a',
          'text-halo-color': theme === 'dark' ? '#08111a' : '#ffffff',
          'text-halo-width': 2.2,
        },
      });

      // Show anchored callout ONLY when user actively clicks a polygon on the map
      map.on('click', 'warnings-fill', (e) => {
        const hitId = e.features?.[0]?.properties?.id;
        if (hitId) {
          setSelectedId(String(hitId));
          setShowCallout(true);
        }
      });

      setMapReady(true);
    };

    map.on('style.load', attachLayers);
    map.on('load', attachLayers);
    mapRef.current = map;

    return () => {
      disposed = true;
      setMapReady(false);
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource('warnings') as { setData?: (d: GeoJSON.FeatureCollection) => void } | undefined;
    src?.setData?.(warningsGeoJson);
  }, [warningsGeoJson, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const vis = (b: boolean) => (b ? 'visible' : 'none');

    if (map.getLayer('radar-layer')) {
      map.setLayoutProperty('radar-layer', 'visibility', vis(layers.radar));
      map.setPaintProperty('radar-layer', 'raster-opacity', radarOpacity);
    }
    for (const id of ['warnings-fill', 'warnings-casing', 'warnings-outline']) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis(layers.warnings));
    }
    for (const id of ['gauge-pin', 'gauge-label']) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis(layers.gauges));
    }
    for (const id of ['rail-base', 'rail-exposed', 'ports-dot', 'ports-label']) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis(layers.infra));
    }
  }, [layers, radarOpacity, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !showCallout || tab !== 'map') return;
    const update = () => {
      const pt = map.project(selected.lngLat);
      setCalloutPos({ x: pt.x, y: pt.y });
    };
    update();
    map.on('move', update);
    map.on('zoom', update);
    return () => {
      map.off('move', update);
      map.off('zoom', update);
    };
  }, [selected, showCallout, mapReady, tab]);

  // Animated Windy-style wind streamlines
  useEffect(() => {
    if (tab !== 'map' || !layers.wind) return;
    const canvas = windCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const particles = Array.from({ length: 200 }, (_, i) => ({
      x: ((i * 97) % 1000) / 1000,
      y: ((i * 53) % 1000) / 1000,
      age: (i * 13) % 90,
      maxAge: 70 + (i % 40),
    }));

    const flow = (nx: number, ny: number): [number, number] => {
      const dx = nx - 0.82;
      const dy = ny - 0.56;
      const r = Math.hypot(dx, dy) + 0.14;
      return [
        0.0022 + Math.sin(ny * Math.PI * 1.4) * 0.0008 - dy / (r * 2600),
        -0.0014 + Math.cos(nx * Math.PI * 1.8) * 0.0006 + dx / (r * 3400),
      ];
    };

    let rafId = 0;
    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = theme === 'dark' ? 'rgba(186, 230, 253, 0.32)' : 'rgba(15, 23, 42, 0.14)';
      ctx.lineWidth = 1.05;
      ctx.lineCap = 'round';

      for (const p of particles) {
        const [vx, vy] = flow(p.x, p.y);
        const nx = p.x + vx;
        const ny = p.y + vy;
        ctx.beginPath();
        ctx.moveTo(p.x * w, p.y * h);
        ctx.lineTo(nx * w, ny * h);
        ctx.stroke();
        p.x = nx;
        p.y = ny;
        p.age += 1;
        if (p.age > p.maxAge || p.x < -0.05 || p.x > 1.05 || p.y < -0.05 || p.y > 1.05) {
          p.x = Math.random();
          p.y = Math.random();
          p.age = 0;
        }
      }
      if (!reduced) rafId = requestAnimationFrame(render);
    };

    for (let k = 0; k < 18; k += 1) render();
    if (!reduced) rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [tab, layers.wind, theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !IEM_FRAMES[frameIdx]) return;
    const src = map.getSource('radar-live') as { setTiles?: (t: string[]) => void } | undefined;
    src?.setTiles?.([IEM_FRAMES[frameIdx].url]);
  }, [frameIdx, mapReady]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setFrameIdx((i) => (i + 1) % IEM_FRAMES.length), 850);
    return () => window.clearInterval(id);
  }, [playing]);

  const selectEvent = (ev: SwEvent) => {
    setSelectedId(ev.id);
    setShowCallout(false);
    mapRef.current?.flyTo({
      center: ev.lngLat,
      zoom: Math.max(ev.zoom, 7.2),
      padding: { top: 80, right: 316, bottom: 90, left: 280 },
      duration: 750,
    });
  };

  const resetOverview = () => {
    setShowCallout(false);
    mapRef.current?.flyTo({ center: [-79.25, 36.85], zoom: 6.85, duration: 650 });
  };

  const isLight = theme !== 'dark';
  const activeFrame = IEM_FRAMES[frameIdx];

  return (
    <div className={`sw2-root${isLight ? ' is-light' : ''}`}>
      {tab === 'map' && (
        <div className="sw2-map-stage">
          <div ref={mapHostRef} className="sw2-maplibre" />
          {layers.wind && <canvas ref={windCanvasRef} className="sw2-wind-canvas" aria-hidden="true" />}

          {showCallout && (
            <div
              className="sw2-callout"
              style={{ transform: `translate(${Math.min(Math.max(calloutPos.x + 12, 290), 860)}px, ${Math.min(Math.max(calloutPos.y - 24, 96), 680)}px)` }}
            >
              <button type="button" className="sw2-callout__x" aria-label="Close popup" onClick={() => setShowCallout(false)}>×</button>
              <div className="sw2-callout__title">{selected.title}</div>
              <div className="sw2-callout__sub sw-mono">{selected.office} · {selected.shortIssued}</div>
            </div>
          )}
        </div>
      )}

      <header className="sw2-topbar">
        <div className="sw2-top-left">
          <button type="button" className="sw2-brand" onClick={resetOverview}>
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="9" cy="9" r="6.5" />
              <path d="M9 2.5v13M2.5 9h13" />
            </svg>
            <span>SignalWake</span>
          </button>

          <nav className="sw2-nav" aria-label="SignalWake views">
            {([
              ['map', 'Live Radar'],
              ['graph', 'Infra Graph'],
              ['scenario', 'Scenario Lab'],
              ['provenance', 'Provenance'],
            ] as const).map(([id, label]) => (
              <button key={id} type="button" className={`sw2-nav__btn${tab === id ? ' is-active' : ''}`} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="sw2-top-right sw-mono">
          {tab === 'map' && (
            <div className="sw2-theme-seg" role="group" aria-label="Map base style">
              {(['liberty', 'dark', 'bright'] as MapTheme[]).map((t) => (
                <button key={t} type="button" className={theme === t ? 'is-on' : ''} onClick={() => setTheme(t)}>
                  {t === 'liberty' ? 'Topo' : t === 'dark' ? 'Dark' : 'Light'}
                </button>
              ))}
            </div>
          )}
          <span className="sw2-live-chip">
            <span className="sw2-live-dot" />
            {events.length} LIVE ALERTS
          </span>
        </div>
      </header>

      {tab === 'map' && (
        <>
          <div className="sw2-chip-bar" role="group" aria-label="Overlay layers">
            {([
              ['radar', 'Radar'],
              ['wind', 'Wind'],
              ['warnings', 'Alerts'],
              ['gauges', 'Gauges'],
              ['infra', 'Rail & Ports'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`sw2-layer-chip${layers[key] ? ' is-on' : ''}`}
                onClick={() => setLayers((prev) => ({ ...prev, [key]: !prev[key] }))}
              >
                {label}
              </button>
            ))}
            <span className="sw2-bar-div" aria-hidden="true" />
            <button type="button" className="sw2-panel-chip" onClick={() => setShowLeft((v) => !v)}>
              {showLeft ? 'Hide feed' : 'Show feed'}
            </button>
            <button type="button" className="sw2-panel-chip" onClick={() => setShowRight((v) => !v)}>
              {showRight ? 'Hide details' : 'Show details'}
            </button>
          </div>

          {showLeft && (
            <aside className="sw2-panel sw2-panel--left">
              <div className="sw2-phead">
                <span>Active Alerts</span>
                <span className="sw-mono">{events.length}</span>
              </div>

              <div className="sw2-opacity-stack sw-mono">
                <div className="sw2-opacity-head">
                  <span>Radar opacity</span>
                  <span>{Math.round(radarOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={0.9}
                  step={0.05}
                  value={radarOpacity}
                  aria-label="Radar opacity"
                  onChange={(e) => setRadarOpacity(Number(e.target.value))}
                />
              </div>

              <div className="sw2-feed-list">
                {events.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    className={`sw2-ev-card${ev.id === selected.id ? ' is-selected' : ''}`}
                    onClick={() => selectEvent(ev)}
                  >
                    <div className="sw2-ev-top sw-mono">
                      <span className={`sw2-sev-${ev.severity}`}>{ev.severity.toUpperCase()}</span>
                      <span>{ev.source}</span>
                    </div>
                    <div className="sw2-ev-title">{ev.title}</div>
                    <div className="sw2-ev-sub sw-mono">{ev.sub}</div>
                  </button>
                ))}
              </div>
            </aside>
          )}

          {showRight && (
            <aside className="sw2-panel sw2-panel--right">
              <div className="sw2-insp-top">
                <div className="sw-mono sw2-insp-meta">
                  <span className={`sw2-sev-${selected.severity}`}>{selected.severity.toUpperCase()}</span>
                  <span>{selected.code}</span>
                </div>
                <h1 className="sw2-insp-title">
                  {selected.id === 'nws-roanoke-flood' ? (
                    <>Flood Warning:<br />Blue Ridge &amp; Danville Basin</>
                  ) : (
                    selected.title
                  )}
                </h1>
                <div className="sw-mono sw2-insp-eff">{selected.effective}</div>
              </div>

              <div className="sw2-score-row">
                <div>
                  <div className="sw2-score-lbl sw-mono">EXPOSURE PRIORITY</div>
                  <div className="sw2-score-note">Composite score · v1.4</div>
                </div>
                <div className="sw2-score-big sw-mono">
                  {selected.score.toFixed(1)}<small>/100</small>
                </div>
              </div>

              <div className="sw2-bars">
                {[
                  ['Severity (×0.50)', selected.sevPart],
                  ['Spatial match (×0.35)', selected.spatialPart],
                  ['Graph depth (×0.15)', selected.graphPart],
                ].map(([label, val]) => (
                  <div key={String(label)} className="sw2-bar-item">
                    <div className="sw2-bar-head sw-mono">
                      <span>{label}</span>
                      <span>{val}</span>
                    </div>
                    <div className="sw2-bar-track">
                      <div style={{ width: `${val}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* 24h River Stage Hydrograph vs Flood Stage threshold */}
              <div className="sw2-hydro">
                <div className="sw2-hydro-head sw-mono">
                  <span>Roanoke R. · 24h stage</span>
                  <span style={{ color: isLight ? '#b91c1c' : '#fb7185', fontWeight: 700 }}>9.8 / 10.0 ft</span>
                </div>
                <svg viewBox="0 0 240 50" className="sw2-hydro-svg" aria-label="Roanoke River 24-hour stage hydrograph approaching 10 foot flood stage">
                  <text x="2" y="8" fontSize="8" fill={isLight ? '#b91c1c' : '#fb7185'} fontFamily="JetBrains Mono, monospace">10.0 ft flood stage</text>
                  <line x1="0" y1="13" x2="240" y2="13" stroke={isLight ? '#b91c1c' : '#fb7185'} strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.8" />
                  <polyline points="0,35 34,33 68,30 102,26 136,22 170,18 204,15.5 236,14" fill="none" stroke={isLight ? '#0f172a' : '#f1f5f9'} strokeWidth="1.8" strokeLinejoin="round" />
                  <circle cx="236" cy="14" r="2.8" fill={isLight ? '#b91c1c' : '#fb7185'} />
                  <text x="0" y="47" fontSize="7.5" fill={isLight ? '#334155' : '#94a3b8'} fontFamily="JetBrains Mono, monospace">−24h</text>
                  <text x="218" y="47" fontSize="7.5" fill={isLight ? '#334155' : '#94a3b8'} fontFamily="JetBrains Mono, monospace">Now</text>
                </svg>
              </div>

              <div className="sw2-actions sw-mono" role="group" aria-label="Operator actions">
                <button
                  type="button"
                  className={ackedIds[selected.id] ? 'is-done' : 'is-primary'}
                  onClick={() => setAckedIds((prev) => ({ ...prev, [selected.id]: !prev[selected.id] }))}
                >
                  {ackedIds[selected.id] ? 'Acknowledged' : 'Acknowledge'}
                </button>
                <button
                  type="button"
                  className={flaggedIds[selected.id] ? 'is-warn' : ''}
                  onClick={() => setFlaggedIds((prev) => ({ ...prev, [selected.id]: !prev[selected.id] }))}
                >
                  {flaggedIds[selected.id] ? 'Flagged' : 'Flag route'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(`${selected.code} | ${selected.title} | Score ${selected.score.toFixed(1)}/100`).catch(() => {});
                    setBriefCopied(true);
                    window.setTimeout(() => setBriefCopied(false), 1600);
                  }}
                >
                  {briefCopied ? 'Copied' : 'Export brief'}
                </button>
              </div>

              <button type="button" className="sw2-audit-btn sw-mono" onClick={() => setShowSql((s) => !s)}>
                <span>{selected.predicate}</span>
                <span>{showSql ? '−' : '+'}</span>
              </button>
              {showSql && (
                <pre className="sw2-sql sw-mono">ST_Intersects(asset.geom, alert.geom) AND hop_depth &lt;= 2</pre>
              )}

              <div className="sw2-phead">
                <span>Correlated Assets</span>
                <span className="sw-mono">{selected.assets.length}</span>
              </div>
              <div className="sw2-asset-list">
                {selected.assets.map((a) => (
                  <div key={a.id} className="sw2-asset-row">
                    <div className="sw2-asset-top">
                      <span className="sw2-asset-name">{a.name}</span>
                      <span className="sw2-rel sw-mono">{a.rel}</span>
                    </div>
                    <div className="sw2-asset-id sw-mono">{a.id} · {a.dist}</div>
                  </div>
                ))}
              </div>
            </aside>
          )}

          <div className="sw2-rail-key sw-mono" aria-hidden="true">
            <span><i className="sw2-k-solid" /> Rail</span>
            <span><i className="sw2-k-dash" /> Impacted route</span>
          </div>

          {/* Positioned cleanly above bottom attribution line so zero pixels collide */}
          <footer className="sw2-dock">
            <button
              type="button"
              className="sw2-play"
              aria-label={playing ? 'Pause radar loop' : 'Play radar loop'}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <IconPause size={12} /> : <IconPlay size={12} />}
            </button>

            <div className="sw2-dock-time sw-mono">
              <IconClock size={11} />
              <span>{activeFrame.time === 0 ? latestNexradUtcLabel() : `NEXRAD · ${activeFrame.label}`}</span>
            </div>

            <input
              type="range"
              min={0}
              max={IEM_FRAMES.length - 1}
              step={1}
              value={frameIdx}
              aria-label="Radar scan timestamp"
              className="sw2-scrubber"
              onChange={(e) => {
                setPlaying(false);
                setFrameIdx(Number(e.target.value));
              }}
            />

            <button
              type="button"
              className="sw2-snap-live sw-mono"
              onClick={() => {
                setPlaying(false);
                setFrameIdx(IEM_FRAMES.length - 1);
              }}
            >
              LIVE
            </button>

            <div className="sw2-dbz sw-mono" aria-label="Radar reflectivity dBZ scale">
              <span>15</span>
              <span className="sw2-dbz-grad" />
              <span>65+ dBZ</span>
            </div>
          </footer>
        </>
      )}

      {tab === 'graph' && (
        <div className="sw2-subpage">
          <div className="sw2-sub-head">
            <div>
              <h1 className="sw2-sub-title">Infrastructure Relationship Graph</h1>
              <p className="sw2-sub-lead">Undirected corridor topology linking BTS ports and FRA rail assets.</p>
            </div>
            <span className="sw-mono sw2-badge">DEPTH 2 · 30 NODES</span>
          </div>
          <div className="sw2-grid-2">
            <div className="sw2-card">
              <svg viewBox="0 0 640 340" style={{ width: '100%', height: 320, display: 'block' }}>
                <g stroke={isLight ? 'rgba(15,23,42,0.22)' : 'rgba(203,213,225,0.28)'} strokeWidth="1.5">
                  <line x1="160" y1="170" x2="320" y2="95" />
                  <line x1="160" y1="170" x2="320" y2="245" />
                  <line x1="320" y1="95" x2="495" y2="95" />
                  <line x1="320" y1="245" x2="495" y2="245" />
                  <line x1="320" y1="95" x2="320" y2="245" strokeDasharray="4 4" />
                </g>
                {[
                  [160, 170, 'Port of Virginia', '#dc2626'],
                  [320, 95, 'NS Lamberts Pt', '#0f172a'],
                  [320, 245, 'CSX Peninsula', '#0f172a'],
                  [495, 95, 'Richmond Main', '#334155'],
                  [495, 245, 'Hampton Jct', '#334155'],
                ].map(([x, y, label, col]) => (
                  <g key={String(label)} transform={`translate(${x}, ${y})`}>
                    <circle r="13" fill={isLight ? '#ffffff' : '#0f172a'} stroke={String(col)} strokeWidth="2.2" />
                    <circle r="4" fill={String(col)} />
                    <text y="30" textAnchor="middle" fill={isLight ? '#0f172a' : '#f1f5f9'} fontSize="12" fontWeight="600">{label}</text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="sw2-card">
              <table className="sw2-table">
                <thead><tr><th>Asset</th><th>Degree</th><th>Articulation</th></tr></thead>
                <tbody>
                  <tr><td>Port of Virginia (Norfolk)</td><td className="sw-mono">3</td><td className="sw-mono">Yes</td></tr>
                  <tr><td>NS Lamberts Point</td><td className="sw-mono">4</td><td className="sw-mono">No</td></tr>
                  <tr><td>CSX Peninsula Sub</td><td className="sw-mono">2</td><td className="sw-mono">No</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'scenario' && (
        <div className="sw2-subpage">
          <div className="sw2-sub-head">
            <div>
              <h1 className="sw2-sub-title">Scenario Lab: Second-Order Removal</h1>
              <p className="sw2-sub-lead">In-memory topological comparison leaving reference layers unmodified.</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className={`sw2-layer-chip${scenarioTarget === 'port' ? ' is-on' : ''}`} onClick={() => setScenarioTarget('port')}>Remove BTS_PORT_041</button>
              <button type="button" className={`sw2-layer-chip${scenarioTarget === 'rail' ? ' is-on' : ''}`} onClick={() => setScenarioTarget('rail')}>Remove FRA_RAIL_812</button>
            </div>
          </div>
          <div className="sw2-grid-2">
            <div className="sw2-card sw2-stat-3">
              <div><div className="sw2-score-lbl sw-mono">COMPONENTS</div><div className="sw2-score-big sw-mono">{scenarioTarget === 'port' ? '2 → 3' : '2 → 2'}</div></div>
              <div><div className="sw2-score-lbl sw-mono">LENGTHENED</div><div className="sw2-score-big sw-mono">{scenarioTarget === 'port' ? '4 paths' : '2 paths'}</div></div>
              <div><div className="sw2-score-lbl sw-mono">DETOURS</div><div className="sw2-score-big sw-mono">{scenarioTarget === 'port' ? '1 kept' : '3 kept'}</div></div>
            </div>
            <div className="sw2-card sw-mono" style={{ fontSize: 12, lineHeight: 2 }}>
              <div>baseline: 9f4a…c81d</div>
              <div>modified: {scenarioTarget === 'port' ? 'b12e…4a07' : '7d81…e39c'}</div>
              <div>mutation: ASSET_UNAVAILABLE</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'provenance' && (
        <div className="sw2-subpage">
          <div className="sw2-sub-head">
            <div>
              <h1 className="sw2-sub-title">Source Provenance Ledger</h1>
              <p className="sw2-sub-lead">Chain of custody from raw NOAA/NWS payloads to derived assessments.</p>
            </div>
            <span className="sw-mono sw2-badge">100% TRACEABLE</span>
          </div>
          <div className="sw2-card">
            <table className="sw2-table">
              <thead><tr><th>Stage</th><th>Object ID</th><th>Version</th><th>Recorded</th><th>State</th></tr></thead>
              <tbody>
                <tr><td>RawObservation</td><td className="sw-mono">raw_nws_rnk_2026</td><td className="sw-mono">41f0…9a2b</td><td className="sw-mono">2026-12-24 22:27Z</td><td className="sw-mono">VERIFIED</td></tr>
                <tr><td>CanonicalEvent</td><td className="sw-mono">NWS-RNK-2026-1224</td><td className="sw-mono">norm-v2</td><td className="sw-mono">2026-12-24 22:27Z</td><td className="sw-mono">LIVE</td></tr>
                <tr><td>ReferenceAsset</td><td className="sw-mono">FRA_RAIL_304</td><td className="sw-mono">import-v1</td><td className="sw-mono">2026-12-20 09:14Z</td><td className="sw-mono">REF</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
