import { Voxels } from './voxel.js';
import { alturaTerreno } from './terreno.js';

const ESTUCO = [0xe6d9bd, 0xdccfb2, 0xefe3c8];
const MADERA = 0x5c3d22;
const OSCURO = 0x3a3f4a;
const PUERTA = 0x4a3928;
const TECHOS = [0xa8452e, 0x7a4a2a, 0x8f3a26];

function casa(b, cx, cz, L, frente, techo, sem) {
  const hx = L >> 1, hz = 2;
  const x0 = cx - hx, x1 = cx + hx, z0 = cz - hz, z1 = cz + hz;
  const puerta = [];
  const vent = [];
  const fc = frente === '+x' ? x1 : frente === '-x' ? x0 : null;
  const atras = frente === '+x' ? x0 : frente === '-x' ? x1 : frente === '+z' ? z0 : z1;
  if (fc !== null) {
    puerta.push([fc, 1, cz], [fc, 2, cz]);
    if (L >= 6) vent.push([fc, 2, cz - 1], [fc, 2, cz + 1]);
    vent.push([atras, 2, cz]);
  } else {
    const fz = frente === '+z' ? z1 : z0;
    puerta.push([cx, 1, fz], [cx, 2, fz]);
    if (L >= 6) vent.push([cx - 1, 2, fz], [cx + 1, 2, fz]);
    vent.push([cx, 2, atras]);
  }
  const ov = (x, y, z) => {
    for (const p of puerta) if (p[0] === x && p[1] === y && p[2] === z) return PUERTA;
    for (const p of vent) if (p[0] === x && p[1] === y && p[2] === z) return OSCURO;
    return null;
  };
  let i = sem;
  for (let y = 1; y <= 3; y++)
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++) {
        if (!(x === x0 || x === x1 || z === z0 || z === z1)) continue;
        const esquina = (x === x0 || x === x1) && (z === z0 || z === z1);
        const col = ov(x, y, z) || (esquina ? MADERA : ESTUCO[i++ % 3]);
        b.add(x, y, z, col);
      }
  const roofY = (dz) => 4 + Math.max(0, 2 - Math.abs(dz));
  for (let x = x0; x <= x1; x++)
    for (let dz = -hz - 1; dz <= hz + 1; dz++)
      b.add(x, roofY(dz), cz + dz, TECHOS[(x + dz + 9) % 3]);
  for (const gx of [x0, x1])
    for (let dz = -hz; dz <= hz; dz++)
      for (let y = 4; y < roofY(dz); y++) b.add(gx, y, cz + dz, ESTUCO[(dz + 9) % 3]);
  b.caja(cx + 1, 7, cz, cx + 1, 8, cz, 0x8d8d85);
}

export function construirCasas() {
  const b = new Voxels();
  casa(b, -7, 26, 6, '+x', 0, 1);
  casa(b, 7, 27, 5, '-x', 1, 4);
  casa(b, -8, 34, 7, '+x', 2, 7);
  casa(b, 8, 35, 5, '-x', 0, 10);
  casa(b, -7, 42, 6, '+x', 1, 13);
  casa(b, 7, 43, 6, '-x', 2, 16);
  casa(b, -30, 6, 6, '+z', 1, 19);
  casa(b, 29, 0, 5, '-x', 2, 22);
  casa(b, 27, -16, 6, '-x', 0, 25);
  casa(b, -27, -14, 5, '+x', 1, 28);

  for (let x = 12; x <= 22; x++)
    for (let z = 38; z <= 44; z++) {
      const h = alturaTerreno(x, z);
      b.add(x, h + 1, z, (z % 2 === 0) ? 0x7fae3e : 0xc9b23c);
    }
  for (let x = 11; x <= 23; x += 2)
    for (let z of [37, 45]) { const h = alturaTerreno(x, z); b.add(x, h + 2, z, 0x6e4a2f); b.add(x, h + 3, z, 0x6e4a2f); }
  for (let z = 37; z <= 45; z += 2)
    for (const x of [11, 23]) { const h = alturaTerreno(x, z); b.add(x, h + 2, z, 0x6e4a2f); b.add(x, h + 3, z, 0x6e4a2f); }

  b.disco(5, 31, 2, 1, 2, 0x8f8f87, true);
  b.disco(5, 31, 0, 1, 1, 0x3f7fbf);
  b.caja(4, 3, 31, 4, 4, 31, MADERA);
  b.caja(6, 3, 31, 6, 4, 31, MADERA);
  b.caja(4, 5, 31, 6, 5, 31, MADERA);
  return b.malla();
}