import { Voxels, semilla } from './voxel.js';

export const MITAD = 68;

export function esCamino(x, z) {
  return Math.abs(x) <= 2 && z >= 21 && z <= MITAD;
}

export function alturaTerreno(x, z) {
  if (esCamino(x, z)) return 0;
  const d = Math.hypot(x, z);
  if (d < 27) return 0;
  const t = Math.min(1, (d - 27) / 18);
  const n = 1.5 * Math.sin(x * 0.11) + 1.5 * Math.cos(z * 0.09) + Math.sin((x + z) * 0.055);
  return Math.max(0, Math.round(t * n * 0.9));
}

export function construirTerreno() {
  const b = new Voxels();
  const r = semilla(1234);
  const verdes = [0x58a24c, 0x4f9844, 0x61aa52, 0x549d49, 0x5aa54e];
  const tierra = [0x8a6b45, 0x7d5f3c, 0x93744c];

  for (let x = -MITAD; x <= MITAD; x++) {
    for (let z = -MITAD; z <= MITAD; z++) {
      if (Math.abs(x) <= 20 && Math.abs(z) <= 20) continue;
      const h = alturaTerreno(x, z);
      let color;
      if (esCamino(x, z)) color = tierra[Math.floor(r() * tierra.length)];
      else if (r() < 0.015) color = tierra[Math.floor(r() * tierra.length)];
      else color = verdes[Math.floor(r() * verdes.length)];
      b.add(x, h, z, color);

      if (r() < 0.0018 && !esCamino(x, z)) {
        const flores = [0xc94f4f, 0xd9c452, 0xe9e4d8];
        b.add(x, h + 1, z, flores[Math.floor(r() * flores.length)]);
      }
      if (r() < 0.0025 && !esCamino(x, z)) {
        b.add(x, h + 1, z, 0x8d8d85);
        if (r() < 0.4) b.add(x + 1, h + 1, z, 0x7c7c74);
      }

      const borde = Math.abs(x) === MITAD || Math.abs(z) === MITAD;
      if (borde) {
        for (let y = h - 1; y >= -3; y--) {
          b.add(x, y, z, y >= -1 ? 0x6b4a2f : 0x513c28);
        }
      }
    }
  }
  return b.malla(false);
}