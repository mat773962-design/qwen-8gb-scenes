import * as THREE from 'three';
import { mats, box, cono, almena } from './voxel.js';

function torreEsquina(g, x, z, alto, conTejado, bandera) {
  const S = 13;
  box(g, S, alto, S, mats.piedra, x, alto / 2, z);
  box(g, S + 2, 1.6, S + 2, mats.piedraOscura, x, alto - 0.4, z);
  box(g, S + 1, 1.2, S + 1, mats.piedraClara, x, alto - 6, z);

  if (conTejado) {
    almena(g, S - 1, S - 1, mats.piedra, alto + 1.2, x, z, 3, 1.6);
    cono(g, S * 0.78, 9, 4, mats.techo, x, alto + 6.5, z, Math.PI / 4);
    box(g, 0.5, 4, 0.5, mats.madera, x, alto + 12.5, z);
    if (bandera) box(g, 0.25, 2.2, 3, mats.bandera, x, alto + 13.2, z + 1.5);
  } else {
    almena(g, S, S, mats.piedra, alto + 1.2, x, z, 2.6, 1.6);
    box(g, S - 3, 5, S - 3, mats.piedra, x, alto + 2.5, z);
    almena(g, S - 3, S - 3, mats.piedraClara, alto + 5.6, x, z, 2.4, 1.3);
  }

  for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    box(g, ox ? 0.6 : 2, 2.4, oz ? 0.6 : 2, mats.negro,
      x + ox * (S / 2 + 0.1), alto * 0.62, z + oz * (S / 2 + 0.1));
    box(g, ox ? 0.6 : 1.4, 1.8, oz ? 0.6 : 1.4, mats.negro,
      x + ox * (S / 2 + 0.1), alto * 0.32, z + oz * (S / 2 + 0.1));
  }

  for (const [cx, cz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    box(g, 2.2, alto + 3, 2.2, mats.piedraOscura,
      x + cx * (S / 2 - 0.4), (alto + 3) / 2, z + cz * (S / 2 - 0.4));
  }
}

export function crearTorres(parent) {
  const g = new THREE.Group();
  const L = 34;
  torreEsquina(g, L, L, 22, true, true);
  torreEsquina(g, -L, L, 20, false, false);
  torreEsquina(g, L, -L, 24, true, false);
  torreEsquina(g, -L, -L, 21, true, true);
  parent.add(g);
  return g;
}