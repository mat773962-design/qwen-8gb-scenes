import * as V from './voxel.js';

const STONE = 0xa8a296;
const DARK = 0x847e72;
const ROOF = 0x9c4a38;

function body() {
  for (let y = 0; y < 16; y += 2) {
    V.add(0, y, 0, 12, 2, 12, V.jitter(STONE, y * 3.7, 0.05));
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      V.add(sx * 6, 0, sz * 6, 2.6, 17, 2.6, V.jitter(DARK, sx * 11 + sz * 5, 0.05));
      V.add(sx * 6, 17, sz * 6, 3.2, 1.2, 3.2, V.jitter(STONE, sx + sz, 0.05));
    }
  }
  V.add(0, 8, 0, 12.6, 0.5, 12.6, V.jitter(DARK, 40, 0.04));
}

function merlons() {
  const e = 6 - 0.8;
  for (let t = -e; t <= e + 0.01; t += 2.8) {
    V.add(t, 16, -e, 1.6, 1.5, 1.6, V.jitter(STONE, t, 0.06));
    V.add(t, 16, e, 1.6, 1.5, 1.6, V.jitter(STONE, t + 1, 0.06));
    V.add(-e, 16, t, 1.6, 1.5, 1.6, V.jitter(STONE, t + 2, 0.06));
    V.add(e, 16, t, 1.6, 1.5, 1.6, V.jitter(STONE, t + 3, 0.06));
  }
}

function centralTower() {
  for (let y = 16; y < 25; y += 2) {
    V.add(0, y, 0, 6, 2, 6, V.jitter(STONE, y * 5.1, 0.05));
  }
  let w = 7.6, y = 25;
  for (let i = 0; i < 5; i++) {
    V.add(0, y, 0, w, 1.2, w, V.jitter(ROOF, 60 + i, 0.06));
    w -= 1.5;
    y += 1.2;
  }
  V.add(0, y, 0, 0.4, 2.4, 0.4, 0x232323);
  V.add(0.9, y + 1.4, 0, 1.6, 1, 0.2, 0xb03030);
}

function openings() {
  V.add(0, 0, 6.1, 3.2, 5, 0.6, V.jitter(0x5a3d20, 70, 0.07));
  V.add(-1.9, 0, 6.1, 0.7, 5.6, 0.8, DARK);
  V.add(1.9, 0, 6.1, 0.7, 5.6, 0.8, DARK);
  V.add(0, 5.4, 6.1, 4.2, 0.7, 0.8, DARK);
  V.add(0, 0.1, 7.2, 4.4, 0.5, 2, V.jitter(DARK, 71, 0.04));
  for (const y of [5, 10.5]) {
    for (const t of [-3, 0, 3]) {
      V.add(t, y, 6.1, 0.8, 1.5, 0.4, 0x232323);
      V.add(t, y, -6.1, 0.8, 1.5, 0.4, 0x232323);
      V.add(6.1, y, t, 0.4, 1.5, 0.8, 0x232323);
      V.add(-6.1, y, t, 0.4, 1.5, 0.8, 0x232323);
    }
  }
}

export function build() {
  V.add(0, 0, 0, 20, 0.3, 20, V.jitter(0x8f8b82, 80, 0.05));
  body();
  merlons();
  centralTower();
  openings();
}