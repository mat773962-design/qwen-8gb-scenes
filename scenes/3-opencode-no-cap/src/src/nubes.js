import * as V from './voxel.js';

export function build() {
  const rnd = V.rng(777);
  for (let i = 0; i < 14; i++) {
    const cx = Math.round((rnd() - 0.5) * 260);
    const cz = Math.round((rnd() - 0.5) * 260);
    const cy = 42 + Math.round(rnd() * 14);
    const n = 3 + Math.floor(rnd() * 4);
    for (let j = 0; j < n; j++) {
      const w = 4 + Math.round(rnd() * 7);
      const d = 3 + Math.round(rnd() * 5);
      V.add(cx + Math.round((rnd() - 0.5) * 10), cy + Math.round(rnd() * 2), cz + Math.round((rnd() - 0.5) * 8), w, 2.4, d, V.jitter(0xffffff, i * 9 + j, 0.02));
    }
  }
}