import { Voxels } from './voxel.js';

const PIEDRA = [0x9aa0a8, 0x8f959d, 0xa7adb4, 0x848a92];
const EMPEDRA = [0xb5ab97, 0xa89f8c, 0xc0b6a2, 0xafa591];
const MADERA = 0x5c3d22;

function piedra(i) {
  return PIEDRA[(i * 7 + (i >> 3)) % PIEDRA.length];
}

function muroLado(b, eje, fijo, desde, hasta, puerta) {
  let i = 0;
  for (let a = desde; a <= hasta; a++) {
    for (let t = 0; t < 2; t++) {
      const c = fijo - t;
      for (let y = 1; y <= 8; y++) {
        if (puerta && Math.abs(a) <= 2 && y <= (Math.abs(a) <= 1 ? 6 : 4)) continue;
        const col = (y % 4 === 0) ? 0x7e848c : piedra(i++);
        if (eje === 'x') b.add(a, y, c, col); else b.add(c, y, a, col);
      }
    }
    for (const c of [fijo, fijo - 1]) {
      if (a % 2 === 0 && !(puerta && Math.abs(a) <= 3)) {
        if (eje === 'x') b.add(a, 9, c, piedra(i)); else b.add(c, 9, a, piedra(i));
      }
    }
  }
}

export function construirMurallas() {
  const b = new Voxels();
  let i = 0;

  muroLado(b, 'x', 20, -19, 19, true);
  muroLado(b, 'x', -20, -19, 19, false);
  muroLado(b, 'z', 20, -19, 19, false);
  muroLado(b, 'z', -20, -19, 19, false);

  for (let x = -19; x <= 19; x++) {
    for (let z = -19; z <= 19; z++) {
      const camino = Math.abs(x) <= 2 && z >= -2;
      const col = camino
        ? [0x8a6b45, 0x7d5f3c][(x + z) & 1]
        : EMPEDRA[(x * 3 + z * 5 + ((x * z) & 3)) % EMPEDRA.length];
      b.add(x, 0, z, col);
    }
  }

  for (let x = -3; x <= 3; x++) {
    b.add(x, 9, 20, piedra(i++));
    b.add(x, 9, 19, piedra(i++));
  }
  for (let x = -3; x <= 3; x += 2) b.add(x, 10, 20, piedra(i));
  for (const x of [-3, 3]) {
    b.add(x, 5, 20, MADERA);
    b.add(x, 5, 19, MADERA);
    b.add(x, 4, 20, MADERA);
    b.add(x, 4, 19, MADERA);
  }
  for (let y = 1; y <= 3; y++) {
    b.add(-2, y, 19, MADERA);
    b.add(2, y, 19, MADERA);
  }
  for (const tx of [-3, 3]) {
    b.add(tx, 4, 18, MADERA);
    b.add(tx, 5, 18, 0xff8c2a);
    b.add(tx, 4, 21, MADERA);
    b.add(tx, 5, 21, 0xff8c2a);
  }
  return b.malla();
}