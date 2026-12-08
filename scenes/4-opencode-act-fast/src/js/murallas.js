import * as THREE from 'three';
import { mats, box, almena, rand } from './voxel.js';

const T = 3;
const H = 13;

function murallaRecta(g, largo, eje, fijo, desde, hasta) {
  const lon = hasta - desde;
  const mid = (desde + hasta) / 2;
  if (eje === 'x') {
    box(g, lon, H, T, mats.piedra, mid, H / 2, fijo);
    box(g, lon, 1.2, T + 1.2, mats.piedraOscura, mid, H + 0.6, fijo);
    for (let x = desde + 1; x < hasta; x += 3.2)
      box(g, 1.8, 1.6, T, mats.piedra, x, H + 2, fijo);
  } else {
    box(g, T, H, lon, mats.piedra, fijo, H / 2, mid);
    box(g, T + 1.2, 1.2, lon, mats.piedraOscura, fijo, H + 0.6, mid);
    for (let z = desde + 1; z < hasta; z += 3.2)
      box(g, T, 1.6, 1.8, mats.piedra, fijo, H + 2, z);
  }
}

function troneras(g, eje, fijo, y, lista) {
  for (const p of lista) {
    if (eje === 'x') box(g, 0.7, 2.2, T + 0.4, mats.negro, p, y, fijo);
    else box(g, T + 0.4, 2.2, 0.7, mats.negro, fijo, y, p);
  }
}

export function crearMurallas(parent) {
  const g = new THREE.Group();
  const L = 34;

  murallaRecta(g, 2 * L, 'x', -L, -L, L);
  murallaRecta(g, 2 * L, 'x', L, -L, -8);
  murallaRecta(g, 2 * L, 'x', L, 8, L);
  murallaRecta(g, 2 * L, 'z', -L, -L, L);
  murallaRecta(g, 2 * L, 'z', L, -L, -8);
  murallaRecta(g, 2 * L, 'z', L, 8, L);

  troneras(g, 'x', -L, 8, [-24, -12, 0, 12, 24]);
  troneras(g, 'z', -L, 8, [-20, 0, 20]);
  troneras(g, 'z', L, 8, [-20, 20]);
  troneras(g, 'x', L, 8, [-20, 20]);

  box(g, 5, 17, 7, mats.piedra, -5.5, 8.5, L);
  box(g, 5, 17, 7, mats.piedra, 5.5, 8.5, L);
  box(g, 6, 8, 7, mats.piedra, 0, 13, L);
  box(g, 18, 2, 9, mats.piedraOscura, 0, 18, L);
  almena(g, 16, 8, mats.piedra, 19.6, 0, L, 3, 1.8);

  for (let i = 0; i < 3; i++) {
    const w = 6.6 - i * 1.2;
    box(g, w, 1.4, 7.4, mats.piedraOscura, 0, 9.2 + i * 1.3, L);
  }

  box(g, 6, 9, 0.5, mats.negro, 0, 4.5, L - 2.6);
  box(g, 2.8, 8.4, 0.8, mats.madera, -1.5, 4.2, L + 2.6);
  box(g, 2.8, 8.4, 0.8, mats.madera, 1.5, 4.2, L + 2.6);
  for (let i = 0; i < 4; i++) {
    box(g, 2.9, 0.45, 1, mats.negro, -1.5, 1.2 + i * 2.1, L + 2.6);
    box(g, 2.9, 0.45, 1, mats.negro, 1.5, 1.2 + i * 2.1, L + 2.6);
  }
  box(g, 0.5, 8.4, 1, mats.maderaClara, 0, 4.2, L + 2.6);
  box(g, 0.5, 0.5, 1.2, mats.oro, -0.6, 4.4, L + 2.7);
  box(g, 0.5, 0.5, 1.2, mats.oro, 0.6, 4.4, L + 2.7);

  for (const sx of [-1, 1]) {
    box(g, 0.5, 1.2, 0.5, mats.madera, sx * 4.2, 7.4, L + 3.8);
    box(g, 0.7, 0.9, 0.7, mats.rojo, sx * 4.2, 8.3, L + 3.8);
    const luz = new THREE.PointLight(0xff9540, 12, 22, 2);
    luz.position.set(sx * 4.2, 8.6, L + 4.2);
    g.add(luz);
  }

  for (const sx of [-1, 1]) {
    box(g, 7, 20, 7, mats.piedra, sx * 9.5, 10, L);
    box(g, 8.4, 1.6, 8.4, mats.piedraOscura, sx * 9.5, 20.6, L);
    almena(g, 7, 7, mats.piedra, 22, sx * 9.5, L, 2.6, 1.5);
    troneras(g, 'x', L + 3.6, 12, [sx * 9.5]);
    box(g, 0.3, 4, 2.4, mats.bandera, sx * 9.5, 25, L);
    box(g, 0.3, 3, 0.3, mats.madera, sx * 9.5, 24.5, L);
  }

  const f = 46;
  box(g, 2 * f + 10, 0.5, 9, mats.agua, 0, 0.25, f).castShadow = false;
  box(g, 2 * f + 10, 0.5, 9, mats.agua, 0, 0.25, -f).castShadow = false;
  box(g, 9, 0.5, 2 * f + 10, mats.agua, f, 0.25, 0).castShadow = false;
  box(g, 9, 0.5, 2 * f + 10, mats.agua, -f, 0.25, 0).castShadow = false;

  box(g, 6.4, 0.7, 22, mats.madera, 0, 1.5, f + 4);
  for (let z = f - 6; z <= f + 14; z += 2.2) {
    box(g, 6.8, 0.4, 0.7, mats.maderaClara, 0, 1.0, z);
  }
  for (const sx of [-1, 1]) {
    box(g, 0.5, 1.4, 22, mats.maderaClara, sx * 3.4, 2.6, f + 4);
    for (let z = f - 6; z <= f + 14; z += 4)
      box(g, 0.7, 2.6, 0.7, mats.madera, sx * 3.4, 1.8, z);
  }

  const s = { s: 1234 };
  for (let i = 0; i < 90; i++) {
    const lado = Math.floor(rand(s) * 4);
    const t = (rand(s) - 0.5) * 62;
    const y = 1.5 + rand(s) * 9;
    const w = 1.6 + rand(s) * 2.4;
    const mat = rand(s) > 0.5 ? mats.piedraClara : mats.piedraOscura;
    if (lado === 0) box(g, w, 1.2, 0.3, mat, t, y, -L - 1.4);
    else if (lado === 1) box(g, w, 1.2, 0.3, mat, t, y, L + 1.4);
    else if (lado === 2) box(g, 0.3, 1.2, w, mat, -L - 1.4, y, t);
    else box(g, 0.3, 1.2, w, mat, L + 1.4, y, t);
  }

  parent.add(g);
  return g;
}