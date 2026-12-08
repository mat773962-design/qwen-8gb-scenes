import * as THREE from 'three';
import { VoxelBuilder } from './voxel.js';
import { alturaTerreno } from './terreno.js';

// Vegetación voxel: árboles de copa redondeada, arbustos y rocas,
// repartidos con un RNG determinista evitando caminos y zonas edificados.

const S = 2;
const HOJAS = [0x3e6b2f, 0x4a7a36, 0x558a3e, 0x35602a];
const TRONCO = 0x5d4327;
const ROCA = 0x8b8577;

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function arbol(b, x, z, r, ale) {
  const y0 = alturaTerreno(x, z);
  const h = 2 + Math.floor(ale() * 2);            // 2..3 voxels de tronco
  for (let i = 0; i < h; i++) b.add(x, y0 + 1 + i * S, z, TRONCO, S);
  const cy = y0 + (h + 1) * S;
  const hoja = HOJAS[Math.floor(ale() * HOJAS.length)];
  for (let dx = -r; dx <= r; dx += S)
    for (let dy = -r + 1; dy <= r; dy += S)
      for (let dz = -r; dz <= r; dz += S)
        if (Math.hypot(dx, dy * 1.2, dz) <= r)
          b.add(x + dx, cy + dy, z + dz, hoja, S);
}

function arbusto(b, x, z, ale) {
  const y0 = alturaTerreno(x, z);
  const hoja = HOJAS[Math.floor(ale() * HOJAS.length)];
  for (let dx = -2; dx <= 2; dx += S)
    for (let dz = -2; dz <= 2; dz += S)
      if (Math.hypot(dx, dz) <= 2.5) b.add(x + dx, y0 + 1, z + dz, hoja, S);
  b.add(x, y0 + 3, z, hoja, S);
}

function roca(b, x, z, ale) {
  const y0 = alturaTerreno(x, z);
  const n = 2 + Math.floor(ale() * 4);
  for (let i = 0; i < n; i++) {
    const dx = (ale() - 0.5) * 4, dz = (ale() - 0.5) * 4;
    b.add(x + dx, y0 + 1 + (i > 2 ? 2 : 0), z + dz, ROCA, S);
  }
}

// zona libre: fuera del castillo, del camino y de la aldea
function libre(x, z) {
  const r = Math.hypot(x, z);
  if (r < 70) return false;
  if (Math.abs(x) < 8 && z > 20) return false;              // camino
  if (Math.abs(x) < 40 && z > 40 && z < 116) return false;  // aldea
  return true;
}

export function construirVegetacion() {
  const b = new VoxelBuilder();
  const ale = rng(1234);
  let n = 0;
  for (let i = 0; i < 900 && n < 130; i++) {
    const x = Math.round((ale() - 0.5) * 400 / S) * S;
    const z = Math.round((ale() - 0.5) * 400 / S) * S;
    if (!libre(x, z)) continue;
    if (Math.hypot(x, z) > 210) continue;
    const t = ale();
    if (t < 0.62) arbol(b, x, z, 4 + Math.floor(ale() * 2) * 2, ale);
    else if (t < 0.85) arbusto(b, x, z, ale);
    else roca(b, x, z, ale);
    n++;
  }
  // algunos árboles dentro del patio y junto a la muralla
  for (const [x, z] of [[-30, -26], [30, -26], [-30, 28], [-8, -30]])
    arbol(b, x, z, 4, ale);
  const g = new THREE.Group();
  g.add(b.build());
  return g;
}