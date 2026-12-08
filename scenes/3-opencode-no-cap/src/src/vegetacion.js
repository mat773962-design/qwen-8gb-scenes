import * as V from './voxel.js';

function tree(x, z, s, seed) {
  V.add(x, 0, z, 0.8 * s, 2.6 * s, 0.8 * s, V.jitter(0x6b4a2a, seed, 0.06));
  const g = V.jitter(0x3f7a34, seed + 1, 0.08);
  V.add(x, 2.2 * s, z, 3.4 * s, 1.6 * s, 3.4 * s, g);
  V.add(x, 3.6 * s, z, 2.4 * s, 1.4 * s, 2.4 * s, V.jitter(0x4a8a3c, seed + 2, 0.08));
  V.add(x, 4.8 * s, z, 1.2 * s, 1.0 * s, 1.2 * s, V.jitter(0x55994a, seed + 3, 0.08));
}

function bush(x, z, seed) {
  V.add(x, 0, z, 1.4, 0.9, 1.4, V.jitter(0x3f7a34, seed, 0.1));
}

function rock(x, z, s, seed) {
  V.add(x, 0, z, 1.6 * s, 1.0 * s, 1.3 * s, V.jitter(0x8f8b82, seed, 0.08));
  V.add(x + 0.4 * s, 0.6 * s, z - 0.3 * s, 0.9 * s, 0.7 * s, 0.8 * s, V.jitter(0x9c988f, seed + 1, 0.08));
}

function blocked(x, z) {
  const r = Math.max(Math.abs(x), Math.abs(z));
  if (r < 35) return true;
  if (Math.abs(x) < 6 && z > 26) return true;
  if (x > -44 && x < -6 && z > 28 && z < 88) return true;
  if (x > 6 && x < 36 && z > 28 && z < 70) return true;
  return false;
}

export function build() {
  const rnd = V.rng(1234);
  let placed = 0;
  for (let i = 0; i < 900 && placed < 46; i++) {
    const x = Math.round((rnd() - 0.5) * 160);
    const z = Math.round((rnd() - 0.5) * 160);
    if (blocked(x, z)) continue;
    tree(x, z, 0.8 + rnd() * 0.7, i * 7);
    placed++;
  }
  for (let i = 0; i < 60; i++) {
    const x = Math.round((rnd() - 0.5) * 150);
    const z = Math.round((rnd() - 0.5) * 150);
    if (blocked(x, z)) continue;
    bush(x, z, i * 3);
  }
  for (let i = 0; i < 26; i++) {
    const x = Math.round((rnd() - 0.5) * 150);
    const z = Math.round((rnd() - 0.5) * 150);
    if (Math.max(Math.abs(x), Math.abs(z)) < 36) continue;
    rock(x, z, 0.7 + rnd() * 0.9, i * 5);
  }
}