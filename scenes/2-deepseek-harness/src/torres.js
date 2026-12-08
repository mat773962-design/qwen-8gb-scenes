import * as THREE from 'three';
import { VoxelBuilder } from './voxel.js';

// Torres cilíndricas voxel en las cuatro esquinas del lienzo,
// con almenas y tejado cónico de tejas.

const S = 2, H = 38;
const STONE = 0x918d84, STONE_D = 0x6f6b62, ROOF = 0x8a4a32, ROOF_D = 0x713a26;

function disco(b, cx, cz, radio, y, color) {
  for (let dx = -radio; dx <= radio; dx += S)
    for (let dz = -radio; dz <= radio; dz += S)
      if (Math.hypot(dx, dz) <= radio) b.add(cx + dx, y, cz + dz, color);
}
function anillo(b, cx, cz, radio, y, color) {
  for (let dx = -radio; dx <= radio; dx += S)
    for (let dz = -radio; dz <= radio; dz += S)
      if (Math.hypot(dx, dz) <= radio && Math.hypot(dx, dz) > radio - S * 1.5)
        b.add(cx + dx, y, cz + dz, color);
}

export function construirTorres() {
  const b = new VoxelBuilder();
  for (const [cx, cz] of [[-H, -H], [H, -H], [-H, H], [H, H]]) {
    // cuerpo de la torre
    for (let y = 5; y <= 19; y += S) anillo(b, cx, cz, 5, y, STONE);
    disco(b, cx, cz, 5, 19, STONE_D);            // plataforma superior
    // tejado cónico escalonado
    let r = 6;
    for (let y = 20; r >= 0; y += 2) {
      disco(b, cx, cz, r, y, (r / 2) % 2 ? ROOF : ROOF_D);
      r -= 2;
    }
    // pináculo
    b.add(cx, 20 + 8, cz, 0x3a3a3a, 1);
  }
  const g = new THREE.Group();
  g.add(b.build());
  return g;
}