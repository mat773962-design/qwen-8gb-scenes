import { Voxels, semilla } from './voxel.js';
import { alturaTerreno } from './terreno.js';

const HOJAS = [0x2f7a33, 0x3c8a3a, 0x27682c];
const PINA = [0x24632c, 0x2c7031, 0x1d5424];
const TRONCO = 0x6b4423;
const CASAS_FUERAS = [[-30, 6], [29, 0], [27, -16], [-27, -14]];

function zonaLibre(x, z, arboles) {
  if (Math.hypot(x, z) < 27) return false;
  if (Math.abs(x) <= 4 && z >= 19) return false;
  if (Math.abs(x) <= 35 && z >= 22 && z <= 48) return false;
  if (Math.abs(x) > 65 || Math.abs(z) > 65) return false;
  for (const [hx, hz] of CASAS_FUERAS) if (Math.hypot(hx - x, hz - z) < 7) return false;
  for (const [ax, az] of arboles) if (Math.hypot(ax - x, az - z) < 5) return false;
  return true;
}

function arbolRedondo(b, x, z, h, r) {
  b.add(x, h + 1, z, TRONCO);
  b.add(x, h + 2, z, TRONCO);
  const capas = [[2, 3], [2, 4], [1.6, 5], [1, 6]];
  for (const [rad, dy] of capas)
    for (let dx = -2; dx <= 2; dx++)
      for (let dz = -2; dz <= 2; dz++)
        if (Math.hypot(dx, dz) <= rad + 0.3)
          b.add(x + dx, h + dy, z + dz, HOJAS[(dx + dz + dy + 9) % 3]);
}

function pino(b, x, z, h) {
  b.add(x, h + 1, z, 0x5c3d22);
  b.add(x, h + 2, z, 0x5c3d22);
  const capas = [[2, 3], [2, 4], [1.6, 5], [1, 6], [1, 7], [0, 8]];
  for (const [rad, dy] of capas)
    for (let dx = -2; dx <= 2; dx++)
      for (let dz = -2; dz <= 2; dz++)
        if (Math.hypot(dx, dz) <= rad + 0.3)
          b.add(x + dx, h + dy, z + dz, PINA[(dx + dz + dy + 9) % 3]);
}

export function construirVegetacion() {
  const b = new Voxels();
  const r = semilla(777);
  const arboles = [];
  let intentos = 0;
  while (arboles.length < 72 && intentos < 1600) {
    intentos++;
    const x = Math.round((r() * 2 - 1) * 65);
    const z = Math.round((r() * 2 - 1) * 65);
    if (!zonaLibre(x, z, arboles)) continue;
    arboles.push([x, z]);
    const h = alturaTerreno(x, z);
    if (r() < 0.45) pino(b, x, z, h); else arbolRedondo(b, x, z, h);
  }
  for (let i = 0; i < 70; i++) {
    const x = Math.round((r() * 2 - 1) * 56);
    const z = Math.round((r() * 2 - 1) * 56);
    if (!zonaLibre(x, z, arboles)) continue;
    const h = alturaTerreno(x, z);
    b.add(x, h + 1, z, HOJAS[Math.floor(r() * 3)]);
    if (r() < 0.4) b.add(x + 1, h + 1, z, HOJAS[Math.floor(r() * 3)]);
  }
  return b.malla();
}