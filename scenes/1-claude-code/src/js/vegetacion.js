// Vegetación voxel: árboles de hoja y coníferas, arbustos y flores.
import { alturaTerreno } from './terreno.js';

const HOJAS = [0x3f7a2e, 0x4a8a35, 0x356b28, 0x55963c];
const PINA = [0x2e5d33, 0x27512c, 0x35683a];
const TRONCO = [0x6e5233, 0x5d4527, 0x7a5a36];

function hash(x, z) {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function construirVegetacion(ctx) {
  const { voxel } = ctx;

  // bosque exterior (evita camino, castillo y aldea)
  let plantados = 0, intento = 0;
  while (plantados < 130 && intento < 2000) {
    intento++;
    const a = hash(intento, 3.7) * Math.PI * 2;
    const r = 42 + hash(intento, 9.1) * 140;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < 60 && z > 25 && z < 100) continue;   // aldea/camino
    if (Math.abs(x) < 40 && Math.abs(z) < 40) continue;    // castillo
    if (Math.abs(x) < 7 && z > 0) continue;                // camino sur
    arbol(voxel, x, z, hash(intento, 5.5) > 0.55);
    plantados++;
  }

  // árboles dentro del patio (esquinas traseras)
  arbol(voxel, -20, 18, false);
  arbol(voxel, 20, 18, true);
  arbol(voxel, -21, -20, true);

  // arbustos y flores dispersas
  for (let i = 0; i < 90; i++) {
    const a = hash(i, 17.3) * Math.PI * 2;
    const r = 36 + hash(i, 23.9) * 130;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < 34 && Math.abs(z) < 34) continue;
    const h = alturaTerreno(x, z);
    const r2 = hash(i, 31.1);
    if (r2 < 0.5) {
      // arbusto
      const s = 1 + hash(i, 41) * 1.4;
      voxel('arbusto', x, h + s * 0.4, z, s * 1.6, s, s * 1.6, HOJAS[i % HOJAS.length]);
      voxel('arbusto', x + s * 0.4, h + s * 0.8, z - s * 0.3, s, s * 0.8, s, HOJAS[(i + 1) % HOJAS.length]);
    } else if (r2 < 0.8) {
      // mata de flores
      const c = [0xd84f4f, 0xe8c33f, 0xd873b8, 0xe88a3f][i % 4];
      for (let f = 0; f < 3; f++) {
        const fx = x + (hash(i, f) - 0.5) * 2, fz = z + (hash(i, f + 9) - 0.5) * 2;
        voxel('flor', fx, h + 0.5, fz, 0.5, 1, 0.5, 0x4a8a35);
        voxel('flor', fx, h + 1.1, fz, 0.7, 0.5, 0.7, c);
      }
    }
  }
}

function arbol(voxel, x, z, conifera) {
  const h = alturaTerreno(x, z);
  const esc = 0.8 + hash(x, z) * 0.7;
  const altoTronco = (conifera ? 3 : 3.5) * esc;
  // tronco
  voxel('tronco', x, h + altoTronco / 2, z, 1.1 * esc, altoTronco, 1.1 * esc,
    TRONCO[Math.floor(hash(x * 3, z) * TRONCO.length)]);
  if (conifera) {
    // conífera: capas que encogen
    let r = 3.4 * esc, y = h + altoTronco * 0.7;
    let k = 0;
    while (r > 0.5) {
      voxel('pina', x, y + 0.8, z, r * 2, 1.8, r * 2, PINA[k % PINA.length]);
      y += 1.5;
      r *= 0.72;
      k++;
    }
    voxel('pina', x, y + 0.4, z, 0.9, 1.4, 0.9, PINA[0]);
  } else {
    // frondoso: cúmulo de cajas
    const y0 = h + altoTronco;
    const r = 2.6 * esc;
    const pal = HOJAS[Math.floor(hash(z, x) * HOJAS.length)];
    voxel('hoja', x, y0 + r * 0.6, z, r * 2, r * 1.4, r * 2, pal);
    voxel('hoja', x - r * 0.7, y0 + r * 0.3, z + r * 0.5, r * 1.3, r, r * 1.3, HOJAS[(HOJAS.indexOf(pal) + 1) % HOJAS.length]);
    voxel('hoja', x + r * 0.7, y0 + r * 0.4, z - r * 0.6, r * 1.3, r, r * 1.3, HOJAS[(HOJAS.indexOf(pal) + 2) % HOJAS.length]);
    voxel('hoja', x, y0 + r * 1.4, z, r * 1.2, r * 0.9, r * 1.2, pal);
  }
}