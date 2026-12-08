import * as THREE from 'three';
import { VoxelBuilder } from './voxel.js';

// Casas voxel: aldea outside the south gate along the dirt road, plus a
// few buildings inside the courtyard. Gabled voxel roofs, timber frames.

const S = 2;
const plaster = [0xe6d9b8, 0xd9c9a3, 0xefe4c8];
const wood = 0x6b4a2a, woodD = 0x4f3a20, roofC = [0x9c5a33, 0x8a4a32, 0x7a4a2e];
const DARK = 0x2b2b33;

function casa(b, cx, cz, w, d, h, rot, i) {
  const hw = w / 2, hd = d / 2;
  const P = plaster[i % plaster.length], R = roofC[i % roofC.length];
  // paredes
  for (let y = 5; y < 5 + h; y += S) b.walls(cx - hw, cz - hd, cx + hw, cz + hd, y, y, P, S);
  // esquinas de madera
  for (let y = 5; y < 5 + h; y += S)
    for (const [ex, ez] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]])
      b.add(cx + ex, y, cz + ez, wood, S);
  // puerta y ventana al sur
  b.add(cx, 6, cz + hd, woodD, S);
  b.add(cx - hw + S, 8, cz + hd, DARK, 1);
  b.add(cx + hw - S, 8, cz + hd, DARK, 1);
  // tejado a dos aguas (capas que se cierran en X)
  let r = hd;
  for (let y = 4 + h; r >= 0; y += S) {
    b.fill(cx - hw, cz - r, cx + hw, cz + r, y, R, S);
    r -= S;
  }
  // chimenea
  b.add(cx + hw - S, 8 + h, cz - hd + S, 0x8b8577, S);
}

export function construirCasas() {
  const b = new VoxelBuilder();
  // aldea sur, a los lados del camino
  const aldea = [
    [-30, 70, 8, 8, 8, 0], [30, 72, 8, 10, 8, 1], [-16, 88, 10, 8, 10, 2],
    [17, 90, 8, 8, 8, 0], [-13, 104, 8, 8, 8, 1], [14, 106, 10, 8, 8, 2],
    [-32, 82, 8, 10, 8, 0], [32, 84, 8, 8, 8, 1],
  ];
  aldea.forEach(([x, z, w, d, h, i]) => casa(b, x, z, w, d, h, 0, i));
  // interior del patio:casa del guardianes + establo
  casa(b, -22, 20, 10, 8, 6, 0, 2);
  casa(b, 22, 18, 10, 8, 6, 0, 1);
  // pozo en el centro del patio
  b.ring(-3, 14, 3, 20, 5, 0x8b8577, S);
  b.ring(-3, 14, 3, 20, 6, 0x7c766c, S);
  b.add(-3, 9, 14, wood, S); b.add(3, 9, 14, wood, S);
  b.fill(-4, 14, 4, 20, 11, roofC[0], S);

  // huerto en el Este del patio: Bancales de tierra con cultivos
  for (let z = -10; z <= 6; z += 4) {
    b.fill(22, z, 32, z + 2, 4, 0x6b4a2a, 2);
    for (let x = 23; x <= 31; x += 2) b.add(x, 6, z + 1, 0x74a54e, 1);
  }
  // barricas y cajas junto a las garitas interior
  for (const [x, z] of [[-6, 32], [-7, 34], [6, 32], [7, 30], [5, 34]])
    b.add(x, 5, z, 0x7a5a34, 2);
  b.add(-6, 7, 32, 0x8a6a44, 2);

  const g = new THREE.Group();
  g.add(b.build());
  return g;
}