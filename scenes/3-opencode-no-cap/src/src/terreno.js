import * as THREE from 'three';
import * as V from './voxel.js';

const HALF = 88;
const CELL = 2;
const GRASS = [0x69a24e, 0x5f9a47, 0x74ad55, 0x63993f];

function noise(x, z) {
  return Math.sin(x * 0.11) * Math.cos(z * 0.13) + 0.6 * Math.sin((x + z) * 0.07);
}

function heightAt(x, z) {
  if (Math.abs(x) < 5 && z > 28) return 0;
  if (x > -42 && x < -8 && z > 30 && z < 86) return 0;
  if (x > 8 && x < 34 && z > 30 && z < 68) return 0;
  const r = Math.max(Math.abs(x), Math.abs(z));
  if (r < 34) return 0;
  const t = Math.min(1, (r - 34) / 28);
  return Math.max(0, Math.round(t * 3.2 + noise(x, z) * t * 1.8));
}

function inMoat(x, z) {
  const r = Math.max(Math.abs(x), Math.abs(z));
  return r >= 23 && r < 31;
}

function buildWater(scene) {
  const cells = [];
  for (let z = -HALF; z < HALF; z += CELL) {
    for (let x = -HALF; x < HALF; x += CELL) {
      const cx = x + CELL / 2, cz = z + CELL / 2;
      if (!inMoat(cx, cz)) continue;
      if (Math.abs(cx) < 4 && cz > 0) continue;
      cells.push([cx, cz]);
    }
  }
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.MeshLambertMaterial({ color: 0x3f7fd0, transparent: true, opacity: 0.8 });
  const mesh = new THREE.InstancedMesh(geo, mat, cells.length);
  const m = new THREE.Matrix4();
  cells.forEach(([cx, cz], i) => {
    m.makeScale(CELL, 0.6, CELL);
    m.setPosition(cx, -0.9, cz);
    mesh.setMatrixAt(i, m);
  });
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function buildBridge() {
  for (let z = 21; z < 33; z += 2) {
    V.add(0, -1.6, z + 1, 7, 1.8, 2, 0x9a9a9a);
    V.add(-3.2, 0.2, z + 1, 0.6, 1, 2, 0x8f8f8f);
    V.add(3.2, 0.2, z + 1, 0.6, 1, 2, 0x8f8f8f);
  }
}

function buildRoad() {
  for (let z = 30; z < HALF; z += 2) {
    V.add(0, 0, z + 1, 7, 0.2, 2, V.jitter(0x8a6f4d, z * 3.7, 0.08));
  }
}

export function build(scene) {
  for (let z = -HALF; z < HALF; z += CELL) {
    for (let x = -HALF; x < HALF; x += CELL) {
      const cx = x + CELL / 2, cz = z + CELL / 2;
      if (inMoat(cx, cz)) {
        V.add(cx, -3, cz, CELL, 1, CELL, V.jitter(0x6b5a3e, cx * 3 + cz, 0.05));
        continue;
      }
      const h = heightAt(cx, cz);
      const r = V.rnd(Math.floor(cx * 13.7) + Math.floor(cz * 7.9) * 57);
      let color;
      if (h >= 3) color = 0x7d9a52;
      else if (r > 0.985) color = 0x8a6f4d;
      else color = GRASS[Math.floor(r * GRASS.length) % GRASS.length];
      V.add(cx, h - 3, cz, CELL, 3, CELL, V.jitter(color, Math.floor(cx) * 31 + Math.floor(cz) * 17, 0.05));
    }
  }
  buildWater(scene);
  buildBridge();
  buildRoad();
}