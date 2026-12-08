import * as THREE from 'three';
import { mats, box, cono, almena } from './voxel.js';

export function crearTorreon(parent) {
  const g = new THREE.Group();
  const W = 18;

  box(g, W + 4, 3, W + 4, mats.piedraOscura, 0, 1.5, 0);
  box(g, W, 26, W, mats.piedra, 0, 16, 0);
  box(g, W + 1.5, 1.2, W + 1.5, mats.piedraClara, 0, 9, 0);
  box(g, W + 1.5, 1.2, W + 1.5, mats.piedraClara, 0, 20, 0);
  box(g, W + 2.5, 1.6, W + 2.5, mats.piedraOscura, 0, 29.6, 0);
  almena(g, W + 1, W + 1, mats.piedra, 31.2, 0, 0, 3, 1.7);

  cono(g, W * 0.5, 9, 4, mats.techo, 0, 34.5, 0, Math.PI / 4);
  box(g, 1, 4, 1, mats.madera, 0, 40.5, 0);
  box(g, 0.25, 2.6, 3.6, mats.bandera, 0, 41, 1.8);
  box(g, 1.2, 1.2, 1.2, mats.oro, 0, 42.8, 0);

  for (const [cx, cz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const x = cx * (W / 2 + 1), z = cz * (W / 2 + 1);
    box(g, 5, 32, 5, mats.piedra, x, 16, z);
    box(g, 6, 1.4, 6, mats.piedraOscura, x, 32.4, z);
    almena(g, 5, 5, mats.piedra, 33.6, x, z, 2.4, 1.3);
    cono(g, 3.6, 6, 4, mats.techo, x, 37, z, Math.PI / 4);
  }

  box(g, 4.4, 6.5, 1, mats.negro, 0, 3.2, W / 2 + 0.1);
  for (let i = 0; i < 3; i++)
    box(g, 4 - i * 1.1, 1.1, 1.2, mats.piedraOscura, 0, 6.6 + i * 1.0, W / 2 + 0.1);
  box(g, 3.8, 6, 0.6, mats.madera, 0, 3, W / 2 + 0.15);
  box(g, 4, 0.4, 0.8, mats.negro, 0, 2.4, W / 2 + 0.2);
  box(g, 4, 0.4, 0.8, mats.negro, 0, 4.6, W / 2 + 0.2);

  for (const y of [12, 17, 22]) {
    for (const x of [-5, 0, 5]) {
      box(g, 1.2, 2.6, 0.6, mats.negro, x, y, W / 2 + 0.1);
      box(g, 1.2, 2.6, 0.6, mats.negro, x, y, -W / 2 - 0.1);
      box(g, 0.6, 2.6, 1.2, mats.negro, W / 2 + 0.1, y, x);
      box(g, 0.6, 2.6, 1.2, mats.negro, -W / 2 - 0.1, y, x);
    }
  }

  box(g, 2, 3, 2, mats.piedraOscura, 5, 32.5, -5);
  box(g, 2.4, 0.8, 2.4, mats.negro, 5, 34.2, -5);
  for (let i = 0; i < 4; i++)
    box(g, 1.2 - i * 0.15, 1.2, 1.2 - i * 0.15, mats.humo, 5 + i * 0.22, 35.4 + i * 1.5, -5);

  parent.add(g);
  return g;
}