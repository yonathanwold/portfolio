import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type VoxelCropId =
  | 'sweet-potato'
  | 'amaranth'
  | 'cowpea'
  | 'mung-bean'
  | 'pearl-millet'
  | 'radish';

interface Voxel {
  x: number;
  y: number;
  z: number;
  c: number;
}

function addBox(
  list: Voxel[],
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  colors: number[],
  jitter = 0
) {
  for (let x = x0; x <= x1; x += 1) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        const hash = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + jitter) * 43758.5453);
        const col = colors[Math.floor((hash % 1) * colors.length)];
        list.push({ x, y, z, c: col });
      }
    }
  }
}

function addSoilBed(list: Voxel[], half = 4, grassTufts = true) {
  // Deep subsoil layer
  addBox(list, -half, -2, -half, half, -2, half, [0x3d2a1d, 0x453021, 0x362418], 1);
  // Rich top loam layer (slightly inset corners for organic silhouette)
  for (let x = -half; x <= half; x += 1) {
    for (let z = -half; z <= half; z += 1) {
      const corner = Math.abs(x) === half && Math.abs(z) === half;
      if (corner) continue;
      const hash = Math.abs(Math.sin(x * 17.1 + z * 29.7) * 43758.5453) % 1;
      list.push({ x, y: -1, z, c: hash > 0.65 ? 0x61422c : hash > 0.3 ? 0x543825 : 0x4a301f });
      if (hash > 0.86 && (Math.abs(x) >= 2 || Math.abs(z) >= 2)) {
        list.push({ x, y: 0, z, c: 0x73523a });
      }
    }
  }
  if (grassTufts) {
    const tufts: Array<[number, number, number]> = [
      [-3, 0, -2], [-3, 0, 2], [3, 0, -3], [2, 0, 3], [-1, 0, -3],
    ];
    for (const [tx, ty, tz] of tufts) {
      list.push({ x: tx, y: ty, z: tz, c: 0x4e8c45 });
      if ((tx + tz) % 2 === 0) list.push({ x: tx, y: ty + 1, z: tz, c: 0x68ab58 });
    }
  }
}

function buildCropVoxels(crop: VoxelCropId): Voxel[] {
  const v: Voxel[] = [];

  if (crop === 'sweet-potato') {
    addSoilBed(v, 4, true);
    // Plump curved terracotta-rose sweet potato tuber resting half-submerged in soil
    const skin = [0xc85d44, 0xba513b, 0xd46c50, 0xab4836];
    const flesh = [0xe88f54, 0xdd7c42];
    const pick = (x: number, y: number, z: number) =>
      skin[Math.abs((x * 7 + y * 13 + z * 19)) % skin.length];

    for (let x = -3; x <= 2; x += 1) {
      const cy = x < -1 ? 1.0 : x > 1 ? 1.2 : 1.5;
      const cz = Math.sin(x * 0.65) * 0.7;
      const rad = x === -3 || x === 2 ? 1.05 : x === -2 ? 1.5 : 1.85;
      for (let y = 0; y <= 4; y += 1) {
        for (let z = -3; z <= 3; z += 1) {
          const d = Math.hypot((y - cy) * 1.08, z - cz);
          if (d <= rad) {
            // One sliced corner peeking warm orange flesh for unmistakable sweet potato look
            const isCut = x === 2 && y >= 1 && z >= 0;
            v.push({ x, y, z, c: isCut ? flesh[(y + z) % flesh.length] : pick(x, y, z) });
          }
        }
      }
    }
    // Tapered root tip
    v.push({ x: -4, y: 0, z: 0, c: 0x993e2e });
    v.push({ x: -4, y: 1, z: -1, c: 0xb04938 });
    v.push({ x: 3, y: 1, z: 1, c: 0xc25840 });

    // Root tendrils
    v.push({ x: -1, y: 0, z: 2, c: 0xd6b07c });
    v.push({ x: 0, y: 0, z: -2, c: 0xcfa46b });

    // Sprouting heart-leaf vines rising from crown
    const vineStems: Array<[number, number, number]> = [
      [0, 3, 0], [0, 4, 0], [1, 4, 0], [-1, 4, 1], [-1, 5, 1],
      [1, 5, -1], [0, 5, 0], [2, 4, -1], [-2, 4, 1],
    ];
    for (const [x, y, z] of vineStems) v.push({ x, y, z, c: 0x4b7d3b });

    const leaves: Array<[number, number, number, number]> = [
      [0, 6, 0, 0x74c786], [1, 6, 0, 0x5ca862], [-1, 6, 0, 0x62b46a],
      [0, 6, 1, 0x7fd491], [0, 6, -1, 0x4e9954],
      [-2, 5, 1, 0x68ba70], [-2, 5, 2, 0x7bd18c], [-3, 5, 1, 0x54a15a],
      [2, 5, -1, 0x74c786], [3, 5, -1, 0x5ea965], [2, 5, -2, 0x83d693],
      [1, 6, 1, 0x6bb872], [-1, 5, 2, 0x4c9350], [1, 5, -2, 0x58a35d],
      [0, 7, 0, 0x8ee09c],
    ];
    for (const [x, y, z, c] of leaves) v.push({ x, y, z, c });
    return v;
  }

  if (crop === 'amaranth') {
    addSoilBed(v, 4, false);
    // Dense crimson-emerald leafy rosette (signature emergency green!)
    addBox(v, 0, 0, 0, 0, 4, 0, [0x6e9c4a, 0x9b3754]);
    const petals: Array<[number, number, number, number]> = [
      // Lower wide emerald leaves
      [1, 1, 0, 0x3f8f4f], [2, 1, 0, 0x4aa35a], [2, 2, 1, 0x58b86a], [3, 2, 0, 0x4aa35a],
      [-1, 1, 0, 0x3f8f4f], [-2, 1, 0, 0x4aa35a], [-2, 2, -1, 0x58b86a], [-3, 2, 0, 0x459955],
      [0, 1, 1, 0x3f8f4f], [0, 1, 2, 0x4aa35a], [1, 2, 2, 0x5ec771], [0, 2, 3, 0x4ba65d],
      [0, 1, -1, 0x3f8f4f], [0, 1, -2, 0x4aa35a], [-1, 2, -2, 0x5ec771], [0, 2, -3, 0x4aa35a],
      [1, 2, 1, 0x57b569], [-1, 2, 1, 0x4ca35d], [1, 2, -1, 0x4ca35d], [-1, 2, -1, 0x57b569],
      // Mid magenta-veined ruffled crown
      [1, 3, 0, 0x8d3b5e], [2, 3, 1, 0xb84c73], [-1, 3, 0, 0x8d3b5e], [-2, 3, -1, 0xb84c73],
      [0, 3, 1, 0x9c4066], [0, 3, -1, 0x9c4066], [1, 3, 1, 0x6ec27d], [-1, 3, -1, 0x6ec27d],
      // Tall ruby plume tip
      [0, 4, 0, 0xb83b64], [0, 5, 0, 0xd44b78], [1, 5, 0, 0x9e3256], [-1, 5, 0, 0x9e3256],
      [0, 5, 1, 0xc9426e], [0, 6, 0, 0xe8618e], [0, 7, 0, 0xf285a8],
      [1, 4, -1, 0x70c782], [-1, 4, 1, 0x70c782],
    ];
    for (const [x, y, z, c] of petals) v.push({ x, y, z, c });
    return v;
  }

  if (crop === 'radish') {
    addSoilBed(v, 4, true);
    // Crisp ruby-red bulb half submerged + white taproot bottom + spiky green top
    const reds = [0xc93544, 0xdc4454, 0xb82b39, 0xe85a68];
    for (let x = -2; x <= 2; x += 1) {
      for (let y = 0; y <= 3; y += 1) {
        for (let z = -2; z <= 2; z += 1) {
          const d = Math.hypot(x, (y - 1.5) * 1.1, z);
          if (d <= 2.15) {
            const isBase = y === 0 && Math.hypot(x, z) <= 1.2;
            v.push({ x, y, z, c: isBase ? 0xf2ede4 : reds[Math.abs(x * 3 + y * 5 + z * 7) % reds.length] });
          }
        }
      }
    }
    // White root shoulder highlights
    v.push({ x: 1, y: 0, z: 0, c: 0xf4efe8 });
    v.push({ x: 0, y: 0, z: 1, c: 0xe6dfd3 });
    // Leafy green stems & splayed crown
    const greens: Array<[number, number, number, number]> = [
      [0, 4, 0, 0x4ca154], [1, 5, 0, 0x62bd68], [2, 6, 0, 0x76d17c], [2, 7, 1, 0x8ae08f],
      [-1, 5, 0, 0x5ab060], [-2, 6, 0, 0x70c976], [-2, 6, -1, 0x57ab5e],
      [0, 5, 1, 0x62bd68], [0, 6, 2, 0x78d17e], [1, 6, 2, 0x60b866],
      [0, 5, -1, 0x4e9e56], [0, 6, -2, 0x68bf6e], [-1, 7, -1, 0x82d987],
      [0, 5, 0, 0x52a85a], [0, 6, 0, 0x6bc471],
    ];
    for (const [x, y, z, c] of greens) v.push({ x, y, z, c });
    return v;
  }

  if (crop === 'cowpea') {
    addSoilBed(v, 4, true);
    // Upright nitrogen-fixing stem + hanging pale-lime seed pods + trifoliate canopy
    for (let y = 0; y <= 5; y += 1) v.push({ x: 0, y, z: 0, c: 0x4a7f3a });
    // Wooden stake
    for (let y = 0; y <= 6; y += 1) v.push({ x: -1, y, z: -1, c: 0x8c6d46 });
    const canopy: Array<[number, number, number, number]> = [
      [1, 4, 0, 0x56ab59], [2, 4, 0, 0x6dc26f], [1, 4, 1, 0x4d9e50],
      [-1, 5, 1, 0x66ba68], [-2, 5, 1, 0x7cd17e], [0, 5, 1, 0x58ad5b],
      [0, 6, 0, 0x74c786], [1, 6, -1, 0x5bb05e], [-1, 6, 0, 0x6dc26f], [0, 6, 1, 0x86db96],
      [1, 5, -1, 0x509f53], [-2, 4, 0, 0x5eb361],
    ];
    for (const [x, y, z, c] of canopy) v.push({ x, y, z, c });
    // Hanging long cowpea pods (cream-lime)
    const pods: Array<[number, number, number]> = [
      [2, 3, 0], [2, 2, 0], [2, 1, 0],
      [-2, 4, 1], [-2, 3, 1], [-2, 2, 1],
      [1, 3, 1], [1, 2, 1],
    ];
    for (const [x, y, z] of pods) v.push({ x, y, z, c: 0xc2d977 });
    return v;
  }

  if (crop === 'mung-bean') {
    addSoilBed(v, 4, true);
    // Compact bushy legume with delicate bright sprouts & yellow blossoms
    for (let y = 0; y <= 3; y += 1) v.push({ x: 0, y, z: 0, c: 0x568c44 });
    const leaves: Array<[number, number, number, number]> = [
      [1, 2, 0, 0x62b868], [2, 2, 1, 0x76cc7c], [-1, 2, 1, 0x58ab5e],
      [-2, 3, 0, 0x6dc473], [1, 3, -1, 0x5cb362], [0, 3, 1, 0x7ed484],
      [0, 3, -1, 0x53a358], [0, 4, 0, 0x82d988], [1, 4, 0, 0x6dc272], [-1, 4, -1, 0x65ba6a],
      [2, 3, -1, 0x70c776], [-1, 3, 2, 0x78cf7e],
    ];
    for (const [x, y, z, c] of leaves) v.push({ x, y, z, c });
    // Small yellow blossoms
    v.push({ x: 2, y: 4, z: 0, c: 0xf2d05c });
    v.push({ x: -2, y: 4, z: 1, c: 0xf5da70 });
    v.push({ x: 0, y: 5, z: 1, c: 0xebca4f });
    return v;
  }

  // Pearl millet — tall golden-amber seed plumes
  addSoilBed(v, 4, true);
  const stalks: Array<[number, number, number]> = [[0, 0, 0], [-1, 0, 1], [1, 0, -1]];
  stalks.forEach(([sx, , sz], idx) => {
    const h = idx === 0 ? 5 : 4;
    for (let y = 0; y < h; y += 1) v.push({ x: sx, y, z: sz, c: y < 2 ? 0x568740 : 0x78a84c });
    // Golden arched leaves
    v.push({ x: sx + 1, y: 2, z: sz, c: 0x87b854 });
    v.push({ x: sx - 1, y: 3, z: sz, c: 0x96c45e });
    // Seed head plume (warm millet amber)
    for (let y = h; y <= h + 2; y += 1) {
      v.push({ x: sx, y, z: sz, c: y % 2 === 0 ? 0xd9a84e : 0xe8bf68 });
    }
  });
  return v;
}

interface VoxelCropViewerProps {
  crop: VoxelCropId;
  height?: number;
  ambientHex?: string;
}

export function VoxelCropViewer({ crop, height = 220, ambientHex = '#141e15' }: VoxelCropViewerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = Math.max(180, host.clientWidth || 280);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(12.8, 10.6, 13.6);
    camera.lookAt(0, 1.9, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    // Museum-grade soft studio lighting (warm key + cool sky fill + crisp rim)
    const hemi = new THREE.HemisphereLight(0xdff5e3, 0x261d14, 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1d6, 2.0);
    key.position.set(10, 16, 8);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x88d4b2, 0.9);
    rim.position.set(-10, 6, -9);
    scene.add(rim);

    // Build voxel mesh group with subtle rounded-bevel visual feel via slight inset (0.95)
    const group = new THREE.Group();
    const voxels = buildCropVoxels(crop);
    const geo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
    const byColor = new Map<number, Voxel[]>();
    for (const vx of voxels) {
      const arr = byColor.get(vx.c);
      if (arr) arr.push(vx);
      else byColor.set(vx.c, [vx]);
    }

    const dummy = new THREE.Object3D();
    for (const [colorHex, items] of byColor.entries()) {
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.78,
        metalness: 0.04,
      });
      const inst = new THREE.InstancedMesh(geo, mat, items.length);
      items.forEach((it, idx) => {
        dummy.position.set(it.x, it.y, it.z);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      group.add(inst);
    }

    // Subtle soft ambient particles (moisture / sunlight motes)
    const moteGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    const moteMat = new THREE.MeshBasicMaterial({ color: 0xffe4a1, transparent: true, opacity: 0.75 });
    const motes = new THREE.Group();
    const moteCoords: Array<[number, number, number]> = [
      [-3.5, 4.5, 2.2], [3.2, 5.2, -1.8], [1.8, 7.0, 2.6], [-2.1, 6.2, -2.5], [0.6, 3.8, -3.5],
    ];
    for (const [mx, my, mz] of moteCoords) {
      const m = new THREE.Mesh(moteGeo, moteMat);
      m.position.set(mx, my, mz);
      motes.add(m);
    }
    group.add(motes);

    // Center slightly lower so tall crowns breathe nicely
    group.position.set(0, -0.35, 0);
    scene.add(group);

    let dragging = false;
    let lastX = 0;
    let targetRotY = -0.58;
    let curRotY = -0.58;
    let rafId = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.012;
      lastX = e.clientX;
    };
    const onUp = () => {
      dragging = false;
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointerleave', onUp);

    const start = performance.now();
    const renderFrame = (now: number) => {
      const t = (now - start) * 0.001;
      if (!dragging && !reduced) targetRotY += 0.0032;
      curRotY += (targetRotY - curRotY) * 0.12;
      group.rotation.y = curRotY;
      group.position.y = reduced ? -0.35 : -0.35 + Math.sin(t * 1.6) * 0.16;
      motes.position.y = reduced ? 0 : Math.sin(t * 2.1) * 0.25;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };
    rafId = requestAnimationFrame(renderFrame);

    const ro = new ResizeObserver(() => {
      const nw = Math.max(180, host.clientWidth || 280);
      camera.aspect = nw / height;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, height);
    });
    ro.observe(host);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointerleave', onUp);
      geo.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      renderer.dispose();
    };
  }, [crop, height]);

  return (
    <div
      ref={hostRef}
      style={{
        width: '100%',
        height,
        borderRadius: 12,
        background: `radial-gradient(ellipse 74% 68% at 50% 45%, rgba(116,199,134,0.14) 0%, ${ambientHex} 78%)`,
        overflow: 'hidden',
        position: 'relative',
      }}
      aria-label={`Interactive 3D voxel model of ${crop.replace('-', ' ')}`}
    />
  );
}
