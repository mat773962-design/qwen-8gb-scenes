import * as THREE from 'three';
import { mats, box, rand } from './voxel.js';

export function crearTerreno(parent, seed = { s: 42 }) {
  const g = new THREE.Group();

  const base = box(g, 320, 4, 320, mats.hierba, 0, -2, 0);
  base.castShadow = false;

  for (let i = 0; i < 140; i++) {
    const x = (rand(seed) - 0.5) * 300;
    const z = (rand(seed) - 0.5) * 300;
    if (Math.abs(x) < 60 && Math.abs(z) < 60) continue;
    const w = 4 + rand(seed) * 10;
    const d = 4 + rand(seed) * 10;
    const h = 0.4 + rand(seed) * 1.4;
    const mat = rand(seed) > 0.5 ? mats.hierbaOscura : mats.hierba;
    const m = box(g, w, h, d, mat, x, h / 2, z);
    m.castShadow = false;
  }

  for (let i = 0; i < 26; i++) {
    const x = (rand(seed) - 0.5) * 280;
    const z = (rand(seed) - 0.5) * 280;
    if (Math.abs(x) < 65 && Math.abs(z) < 65) continue;
    const r = 1 + rand(seed) * 2.4;
    const m = box(g, r * 2, r * 1.2, r * 2, mats.piedraOscura, x, r * 0.5, z, rand(seed) * 3);
    m.rotation.y = rand(seed) * 3;
  }

  for (let z = 46; z < 150; z += 4) {
    const wob = Math.sin(z * 0.08) * 5;
    const p = box(g, 9, 0.5, 5, mats.tierra, wob, 0.25, z);
    p.castShadow = false;
  }

  const charco = box(g, 30, 0.4, 20, mats.agua, -95, 0.2, 70);
  charco.castShadow = false;
  box(g, 24, 0.4, 14, mats.agua, -95, 0.2, 70);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    box(g, 3.4, 1 + rand(seed) * 1.5, 3.4, mats.piedraClara,
      -95 + Math.cos(a) * (18 + rand(seed) * 4), 0.6,
      70 + Math.sin(a) * (13 + rand(seed) * 3));
  }

  parent.add(g);
  return g;
}