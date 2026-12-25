import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import './seuranta.css';

type FloorView = 'floor1' | 'building';
type CamPreset = 'overview' | 'top' | 'focus';
type NavPage = 'map' | 'devices' | 'events' | 'reports';

interface DeviceSpec {
  id: string;
  short: string;
  label: string;
  zone: string;
  conf: number;
  errM: number;
  color: string;
  path: Array<[number, number]>; // map metres (xM, yM) in [0..76.92, 0..44.65]
  rssi: [number, number, number, number];
  speed: number;
  phase: number;
  obsCount: number;
  seq: number;
  lastSeen: string;
}

interface SeEvent {
  id: string;
  time: string;
  title: string;
  room: string;
  severity: 'info' | 'warning' | 'critical';
  source: string;
  resolved: boolean;
  detail: string;
}

const WIDTH_M = 76.92;
const DEPTH_M = 44.65;

const ANCHORS = [
  { id: 'vt-acb-01', short: 'PI-01', label: 'West entry', xM: 3.6, yM: 25.3, ch: 'ch 6', pps: '14.2', age: '0.3s' },
  { id: 'vt-acb-02', short: 'PI-02', label: 'North classrooms', xM: 38.2, yM: 38.0, ch: 'ch 11', pps: '16.8', age: '0.2s' },
  { id: 'vt-acb-03', short: 'PI-03', label: 'East entry', xM: 70.8, yM: 24.0, ch: 'ch 1', pps: '13.5', age: '0.4s' },
  { id: 'vt-acb-04', short: 'PI-04', label: 'South learning wing', xM: 40.0, yM: 11.8, ch: 'ch 6', pps: '15.1', age: '0.3s' },
] as const;

const DEVICES: DeviceSpec[] = [
  {
    id: 'session-a7f3',
    short: 'A7F3',
    label: 'Device A7F3',
    zone: 'Main circulation',
    conf: 94,
    errM: 0.45,
    color: '#151515',
    path: [[18.6, 28.6], [26.8, 28.2], [27.4, 21.8], [19.2, 22.0]],
    rssi: [-52, -64, -81, -67],
    speed: 0.14,
    phase: 0.0,
    obsCount: 8,
    seq: 461,
    lastSeen: 'just now',
  },
  {
    id: 'session-b9d1',
    short: 'B9D1',
    label: 'Device B9D1',
    zone: 'West active-learning classroom',
    conf: 93,
    errM: 0.62,
    color: '#1e8a4a',
    path: [[33.0, 23.0], [42.0, 23.5], [42.5, 19.2], [33.5, 19.0]],
    rssi: [-62, -56, -63, -58],
    speed: 0.12,
    phase: 0.34,
    obsCount: 7,
    seq: 458,
    lastSeen: 'just now',
  },
  {
    id: 'session-c4e2',
    short: 'C4E2',
    label: 'Device C4E2',
    zone: 'Curved collaborative classroom',
    conf: 92,
    errM: 0.74,
    color: '#1d4ed8',
    path: [[55.5, 29.8], [63.2, 28.5], [62.0, 22.8], [54.2, 23.5]],
    rssi: [-79, -63, -54, -65],
    speed: 0.11,
    phase: 0.62,
    obsCount: 6,
    seq: 455,
    lastSeen: 'just now',
  },
  {
    id: 'session-d2a8',
    short: 'D2A8',
    label: 'Device D2A8',
    zone: 'Lecture / auditorium',
    conf: 90,
    errM: 0.88,
    color: '#9b6200',
    path: [[25.2, 13.5], [34.4, 13.0], [34.0, 16.5], [25.6, 16.8]],
    rssi: [-69, -71, -68, -51],
    speed: 0.13,
    phase: 0.84,
    obsCount: 6,
    seq: 452,
    lastSeen: 'just now',
  },
];

const INITIAL_EVENTS: SeEvent[] = [
  { id: 'ev-1', time: 'Sep 19, 08:45:06 PM', title: 'Device session started', room: 'Main circulation', severity: 'info', source: 'A7F3', resolved: false, detail: 'Anonymous session-a7f3 locked with 4/4 Pi anchors reporting RSSI observations.' },
  { id: 'ev-2', time: 'Sep 19, 08:45:04 PM', title: 'Device session started', room: 'West active-learning classroom', severity: 'info', source: 'B9D1', resolved: false, detail: 'EMA smoother initialized across vt-acb-01..04 with 0.62 m accuracy radius.' },
  { id: 'ev-3', time: 'Sep 19, 08:45:02 PM', title: 'Device session started', room: 'Curved collaborative classroom', severity: 'info', source: 'C4E2', resolved: false, detail: 'Strongest anchor heartbeat from vt-acb-03 (East entry, -54 dBm).' },
  { id: 'ev-4', time: 'Sep 19, 08:44:59 PM', title: 'Device session started', room: 'Lecture / auditorium', severity: 'info', source: 'D2A8', resolved: false, detail: 'Position stream stabilized under 1.0 m radius using 6 recent observations.' },
  { id: 'ev-5', time: 'Sep 19, 08:44:55 PM', title: 'Anchor sync check passed', room: 'West entry · vt-acb-01', severity: 'info', source: 'PI-01', resolved: false, detail: 'Channel 6 monitor interface healthy at 14.2 packets/sec.' },
  { id: 'ev-6', time: 'Sep 19, 08:44:51 PM', title: 'Anchor sync check passed', room: 'North classrooms · vt-acb-02', severity: 'info', source: 'PI-02', resolved: false, detail: 'Channel 11 monitor interface healthy at 16.8 packets/sec.' },
];

const ROOM_OCCUPANCY = [
  { name: 'Main circulation', count: 1, max: 4 },
  { name: 'West active-learning classroom', count: 1, max: 4 },
  { name: 'Central instructional classroom', count: 0, max: 4 },
  { name: 'Lecture / auditorium', count: 1, max: 4 },
  { name: 'Curved collaborative classroom', count: 1, max: 4 },
  { name: 'Open collaboration area', count: 0, max: 4 },
];

/** Exact coordinate transform from real Seuranta src/domain/coordinates.ts */
function mapToAssetXZ(xM: number, yM: number): [number, number] {
  return [xM - WIDTH_M / 2, -(yM - DEPTH_M / 2)];
}

/** Authentic Floor 1 architectural cutaway matching real Seuranta floorModelVisibility.ts */
function configureCutaway(scene: THREE.Object3D, view: FloorView) {
  const storyGroups = [
    [1, 'Floor_01'],
    [2, 'Floor_02'],
    [3, 'Floor_03'],
  ] as const;
  const exteriorGroups = ['Exterior', 'Windows', 'Doors'];

  const canonical = (parent: THREE.Object3D, name: string) =>
    parent.children.find(
      (c) => c.name === name || (c.name.startsWith(`${name}_`) && /^\d+$/.test(c.name.slice(name.length + 1)))
    );

  if (view === 'all' as unknown) return;
  if (view === 'building') return;

  for (const [fn, gn] of storyGroups) {
    const story = scene.getObjectByName(gn);
    if (!story) continue;
    if (fn !== 1) {
      story.removeFromParent();
      continue;
    }
    for (const ex of exteriorGroups) canonical(story, ex)?.removeFromParent();
    const slabs = canonical(story, 'Slabs');
    if (slabs) canonical(slabs, 'South_entrance_vestibule_slab')?.removeFromParent();
    canonical(story, 'Stairs')?.removeFromParent();
    const interior = canonical(story, 'Interior');
    const walls = interior && canonical(interior, 'Interior_interior_wall_high');
    if (walls) walls.scale.y = 0.28;
    const core = canonical(story, 'Core');
    const coreWalls = core && canonical(core, 'Core_interior_wall_medium');
    if (coreWalls) coreWalls.scale.y = 0.28;
  }
  scene.getObjectByName('Roof')?.removeFromParent();
}

function lerpPath(path: Array<[number, number]>, u: number): [number, number] {
  const n = path.length;
  const t = ((u % 1) + 1) % 1;
  const seg = t * n;
  const i = Math.floor(seg) % n;
  const f = seg - Math.floor(seg);
  const a = path[i];
  const b = path[(i + 1) % n];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

export default function SeurantaApp() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const masterSceneRef = useRef<THREE.Object3D | null>(null);
  const modelRootRef = useRef<THREE.Group | null>(null);
  const lastViewRef = useRef<FloorView>('floor1');

  const stateRef = useRef({
    view: 'floor1' as FloorView,
    selectedId: 'session-a7f3' as string | null,
    paused: false,
    showDevices: true,
    showAnchors: true,
    showRays: true,
    showUnc: true,
    showLabels: true,
    showOverlay: true,
    targetCam: { pos: new THREE.Vector3(-48, 88, 108), target: new THREE.Vector3(-2, 0.5, 1) },
    lerping: false,
  });

  const [page, setPage] = useState<NavPage>('map');
  const [view, setView] = useState<FloorView>('floor1');
  const [camPreset, setCamPreset] = useState<CamPreset>('overview');
  const [explorerTab, setExplorerTab] = useState<'entities' | 'layers'>('entities');
  const [selectedId, setSelectedId] = useState<string | null>('session-a7f3');
  const [mode, setMode] = useState<'live' | 'sim'>('live');
  const [paused, setPaused] = useState(false);
  const [showDevices, setShowDevices] = useState(true);
  const [showAnchors, setShowAnchors] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showUnc, setShowUnc] = useState(true);
  const [showRays, setShowRays] = useState(true);
  const [showOverlay, setShowOverlay] = useState(true);
  const [showQr, setShowQr] = useState(false);
  const [search, setSearch] = useState('');
  const [events, setEvents] = useState<SeEvent[]>(INITIAL_EVENTS);
  const [evFilter, setEvFilter] = useState<'all' | 'info' | 'warning' | 'critical'>('all');
  const [selectedEventId, setSelectedEventId] = useState<string>('ev-1');
  const [rev, setRev] = useState(504);
  const [devicePosM, setDevicePosM] = useState<Record<string, [number, number]>>(() =>
    Object.fromEntries(DEVICES.map((d) => [d.id, lerpPath(d.path, d.phase)]))
  );

  const selected = useMemo(
    () => (selectedId ? DEVICES.find((d) => d.id === selectedId) ?? null : null),
    [selectedId]
  );

  const filteredDevices = useMemo(
    () => DEVICES.filter((d) => `${d.label} ${d.zone}`.toLowerCase().includes(search.toLowerCase())),
    [search]
  );

  const filteredEvents = useMemo(
    () => events.filter((e) => (evFilter === 'all' || e.severity === evFilter) && `${e.title} ${e.room} ${e.source}`.toLowerCase().includes(search.toLowerCase())),
    [events, evFilter, search]
  );

  const selectedEvent = events.find((e) => e.id === selectedEventId) ?? null;

  useEffect(() => {
    stateRef.current.view = view;
    stateRef.current.selectedId = selectedId;
    stateRef.current.paused = paused;
    stateRef.current.showDevices = showDevices;
    stateRef.current.showAnchors = showAnchors;
    stateRef.current.showUnc = showUnc;
    stateRef.current.showRays = showRays;
    stateRef.current.showLabels = showLabels;
    stateRef.current.showOverlay = showOverlay;

    if (masterSceneRef.current && modelRootRef.current && lastViewRef.current !== view) {
      lastViewRef.current = view;
      const root = modelRootRef.current;
      while (root.children.length) root.remove(root.children[0]);
      const clone = masterSceneRef.current.clone(true);
      configureCutaway(clone, view);
      clone.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const m = o as THREE.Mesh;
          m.castShadow = true;
          m.receiveShadow = true;
          if (view === 'floor1' && /wall|core/i.test(m.name)) {
            const orig = m.material;
            if (orig instanceof THREE.MeshStandardMaterial) {
              const dark = orig.clone();
              dark.color.set('#3d4247');
              dark.roughness = 0.85;
              m.material = dark;
            }
          }
        }
      });
      root.add(clone);
    }
  }, [view, selectedId, paused, showDevices, showAnchors, showUnc, showRays, showLabels, showOverlay]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setRev((r) => r + 1), 1600);
    return () => window.clearInterval(id);
  }, [paused]);

  const moveCamera = (preset: CamPreset, focusId = selectedId ?? DEVICES[0].id) => {
    setCamPreset(preset);
    const s = stateRef.current;
    if (preset === 'overview') {
      s.targetCam = { pos: new THREE.Vector3(-48, 88, 108), target: new THREE.Vector3(-2, 0.5, 1) };
    } else if (preset === 'top') {
      s.targetCam = { pos: new THREE.Vector3(0, 128, 2), target: new THREE.Vector3(0, 0, 0) };
    } else {
      const dev = DEVICES.find((d) => d.id === focusId) ?? DEVICES[0];
      const [xm, ym] = devicePosM[dev.id] ?? lerpPath(dev.path, dev.phase);
      const [dx, dz] = mapToAssetXZ(xm, ym);
      s.targetCam = { pos: new THREE.Vector3(dx - 16, 22, dz + 24), target: new THREE.Vector3(dx, 1.0, dz) };
    }
    s.lerping = true;
  };

  useEffect(() => {
    if (page !== 'map' || !mountRef.current) return;
    const el = mountRef.current;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(34, Math.max(1, el.clientWidth) / Math.max(1, el.clientHeight), 0.5, 500);
    camera.position.set(-48, 88, 108);

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.minDistance = 16;
    controls.maxDistance = 185;
    controls.target.set(-2, 0.5, 1);
    controls.addEventListener('start', () => { stateRef.current.lerping = false; });

    // Authentic clean studio daylight over crisp white backdrop (matches real Seuranta screenshots!)
    scene.add(new THREE.HemisphereLight('#ffffff', '#c9cdd0', 1.25));
    const sun = new THREE.DirectionalLight('#fffdf8', 1.35);
    sun.position.set(52, 78, 44);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -64;
    sun.shadow.camera.right = 64;
    sun.shadow.camera.top = 48;
    sun.shadow.camera.bottom = -48;
    scene.add(sun);

    // Subtle crisp architectural ground pad underneath building (just like real Seuranta screenshots!)
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(92, 0.14, 62),
      new THREE.MeshStandardMaterial({ color: '#d7d9dc', roughness: 0.96, metalness: 0 })
    );
    pad.position.set(0, -0.35, -1.5);
    pad.receiveShadow = true;
    scene.add(pad);

    const modelRoot = new THREE.Group();
    modelRootRef.current = modelRoot;
    scene.add(modelRoot);

    const mountModel = (master: THREE.Object3D, targetView: FloorView) => {
      while (modelRoot.children.length) modelRoot.remove(modelRoot.children[0]);
      const clone = master.clone(true);
      configureCutaway(clone, targetView);
      clone.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const m = o as THREE.Mesh;
          m.castShadow = true;
          m.receiveShadow = true;
          if (targetView === 'floor1' && /wall|core/i.test(m.name)) {
            const orig = m.material;
            if (orig instanceof THREE.MeshStandardMaterial) {
              const dark = orig.clone();
              dark.color.set('#3d4247');
              dark.roughness = 0.85;
              m.material = dark;
            }
          }
        }
      });
      modelRoot.add(clone);
      lastViewRef.current = targetView;
    };

    if (masterSceneRef.current) {
      mountModel(masterSceneRef.current, stateRef.current.view);
    } else {
      new GLTFLoader().load('/models/vt-academic-classroom.glb', (gltf) => {
        // Darken overly bright exterior/wall shades slightly to match the high-contrast slate look of Seuranta screenshots
        gltf.scene.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) {
            const mesh = o as THREE.Mesh;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((mat) => {
              if (mat instanceof THREE.MeshStandardMaterial) {
                mat.side = THREE.DoubleSide;
              }
            });
          }
        });
        masterSceneRef.current = gltf.scene;
        mountModel(gltf.scene, stateRef.current.view);
      });
    }

    // Subtle translucent teal floor overlay from real Seuranta
    const overlay = new THREE.Mesh(
      new THREE.PlaneGeometry(WIDTH_M * 0.94, DEPTH_M * 0.84),
      new THREE.MeshBasicMaterial({ color: '#d7e6e4', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
    );
    overlay.rotation.x = -Math.PI / 2;
    overlay.position.set(0, 0.25, -1.8);
    scene.add(overlay);

    // 4 Real Raspberry Pi Anchors at exact roomModel.ts coordinates
    const anchorObjs = ANCHORS.map((a) => {
      const [ax, az] = mapToAssetXZ(a.xM, a.yM);
      const g = new THREE.Group();
      g.position.set(ax, 0.35, az);
      const diamond = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 1.05, 1.15),
        new THREE.MeshStandardMaterial({ color: '#1e8a4a', roughness: 0.42 })
      );
      diamond.rotation.y = Math.PI / 4;
      diamond.position.y = 0.85;
      diamond.renderOrder = 16;
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.32, 0.54),
        new THREE.MeshStandardMaterial({ color: '#f8fbfa', roughness: 0.5 })
      );
      cap.rotation.y = Math.PI / 4;
      cap.position.y = 1.5;
      cap.renderOrder = 17;
      g.add(diamond, cap);
      scene.add(g);
      return { a, x: ax, z: az, g };
    });

    // 4 Connected Live Devices (clean crisp dots + accuracy radius discs like real Seuranta!)
    const devObjs = DEVICES.map((d) => {
      const g = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 22, 18),
        new THREE.MeshBasicMaterial({ color: d.color, depthTest: false, depthWrite: false })
      );
      sphere.position.y = 1.1;
      sphere.renderOrder = 22;

      const selectRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.16, 12, 36),
        new THREE.MeshBasicMaterial({ color: '#1e8a4a', depthTest: false, depthWrite: false })
      );
      selectRing.rotation.x = Math.PI / 2;
      selectRing.position.y = 1.0;
      selectRing.renderOrder = 21;

      const uncDisc = new THREE.Mesh(
        new THREE.CircleGeometry(Math.max(2.6, d.errM * 4.5), 40),
        new THREE.MeshBasicMaterial({ color: '#151515', transparent: true, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide })
      );
      uncDisc.rotation.x = -Math.PI / 2;
      uncDisc.position.y = 0.32;

      g.add(sphere, selectRing, uncDisc);
      scene.add(g);
      return { spec: d, group: g, selectRing, uncDisc };
    });

    const rayGeo = new THREE.BufferGeometry().setFromPoints(
      anchorObjs.flatMap(() => [new THREE.Vector3(), new THREE.Vector3()])
    );
    const rayLine = new THREE.LineSegments(
      rayGeo,
      new THREE.LineBasicMaterial({ color: '#1e8a4a', transparent: true, opacity: 0.45, depthTest: false })
    );
    rayLine.renderOrder = 14;
    scene.add(rayLine);

    const onResize = () => {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const proj = new THREE.Vector3();
    let rafId = 0;
    let elapsedSim = 0;
    let lastNow = performance.now();
    let lastUi = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - lastNow) / 1000);
      lastNow = now;
      const st = stateRef.current;
      if (!st.paused) elapsedSim += dt;

      overlay.visible = st.showOverlay && st.view === 'floor1';
      anchorObjs.forEach((o) => { o.g.visible = st.showAnchors; });

      if (st.lerping) {
        camera.position.lerp(st.targetCam.pos, 0.085);
        controls.target.lerp(st.targetCam.target, 0.085);
        if (camera.position.distanceTo(st.targetCam.pos) < 0.25) st.lerping = false;
      }
      controls.update();

      const nextPos: Record<string, [number, number]> = {};
      const selPos = new THREE.Vector3();
      let hasSel = false;
      for (const obj of devObjs) {
        const u = obj.spec.phase + elapsedSim * obj.spec.speed * 0.22;
        const [xm, ym] = lerpPath(obj.spec.path, u);
        const [x, z] = mapToAssetXZ(xm, ym);
        obj.group.visible = st.showDevices && st.view === 'floor1';
        obj.group.position.set(x, 0, z);
        const isSel = obj.spec.id === st.selectedId;
        obj.selectRing.visible = isSel;
        obj.uncDisc.visible = st.showUnc && isSel;
        nextPos[obj.spec.id] = [xm, ym];
        if (isSel) { selPos.set(x, 1.1, z); hasSel = true; }
      }

      rayLine.visible = st.showRays && st.showAnchors && st.showDevices && st.view === 'floor1' && hasSel;
      if (hasSel) {
        const arr = rayGeo.attributes.position.array as Float32Array;
        anchorObjs.forEach((o, i) => {
          arr[i * 6] = o.x; arr[i * 6 + 1] = 1.25; arr[i * 6 + 2] = o.z;
          arr[i * 6 + 3] = selPos.x; arr[i * 6 + 4] = selPos.y; arr[i * 6 + 5] = selPos.z;
        });
        rayGeo.attributes.position.needsUpdate = true;
      }

      if (now - lastUi > 400 && !st.paused) {
        lastUi = now;
        setDevicePosM(nextPos);
      }

      const cw = el.clientWidth;
      const ch = el.clientHeight;
      const place = (key: string, world: THREE.Vector3, visible: boolean) => {
        const node = labelsRef.current[key];
        if (!node) return;
        if (!visible || !st.showLabels) { node.style.opacity = '0'; return; }
        proj.copy(world).project(camera);
        if (proj.z > 1) { node.style.opacity = '0'; return; }
        node.style.opacity = '1';
        node.style.transform = `translate(-50%, -100%) translate(${((proj.x * 0.5 + 0.5) * cw).toFixed(1)}px, ${((-proj.y * 0.5 + 0.5) * ch).toFixed(1)}px)`;
      };

      for (const o of anchorObjs) place(o.a.id, new THREE.Vector3(o.x, st.view === 'building' ? 14 : 3.2, o.z), st.showAnchors);
      for (const d of devObjs) place(d.spec.id, new THREE.Vector3(d.group.position.x, 2.75, d.group.position.z), st.showDevices && d.spec.id === st.selectedId && st.view === 'floor1');

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [page]);

  const selXY = selected ? devicePosM[selected.id] ?? lerpPath(selected.path, selected.phase) : [18.59, 28.65];
  const unresolvedCount = events.filter((e) => !e.resolved).length;
  const resolvedCount = events.length - unresolvedCount;
  const breadcrumb = page === 'map' ? 'Floor 1' : page === 'reports' ? 'Floor 1 / Reports' : page === 'events' ? 'Floor 1 / Events' : 'Floor 1 / Devices';

  return (
    <div className="se-shell">
      {/* Authentic Seuranta Left Navigation Rail */}
      <aside className="se-nav">
        <div className="se-brand">
          <img src="/assets/seuranta-logo.png" alt="Seuranta Spatial Operations" />
        </div>

        <div className="se-nav-cap">TRACKING</div>
        <nav className="se-nav-list" aria-label="Primary navigation">
          <button type="button" className={`se-nav-item${page === 'map' ? ' is-active' : ''}`} onClick={() => setPage('map')}>
            <span className="se-ico-ring" /> Live map
          </button>
          <button type="button" className={`se-nav-item${page === 'devices' ? ' is-active' : ''}`} onClick={() => setPage('devices')}>
            <span className="se-ico-dot" /> Devices
          </button>
          <button type="button" className={`se-nav-item${page === 'events' ? ' is-active' : ''}`} onClick={() => setPage('events')}>
            <span className="se-ico-sq" /> Events
          </button>
          <button type="button" className={`se-nav-item${page === 'reports' ? ' is-active' : ''}`} onClick={() => setPage('reports')}>
            <span className="se-ico-doc" /> Reports
          </button>
        </nav>

        <div className="se-nav-div" />

        <div className="se-nav-mode">
          <div className="se-mode-title">
            <i className={`se-status-dot${mode === 'live' ? ' is-live' : ''}`} />
            <span>{mode === 'live' ? 'Live' : 'Simulation'}</span>
          </div>
          <small>VT first-floor walkthrough</small>
          <div className="se-mode-btns">
            <button type="button" className={mode === 'sim' ? 'is-on' : ''} onClick={() => setMode('sim')}>Demo</button>
            <button type="button" className={mode === 'live' ? 'is-on' : ''} onClick={() => setMode('live')}>Live</button>
          </div>
        </div>

        <button type="button" className="se-setup-btn" onClick={() => setShowQr((q) => !q)}>
          Connect device <span>›</span>
        </button>

        <div className="se-nav-foot">
          <div className="se-privacy">Anonymous IDs only</div>
          <div className="se-profile">
            <span className="se-avatar">VT</span>
            <div>
              <strong>VT ACB · Floor 1</strong>
              <span>Local workspace</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="se-content">
        <header className="se-topbar">
          <div className="se-context">
            <div className="se-context-name">
              <strong>VT Academic Classroom Building</strong>
              <span>/ {breadcrumb}</span>
            </div>
            <div className="se-context-sub">
              <i className={`se-status-dot${mode === 'live' ? ' is-live' : ''}`} />
              <span><strong>{mode === 'live' ? 'Live' : 'Simulation'}</strong> · UI showcase · 4 demo devices</span>
            </div>
          </div>

          <div className="se-metrics">
            <div><span>Tracked devices</span><strong>{DEVICES.length}</strong></div>
            <div><span>Anchors online</span><strong>4 / 4</strong></div>
            <div><span>Average confidence</span><strong>92%</strong></div>
          </div>

          <div className="se-switch" role="group" aria-label="Feed mode">
            <button type="button" className={mode === 'sim' ? 'is-on' : ''} onClick={() => setMode('sim')}>Simulation</button>
            <button type="button" className={mode === 'live' ? 'is-on' : ''} onClick={() => setMode('live')}>Live</button>
          </div>

          <button type="button" className="se-refresh" onClick={() => setRev((r) => r + 1)}>
            Refresh
          </button>
        </header>

        {page === 'map' && (
          <div className="se-grid">
            {/* Explorer Panel */}
            <aside className="se-explorer">
              <div className="se-tabs">
                <button type="button" className={explorerTab === 'entities' ? 'is-active' : ''} onClick={() => setExplorerTab('entities')}>
                  Entities
                </button>
                <button type="button" className={explorerTab === 'layers' ? 'is-active' : ''} onClick={() => setExplorerTab('layers')}>
                  Map layers
                </button>
              </div>

              {explorerTab === 'entities' ? (
                <>
                  <input
                    className="se-search"
                    type="search"
                    placeholder="Search devices..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <div className="se-sec-head">
                    <span>Devices <strong>{filteredDevices.length}</strong></span>
                  </div>
                  <div className="se-list">
                    {filteredDevices.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        className={`se-row${d.id === selectedId ? ' is-selected' : ''}`}
                        onClick={() => {
                          setSelectedId(d.id);
                          if (camPreset === 'focus') moveCamera('focus', d.id);
                        }}
                      >
                        <span className="se-ent-dot" style={{ background: d.color }} />
                        <span className="se-row-copy">
                          <strong>{d.label}</strong>
                          <small>Last seen {d.lastSeen}</small>
                        </span>
                        <em>{d.conf}%</em>
                      </button>
                    ))}
                  </div>

                  <div className="se-anchors-sec">
                    <div className="se-sec-head">
                      <span>Anchors <strong>4</strong></span>
                    </div>
                    {ANCHORS.map((a, i) => (
                      <div key={a.id} className="se-anchor-row">
                        <span className="se-glyph" />
                        <span className="se-row-copy">
                          <strong>{a.label}</strong>
                          <small>{a.id} · {a.ch}</small>
                        </span>
                        <span className="se-dbm">{selected ? `${selected.rssi[i]} dBm` : 'online'}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="se-toggles">
                  {[
                    ['Devices', showDevices, setShowDevices],
                    ['Anchors', showAnchors, setShowAnchors],
                    ['Labels', showLabels, setShowLabels],
                    ['Uncertainty', showUnc, setShowUnc],
                    ['RSSI rays', showRays, setShowRays],
                    ['Floor overlay', showOverlay, setShowOverlay],
                  ].map(([lbl, checked, setter]) => (
                    <label key={lbl as string} className="se-toggle">
                      <span>{lbl as string}</span>
                      <input
                        type="checkbox"
                        checked={checked as boolean}
                        onChange={(e) => (setter as (v: boolean) => void)(e.target.checked)}
                      />
                      <i />
                    </label>
                  ))}
                </div>
              )}
            </aside>

            {/* Center 3D Map Viewport */}
            <main className="se-map">
              <div className="se-map-head">
                <div>
                  <h1>Virginia Tech · Academic Classroom Building</h1>
                  <span>{view === 'floor1' ? 'Floor 1' : 'Building exterior'} · {mode === 'live' ? 'live' : 'simulation'} · 4 connected devices · 4 Pi anchors</span>
                </div>
                <div className="se-rev">Revision {rev} · just now</div>
              </div>

              {showQr && (
                <div className="se-qr-banner">
                  <div>
                    <div className="se-qr-head"><strong>Connect device</strong> <span>LIVE</span></div>
                    <p>Scan to join this Floor 1 deployment with anonymous session tracking.</p>
                    <code>seuranta.local/tracker/vt-acb-floor1</code>
                  </div>
                  <div className="se-qr-right">
                    <div className="se-qr-grid" aria-hidden="true">
                      {Array.from({ length: 49 }).map((_, idx) => (
                        <span key={idx} className={(idx * 7 + (idx % 5) * 3) % 2 === 0 || idx === 0 || idx === 6 || idx === 42 ? 'on' : ''} />
                      ))}
                    </div>
                    <button type="button" className="se-x" aria-label="Close connect banner" onClick={() => setShowQr(false)}>×</button>
                  </div>
                </div>
              )}

              <div className="se-stage">
                <div ref={mountRef} className="se-canvas" />

                <div className="se-labels" aria-hidden="true">
                  {ANCHORS.map((a) => (
                    <div key={a.id} ref={(el) => { labelsRef.current[a.id] = el; }} className="se-tag-anchor">
                      <i /> <strong>{a.label}</strong> <small>online</small>
                    </div>
                  ))}
                  {DEVICES.map((d) => (
                    <div
                      key={d.id}
                      ref={(el) => { labelsRef.current[d.id] = el; }}
                      className="se-callout-card"
                    >
                      <strong>{d.label}</strong>
                      <small>{mode === 'live' ? 'Live' : 'Simulation'} · {d.conf}% confidence · {d.errM.toFixed(2)} m radius</small>
                    </div>
                  ))}
                </div>

                <div className="se-toolbar">
                  <button type="button" className={view === 'building' ? 'is-active' : ''} onClick={() => setView('building')}>Building</button>
                  <button type="button" className={view === 'floor1' ? 'is-active' : ''} onClick={() => setView('floor1')}>Floor 1</button>
                  <span className="se-tb-div" />
                  <button type="button" className={camPreset === 'overview' ? 'is-active' : ''} onClick={() => moveCamera('overview')}>Overview</button>
                  <button type="button" className={camPreset === 'top' ? 'is-active' : ''} onClick={() => moveCamera('top')}>Top</button>
                  <button type="button" className={camPreset === 'focus' ? 'is-active' : ''} onClick={() => moveCamera('focus')}>Focus</button>
                  <button type="button" onClick={() => { setView('floor1'); moveCamera('overview'); }}>Reset</button>
                </div>

                <div className="se-help">Drag to orbit or pan · scroll to zoom</div>
                <div className="se-legend">
                  <span><i className="leg-dot" /> Devices</span>
                  <span><i className="leg-dia" /> Anchors</span>
                  <span><i className="leg-ring" /> Uncertainty radius</span>
                </div>
              </div>
            </main>

            {/* Right Detail Panel — matches real Seuranta dense telemetry table */}
            <aside className="se-detail">
              {selected ? (
                <>
                  <div className="se-detail-head">
                    <div>
                      <h2>{selected.label}</h2>
                      <p>Anonymous device · {selected.id}</p>
                    </div>
                    <button type="button" className="se-x" aria-label="Close device details" onClick={() => setSelectedId(null)}>×</button>
                  </div>
                  <div className="se-detail-body">
                    <div className="se-callout">
                      <i className="se-status-dot is-live" />
                      <span>Online · {mode === 'live' ? 'Live' : 'Simulation'}</span>
                    </div>
                    <dl className="se-dl-dense">
                      <div><dt>Anonymous session ID</dt><dd>{selected.id}</dd></div>
                      <div><dt>Position update ID</dt><dd>{selected.id}-{selected.seq}</dd></div>
                      <div><dt>Status</dt><dd>online</dd></div>
                      <div><dt>Mode</dt><dd>{mode === 'live' ? 'LIVE' : 'SIMULATION'}</dd></div>
                      <div><dt>Live floor position (X, Y)</dt><dd>{selXY[0].toFixed(2)} m, {selXY[1].toFixed(2)} m</dd></div>
                      <div><dt>Raw floor position</dt><dd>{(selXY[0] + 0.11).toFixed(2)} m, {(selXY[1] + 0.12).toFixed(2)} m</dd></div>
                      <div><dt>Accuracy radius</dt><dd>{selected.errM.toFixed(2)} m</dd></div>
                      <div><dt>Confidence</dt><dd>{selected.conf}%</dd></div>
                      <div><dt>Zone / room</dt><dd>{selected.zone}</dd></div>
                      <div><dt>Smoothing method</dt><dd>EMA</dd></div>
                      <div><dt>Anchors used</dt><dd>vt-acb-01..04</dd></div>
                      <div><dt>Observation count</dt><dd>{selected.obsCount}</dd></div>
                      <div><dt>Update sequence</dt><dd>{selected.seq + (rev - 504)}</dd></div>
                      <div><dt>Building ID</dt><dd>vt-acb</dd></div>
                      <div><dt>Floor ID</dt><dd>floor-1</dd></div>
                    </dl>
                  </div>
                </>
              ) : (
                <>
                  <div className="se-detail-head">
                    <div>
                      <h2>Floor status</h2>
                      <p>Reference-derived first-floor model</p>
                    </div>
                  </div>
                  <div className="se-detail-body">
                    <div className="se-floor-card">
                      <strong>Academic Classroom Building · Floor 1</strong>
                      <span>76.9 m × 44.6 m estimated footprint</span>
                    </div>
                    <div className="se-callout">
                      <i className="se-status-dot is-live" />
                      <span>{mode === 'live' ? 'Live Ready' : 'Simulation Ready'}</span>
                    </div>
                    <h3>Recent events</h3>
                    <div className="se-events">
                      {events.slice(0, 4).map((e) => (
                        <div key={e.id} className="se-ev">
                          <i />
                          <span className="se-ev-t">{e.time.replace('Sep 19, ', '')}</span>
                          <span>{e.title} · {e.room}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="se-controls">
                <div className="se-ctrl-head">
                  <strong>Stream controls</strong>
                  <span className="se-live-tag">{mode === 'live' ? 'LIVE' : 'SIM'}</span>
                </div>
                <div className="se-ctrl-btns">
                  <button type="button" className="is-primary" onClick={() => setPaused((p) => !p)}>
                    {paused ? 'Resume' : 'Pause'}
                  </button>
                  <button type="button" onClick={() => { setView('floor1'); moveCamera('overview'); }}>
                    Reset view
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {page === 'reports' && (
          <main className="se-ops-page">
            <div className="se-ops-strip">
              <div><span>Rooms assigned</span><strong>4 assigned · 0 unassigned</strong></div>
              <div><span>Accuracy basis</span><strong>RSSI confidence · EMA</strong></div>
              <div><span>Event window</span><strong>{events.length} events logged</strong></div>
              <div><span>Review state</span><strong>{resolvedCount} resolved locally</strong></div>
            </div>

            <div className="se-reports-grid">
              <section className="se-card">
                <h2>Current room occupancy</h2>
                <p className="se-card-sub">Anonymous devices by reported zone · counts, not people or capacity</p>
                <div className="se-bars">
                  {ROOM_OCCUPANCY.map((r) => (
                    <div key={r.name} className="se-bar-row">
                      <span>{r.name}</span>
                      <div className="se-bar-track"><b style={{ width: `${(r.count / r.max) * 100}%` }} /></div>
                      <strong>{r.count}</strong>
                    </div>
                  ))}
                </div>
              </section>

              <section className="se-card">
                <h2>Position health</h2>
                <p className="se-card-sub">Current records · snapshot telemetry</p>
                <div className="se-kv-list">
                  <div><span>Online</span><strong>{DEVICES.length}</strong></div>
                  <div><span>Degraded</span><strong>0</strong></div>
                  <div><span>Offline / stale</span><strong>0</strong></div>
                </div>
              </section>

              <section className="se-card">
                <h2>Planned anchors</h2>
                <p className="se-card-sub">Configuration and heartbeats used by the map</p>
                <div className="se-anchor-list">
                  {ANCHORS.map((a) => (
                    <div key={a.id} className="se-rep-anchor">
                      <div>
                        <strong>{a.label}</strong>
                        <small>{a.id} · {a.xM.toFixed(1)}, {a.yM.toFixed(1)} m</small>
                      </div>
                      <span className="se-pill-online"><i /> Online</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="se-card">
                <h2>Event summary</h2>
                <p className="se-card-sub">Severity comes from each event, not device state</p>
                <div className="se-ev-sum">
                  <div><span className="se-pill-crit"><i /> Critical</span><strong>0</strong></div>
                  <div><span className="se-pill-warn"><i /> Warning</span><strong>0</strong></div>
                  <div><span className="se-pill-info"><i /> Info</span><strong>{events.length}</strong></div>
                </div>
              </section>
            </div>
          </main>
        )}

        {page === 'events' && (
          <main className="se-ops-page">
            <div className="se-ops-head">
              <h1>Events</h1>
              <p>Review the current event window. Resolve is a local acknowledgment kept while navigating this workspace.</p>
            </div>

            <div className="se-ops-kpis">
              <div className="se-kpi"><span>Events in window</span><strong>{events.length}</strong><small>Records in snapshot</small></div>
              <div className="se-kpi"><span>Warnings</span><strong>0</strong><small>By reported confidence</small></div>
              <div className="se-kpi"><span>Resolved locally</span><strong>{resolvedCount}</strong><small>Demo acknowledgments</small></div>
              <div className="se-kpi"><span>Unreviewed</span><strong>{unresolvedCount}</strong><small>Not necessarily an alert</small></div>
            </div>

            <div className="se-filter-bar">
              {(['all', 'critical', 'warning', 'info'] as const).map((k) => (
                <button key={k} type="button" className={evFilter === k ? 'is-on' : ''} onClick={() => setEvFilter(k)}>
                  {k === 'all' ? `All events (${events.length})` : k === 'info' ? `Info (${events.length})` : `${k[0].toUpperCase() + k.slice(1)} (0)`}
                </button>
              ))}
            </div>

            <div className="se-ev-grid">
              <div className="se-card se-table-wrap">
                <table className="se-table">
                  <thead><tr><th>TIME</th><th>EVENT / ROOM</th><th>SEVERITY</th><th>SOURCE</th><th>REVIEW</th></tr></thead>
                  <tbody>
                    {filteredEvents.map((e) => (
                      <tr key={e.id} className={e.id === selectedEventId ? 'is-sel' : ''} onClick={() => setSelectedEventId(e.id)}>
                        <td className="se-mono">{e.time}</td>
                        <td><strong>{e.title}</strong><small>{e.room}</small></td>
                        <td><span className="se-pill-info"><i /> Info</span></td>
                        <td className="se-mono">{e.source}</td>
                        <td><span className={e.resolved ? 'se-pill-res' : 'se-pill-online'}><i /> {e.resolved ? 'Resolved' : 'Active'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="se-card se-ev-detail">
                {selectedEvent ? (
                  <>
                    <h3>{selectedEvent.title}</h3>
                    <p className="se-card-sub">{selectedEvent.time} · {selectedEvent.room}</p>
                    <p className="se-ev-desc">{selectedEvent.detail}</p>
                    <button
                      type="button"
                      className="se-refresh"
                      onClick={() => setEvents((prev) => prev.map((ev) => (ev.id === selectedEvent.id ? { ...ev, resolved: !ev.resolved } : ev)))}
                    >
                      {selectedEvent.resolved ? 'Reopen locally' : 'Resolve locally'}
                    </button>
                  </>
                ) : (
                  <p className="se-card-sub">Select an event to inspect its source.</p>
                )}
              </div>
            </div>
          </main>
        )}

        {page === 'devices' && (
          <main className="se-ops-page">
            <div className="se-ops-head">
              <h1>Devices</h1>
              <p>Anonymous sessions actively triangulated across 4 Raspberry Pi anchors on Floor 1.</p>
            </div>
            <div className="se-card se-table-wrap">
              <table className="se-table">
                <thead><tr><th>SESSION</th><th>ZONE / ROOM</th><th>CONFIDENCE</th><th>RADIUS</th><th>OBSERVATIONS</th><th>STATUS</th></tr></thead>
                <tbody>
                  {DEVICES.map((d) => (
                    <tr key={d.id} onClick={() => { setSelectedId(d.id); setPage('map'); }}>
                      <td><strong>{d.label}</strong><small>{d.id}</small></td>
                      <td>{d.zone}</td>
                      <td className="se-mono">{d.conf}%</td>
                      <td className="se-mono">{d.errM.toFixed(2)} m</td>
                      <td className="se-mono">{d.obsCount}</td>
                      <td><span className="se-pill-online"><i /> Online</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
