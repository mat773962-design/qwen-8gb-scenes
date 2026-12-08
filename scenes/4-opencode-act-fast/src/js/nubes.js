import * as THREE from 'three';
import { mats, box, rand } from './voxel.js';

export function crearNubes(parent, seed = { s: 99 }) {
  const g = new THREE.Group();

  for (let i = 0; i < 14; i++) {
    const cx = (rand(seed) - 0.5) * 340;
    const cz = (rand(seed) - 0.5) * 340;
    const cy = 62 + rand(seed) * 26;
    const n = 4 + Math.floor(rand(seed) * 5);
    const nube = new THREE.Group();
    nube.position.set(cx, cy, cz);
    g.add(nube);
    for (let j = 0; j < n; j++) {
      const w = 6 + rand(seed) * 10;
      const h = 2 + rand(seed) * 2.5;
      const d = 5 + rand(seed) * 8;
      const m = box(nube, w, h, d, mats.nube,
        (rand(seed) - 0.5) * 16, (rand(seed) - 0.5) * 2.5, (rand(seed) - 0.5) * 10);
      m.castShadow = false;
      m.receiveShadow = false;
    }
  }

  parent.add(g);
  return g;
}