import * as THREE from 'three';
import { mats, box } from './voxel.js';

function casa(g, x, z, w, d, h, ry, teito) {
  const c = new THREE.Group();
  c.position.set(x, 0, z);
  c.rotation.y = ry;
  g.add(c);

  box(c, w, h, d, mats.yeso, 0, h / 2, 0);
  box(c, w + 0.4, 0.8, d + 0.4, mats.piedraOscura, 0, 0.4, 0);

  for (const bx of [-w / 2 + 0.3, 0, w / 2 - 0.3])
    box(c, 0.7, h, d + 0.2, mats.madera, bx, h / 2, 0);
  box(c, w + 0.2, 0.7, d + 0.2, mats.madera, 0, h * 0.55, 0);

  box(c, 2, 3.2, 0.4, mats.madera, 0, 1.6, d / 2 + 0.1);
  box(c, 1.4, 1.4, 0.3, mats.negro, -w / 4, h * 0.62, d / 2 + 0.1);
  box(c, 1.4, 1.4, 0.3, mats.negro, w / 4, h * 0.62, d / 2 + 0.1);

  let y = h, lw = w + 1.4, ld = d + 1.4;
  for (let i = 0; i < 4; i++) {
    box(c, lw, 1.1, ld, teito, 0, y + 0.55, 0);
    y += 1.1; lw -= 1.6; ld *= 0.55;
    if (ld < 1) break;
  }
  box(c, 1.2, 3, 1.2, mats.piedraOscura, w / 4, h + 2.5, -d / 4);
  return c;
}

export function crearCasas(parent) {
  const g = new THREE.Group();

  casa(g, -20, -18, 10, 8, 6, 0.2, mats.techo);
  casa(g, -22, 2, 8, 7, 5, -0.3, mats.maderaClara);
  casa(g, -18, 18, 9, 7, 5.5, 0.5, mats.techo);
  casa(g, 20, -16, 9, 8, 6, -0.4, mats.maderaClara);
  casa(g, 22, 4, 8, 6, 5, 0.2, mats.techo);
  casa(g, 18, 18, 8, 7, 5, -0.2, mats.techo);

  box(g, 14, 8, 10, mats.yeso, 0, 4, -22);
  box(g, 15, 1, 11, mats.piedraOscura, 0, 8.4, -22);
  let y = 9, lw = 15;
  for (let i = 0; i < 4; i++) {
    box(g, lw, 1.2, 11, mats.techo, 0, y + 0.6, -22);
    y += 1.2; lw -= 2.6;
  }
  for (const x of [-4, 0, 4])
    box(g, 1.6, 2.6, 0.5, mats.negro, x, 5, -16.9);
  box(g, 2.6, 4, 0.5, mats.madera, 0, 2, -16.9);

  box(g, 4, 3, 4, mats.piedraOscura, 8, 1.5, 14);
  box(g, 4.6, 0.8, 4.6, mats.piedra, 8, 3.2, 14);
  box(g, 3.2, 0.4, 3.2, mats.agua, 8, 3.3, 14);
  for (const sx of [-1, 1])
    box(g, 0.5, 4, 0.5, mats.madera, 8 + sx * 1.8, 5, 14);
  box(g, 4.4, 0.5, 0.5, mats.madera, 8, 6.8, 14);
  box(g, 0.3, 1.6, 0.3, mats.maderaClara, 8, 5.8, 14);

  box(g, 10, 5, 7, mats.madera, -8, 2.5, 24);
  let ry = 5;
  for (let i = 0; i < 3; i++) {
    box(g, 11 - i * 2, 1, 8, mats.techo, -8, ry + 0.5, 24);
    ry += 1;
  }
  box(g, 3, 3.4, 0.4, mats.negro, -8, 1.7, 27.6);

  for (const [x, z] of [[12, 24], [15, 22]]) {
    box(g, 3, 0.4, 2, mats.maderaClara, x, 1.6, z);
    for (const sx of [-1, 1])
      box(g, 0.4, 1.6, 0.4, mats.madera, x + sx * 1.3, 0.8, z);
    box(g, 2.6, 0.3, 1.6, mats.rojo, x, 1.9, z);
  }

  parent.add(g);
  return g;
}