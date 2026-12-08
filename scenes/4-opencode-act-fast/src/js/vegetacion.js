import * as THREE from 'three';
import { mats, box, cono, rand } from './voxel.js';

function arbol(g, x, z, s, seed) {
  const h = 3 + rand(seed) * 3 * s;
  box(g, 0.9 * s, h, 0.9 * s, mats.tronco, x, h / 2, z);
  const ly = h;
  if (rand(seed) > 0.45) {
    cono(g, 2.6 * s, 5 * s, 6, mats.hojas, x, ly + 2 * s, z);
    cono(g, 1.8 * s, 3.6 * s, 6, mats.hojasClaras, x, ly + 4.4 * s, z);
  } else {
    box(g, 3.4 * s, 2.2 * s, 3.4 * s, mats.hojas, x, ly + 1 * s, z);
    box(g, 2.4 * s, 1.8 * s, 2.4 * s, mats.hojasClaras, x, ly + 2.8 * s, z);
    box(g, 1.4 * s, 1.2 * s, 1.4 * s, mats.hojas, x + 0.4, ly + 4 * s, z - 0.3);
  }
}

export function crearVegetacion(parent, seed = { s: 7 }) {
  const g = new THREE.Group();

  let n = 0;
  while (n < 60) {
    const x = (rand(seed) - 0.5) * 290;
    const z = (rand(seed) - 0.5) * 290;
    if (Math.abs(x) < 56 && Math.abs(z) < 56) continue;
    if (z > 40 && z < 150 && Math.abs(x - Math.sin(z * 0.08) * 5) < 8) continue;
    if (z > 34 && z < 100 && x > -14 && x < 36) continue;
    if (Math.hypot(x + 95, z - 70) < 24) continue;
    arbol(g, x, z, 0.8 + rand(seed) * 0.8, seed);
    n++;
  }

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 52 + rand(seed) * 4;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (z > 40 && Math.abs(x) < 7) continue;
    box(g, 1.6, 1.2, 1.6, mats.hojasClaras, x, 0.6, z);
    box(g, 1, 0.8, 1, mats.hojas, x + 0.6, 0.9, z - 0.4);
  }

  for (const [x, z] of [[-26, -8], [-26, 8], [26, -6], [26, 10], [-12, 26], [12, -26]]) {
    arbol(g, x, z, 0.7, seed);
  }

  for (let i = 0; i < 40; i++) {
    const x = (rand(seed) - 0.5) * 260;
    const z = (rand(seed) - 0.5) * 260;
    if (Math.abs(x) < 50 && Math.abs(z) < 50) continue;
    const c = rand(seed);
    box(g, 0.35, 0.5, 0.35, c > 0.5 ? mats.rojo : mats.oro, x, 0.3, z);
  }

  parent.add(g);
  return g;
}