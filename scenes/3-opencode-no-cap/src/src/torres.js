import * as V from './voxel.js';

const STONE = 0x9b968c;
const DARK = 0x7d786e;
const ROOF = 0x9c4a38;

function cornerTower(cx, cz) {
  const s = 7;
  for (let y = 0; y < 12; y += 2) {
    V.add(cx, y, cz, s, 2, s, V.jitter(STONE, cx * 3.1 + cz * 7.7 + y, 0.06));
  }
  V.add(cx, 5.6, cz, s + 0.5, 0.5, s + 0.5, V.jitter(DARK, 5, 0.05));
  V.add(cx, 12, cz, s + 2.4, 1.4, s + 2.4, V.jitter(STONE, 6, 0.05));
  const e = (s + 2.4) / 2 - 0.8;
  for (let t = -e; t <= e + 0.01; t += 2.4) {
    V.add(cx + t, 13.4, cz - e, 1.4, 1.4, 1.4, V.jitter(STONE, t, 0.06));
    V.add(cx + t, 13.4, cz + e, 1.4, 1.4, 1.4, V.jitter(STONE, t + 1, 0.06));
    V.add(cx - e, 13.4, cz + t, 1.4, 1.4, 1.4, V.jitter(STONE, t + 2, 0.06));
    V.add(cx + e, 13.4, cz + t, 1.4, 1.4, 1.4, V.jitter(STONE, t + 3, 0.06));
  }
  V.add(cx, 7, cz - s / 2 - 0.1, 0.7, 1.6, 0.4, 0x232323);
  V.add(cx, 7, cz + s / 2 + 0.1, 0.7, 1.6, 0.4, 0x232323);
  V.add(cx - s / 2 - 0.1, 7, cz, 0.4, 1.6, 0.7, 0x232323);
  V.add(cx + s / 2 + 0.1, 7, cz, 0.4, 1.6, 0.7, 0x232323);
  V.add(cx, 2.6, cz - s / 2 - 0.1, 0.7, 1.4, 0.4, 0x232323);
  V.add(cx, 2.6, cz + s / 2 + 0.1, 0.7, 1.4, 0.4, 0x232323);
}

function gateTower(cx, cz) {
  const s = 4.6;
  for (let y = 0; y < 11; y += 2) {
    V.add(cx, y, cz, s, 2, s, V.jitter(STONE, cx * 5.3 + y, 0.06));
  }
  V.add(cx, 5.4, cz, s + 0.5, 0.5, s + 0.5, V.jitter(DARK, 7, 0.05));
  V.add(cx, 11, cz, s + 1.4, 1.2, s + 1.4, V.jitter(STONE, 8, 0.05));
  const e = (s + 1.4) / 2 - 0.7;
  for (let t = -e; t <= e + 0.01; t += 2.1) {
    V.add(cx + t, 12.2, cz - e, 1.2, 1.2, 1.2, STONE);
    V.add(cx + t, 12.2, cz + e, 1.2, 1.2, 1.2, STONE);
    V.add(cx - e, 12.2, cz + t, 1.2, 1.2, 1.2, STONE);
    V.add(cx + e, 12.2, cz + t, 1.2, 1.2, 1.2, STONE);
  }
  let w = s + 0.6, y = 12.2;
  for (let i = 0; i < 4; i++) {
    V.add(cx, y, cz, w, 1, w, V.jitter(ROOF, 20 + i, 0.07));
    w -= 1.3; y += 1;
  }
  V.add(cx, y, cz, 0.5, 1.6, 0.5, 0x232323);
  V.add(cx, 6.5, cz - s / 2 - 0.1, 0.6, 1.4, 0.4, 0x232323);
  V.add(cx, 6.5, cz + s / 2 + 0.1, 0.6, 1.4, 0.4, 0x232323);
}

export function build() {
  cornerTower(-20, -20);
  cornerTower(20, -20);
  cornerTower(-20, 20);
  cornerTower(20, 20);
  gateTower(-6.5, 20);
  gateTower(6.5, 20);
}