import { Voxels } from './voxel.js';

const PIEDRA = [0x9aa0a8, 0x8f959d, 0xa7adb4, 0x848a92];
const TEJADO = [0x9c4a2f, 0x8a3f28, 0xa8553a];
const OSCURO = 0x2e3138;
const MADERA = 0x5c3d22;

const VENT_BAJA = [];
for (const wy of [5, 9, 12])
  for (const wx of [-4, 0, 4]) {
    if (!(wy === 5 && wx === 0)) { VENT_BAJA.push([wx, wy, -1], [wx, wy, -15]); }
    VENT_BAJA.push([-7, wy, -8], [7, wy, -8]);
  }
const VENT_ALTA = [];
for (const wy of [18, 21, 24]) VENT_ALTA.push([0, wy, -5], [0, wy, -11], [-3, wy, -8], [3, wy, -8]);

const enLista = (lista, x, y, z) => lista.some(([a, c, d]) => a === x && c === y && d === z);
const esquina = (x, z) => Math.abs(x) === 7 && (z === -15 || z === -1);

export function construirTorreon() {
  const b = new Voxels();
  let i = 0;
  const px = (x, y, z, base) => b.add(x, y, z, base[(i++) % base.length]);

  for (let y = 1; y <= 14; y++)
    for (let x = -7; x <= 7; x++)
      for (let z = -15; z <= -1; z++) {
        if (!(x === -7 || x === 7 || z === -15 || z === -1)) continue;
        if (esquina(x, z)) continue;
        if (z === -1 && Math.abs(x) <= 1 && y <= 5) continue;
        if (enLista(VENT_BAJA, x, y, z)) { b.add(x, y, z, OSCURO); continue; }
        px(x, y, z, PIEDRA);
      }
  for (let x = -7; x <= 7; x++)
    for (let z = -15; z <= -1; z++) {
      if (esquina(x, z)) continue;
      if (!(x === -7 || x === 7 || z === -15 || z === -1 || ((x + z) & 1) === 0)) continue;
      px(x, 15, z, PIEDRA);
    }
  for (let x = -6; x <= 6; x++)
    for (let z = -14; z <= -2; z++) px(x, 14, z, 0x8f8f87);

  for (const [tx, tz] of [[-7, -15], [7, -15], [-7, -1], [7, -1]]) {
    for (let y = 1; y <= 16; y++)
      for (let x = -1; x <= 1; x++)
        for (let z = -1; z <= 1; z++)
          if (Math.hypot(x, z) <= 1.45) px(tx + x, y, tz + z, PIEDRA);
    for (let x = -2; x <= 2; x++)
      for (let z = -2; z <= 2; z++)
        if (Math.hypot(x, z) <= 2.1 && ((x + z) & 1) === 0) px(tx + x, 17, tz + z, PIEDRA);
  }

  for (let y = 15; y <= 26; y++)
    for (let x = -3; x <= 3; x++)
      for (let z = -11; z <= -5; z++) {
        if (!(x === -3 || x === 3 || z === -11 || z === -5)) continue;
        if (enLista(VENT_ALTA, x, y, z)) { b.add(x, y, z, OSCURO); continue; }
        px(x, y, z, PIEDRA);
      }
  for (let x = -3; x <= 3; x++)
    for (let z = -11; z <= -5; z++)
      if (Math.hypot(x, z + 8) <= 3.9) px(x, 27, z, PIEDRA);

  let r = 4.2, y = 28;
  while (r > 0.5) {
    for (let x = -5; x <= 5; x++)
      for (let z = -5; z <= 5; z++)
        if (Math.hypot(x, z) <= r + 0.3) px(x, y, z - 8, TEJADO);
    r -= 0.55;
    y++;
  }
  b.add(0, y, -8, 0x6e3420);
  b.add(0, y + 1, -8, 0x6e3420);
  for (let fy = y + 2; fy <= y + 6; fy++) b.add(0, fy, -8, MADERA);
  b.caja(1, y + 4, -8, 3, y + 6, -8, 0xc0392b);

  b.caja(-1, 1, -1, 1, 4, -1, MADERA);
  for (let dx = -1; dx <= 1; dx++) b.add(dx, 5, -1, MADERA);
  return b.malla();
}