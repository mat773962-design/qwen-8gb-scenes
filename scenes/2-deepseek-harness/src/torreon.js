import * as THREE from 'three';
import { VoxelBuilder } from './voxel.js';

// Torreón central (keep): cuerpo principal con almenas, cuatro almenas
// angulares con tejado cónico, puerta, ventanas y bandera.

const S = 2;
const STONE = 0x9b968c, STONE_D = 0x76716a, ROOF = 0x8a4a32, ROOF_D = 0x713a26;
const WOOD = 0x4f3a20, DARK = 0x2b2b33;

const X0 = -10, X1 = 10, Z0 = -16, Z1 = 0;   // pie del keep (noreste del patio)

export function construirTorreon() {
  const b = new VoxelBuilder();

  // cuerpo principal hueco
  b.walls(X0, Z0, X1, Z1, 5, 23, STONE, S);
  // suelo interior y plataforma superior
  b.fill(X0, Z0, X1, Z1, 4, STONE_D, S);
  b.fill(X0, Z0, X1, Z1, 23, STONE_D, S);
  // almenas del cuerpo
  for (let x = X0; x <= X1; x += S * 2) { b.add(x, 25, Z0, STONE); b.add(x, 25, Z1, STONE); }
  for (let z = Z0 + S; z <= Z1 - S; z += S * 2) { b.add(X0, 25, z, STONE); b.add(X1, 25, z, STONE); }

  // puerta sur del keep (hueco con marco)
  for (let y = 5; y <= 11; y += S) b.add(0, y, Z1, WOOD);
  b.add(-2, 13, Z1, STONE_D); b.add(2, 13, Z1, STONE_D);

  // ventanas aspilleras
  for (const y of [11, 17]) {
    b.add(-6, y, Z1, DARK); b.add(6, y, Z1, DARK);
    b.add(-6, y, Z0, DARK); b.add(6, y, Z0, DARK);
    b.add(X0, y, -8, DARK); b.add(X1, y, -8, DARK);
  }

  // almenas angulares con tejado
  for (const [tx, tz] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) {
    for (let y = 5; y <= 27; y += S) {
      b.walls(tx - 2, tz - 2, tx + 2, tz + 2, y, y, STONE, S);
    }
    b.fill(tx - 2, tz - 2, tx + 2, tz + 2, 27, STONE_D, S);
    let r = 4;
    for (let y = 28; r >= 0; y += 2) {
      b.fill(tx - r, tz - r, tx + r, tz + r, y, (r / 2) % 2 ? ROOF : ROOF_D, S);
      r -= 2;
    }
  }

  // torre central del keep, sobre la plataforma
  const cx = 0, cz = (Z0 + Z1) / 2;
  b.walls(cx - 3, cz - 3, cx + 3, cz + 3, 23, 31, STONE, S);
  b.fill(cx - 3, cz - 3, cx + 3, cz + 3, 31, STONE_D, S);
  for (let x = cx - 3; x <= cx + 3; x += S * 2) { b.add(x, 33, cz - 3, STONE); b.add(x, 33, cz + 3, STONE); }
  for (let z = cz - 1; z <= cz + 1; z += S * 2) { b.add(cx - 3, 33, z, STONE); b.add(cx + 3, 33, z, STONE); }
  let r = 4;
  for (let y = 34; r >= 0; y += 2) {
    b.fill(cx - r, cz - r, cx + r, cz + r, y, (r / 2) % 2 ? ROOF : ROOF_D, S);
    r -= 2;
  }

  // bandera en la torre central
  for (let y = 42; y <= 50; y += 1) b.add(cx, y, cz, 0x555555, 1);
  b.fill(cx + 1, cz, cx + 5, cz, 47, 0xc0392b, 2);
  b.fill(cx + 1, cz, cx + 5, cz, 49, 0xc0392b, 2);

  const g = new THREE.Group();
  g.add(b.build());
  return g;
}