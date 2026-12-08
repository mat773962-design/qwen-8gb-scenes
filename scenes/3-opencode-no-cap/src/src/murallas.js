import * as V from './voxel.js';

const H = 20;
const T = 3;
const WH = 9;
const STONE = 0x9b968c;
const DARK = 0x7d786e;

function run(axis, fixed, a, b) {
  for (let t = a; t < b - 0.01; t += 2) {
    const len = Math.min(2, b - t);
    const c = t + len / 2;
    const col = V.jitter(STONE, t * 7.1 + fixed, 0.06);
    if (axis === 'x') V.add(c, 0, fixed, len, WH, T, col);
    else V.add(fixed, 0, c, T, WH, len, col);
    const sk = V.jitter(DARK, t * 3.3 + fixed, 0.05);
    if (axis === 'x') V.add(c, 0, fixed, len, 1.6, T + 0.8, sk);
    else V.add(fixed, 0, c, T + 0.8, 1.6, len, sk);
  }
}

function merlons(axis, fixed, a, b) {
  for (let t = a + 1; t < b - 1.5; t += 4) {
    const col = V.jitter(STONE, t * 5.7 + fixed, 0.07);
    if (axis === 'x') V.add(t, WH, fixed, 2, 1.6, T, col);
    else V.add(fixed, WH, t, T, 1.6, 2, col);
  }
}

function gate() {
  V.add(0, 6, H, 6.4, 3, T, V.jitter(STONE, 99, 0.05));
  V.add(-3.4, 0, H, 0.8, 6.4, T + 0.6, V.jitter(DARK, 91, 0.05));
  V.add(3.4, 0, H, 0.8, 6.4, T + 0.6, V.jitter(DARK, 92, 0.05));
  V.add(-1.5, 0, H, 2.9, 5.6, 0.7, V.jitter(0x5a3d20, 93, 0.08));
  V.add(1.5, 0, H, 2.9, 5.6, 0.7, V.jitter(0x52371c, 94, 0.08));
  V.add(0, 1.4, H, 6, 0.35, 0.9, 0x2e2e2e);
  V.add(0, 4.2, H, 6, 0.35, 0.9, 0x2e2e2e);
  V.add(0, 0, H, 0.3, 5.6, 0.9, 0x2e2e2e);
  for (const sx of [-1, 1]) {
    V.add(sx * 4.6, 0, 22.2, 0.4, 2.6, 0.4, 0x6b4a2a);
    V.add(sx * 4.6, 2.6, 22.2, 0.7, 0.7, 0.7, 0xffa030);
    V.add(sx * 6.5, 5.5, 22.45, 1.8, 4.5, 0.25, V.jitter(0x9c2f2f, sx * 11, 0.05));
    V.add(sx * 6.5, 10, 22.45, 2.2, 0.25, 0.3, 0x4a3018);
  }
}

export function build() {
  run('x', -H, -H - T / 2, H + T / 2);
  run('x', H, -H - T / 2, -3.2);
  run('x', H, 3.2, H + T / 2);
  run('z', -H, -H - T / 2, H + T / 2);
  run('z', H, -H - T / 2, H + T / 2);
  merlons('x', -H, -H - T / 2, H + T / 2);
  merlons('x', H, -H - T / 2, H + T / 2);
  merlons('z', -H, -H - T / 2, H + T / 2);
  merlons('z', H, -H - T / 2, H + T / 2);
  gate();
}