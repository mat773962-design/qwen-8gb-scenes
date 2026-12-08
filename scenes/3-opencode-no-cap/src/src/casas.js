import * as V from './voxel.js';

function house(cx, cz, w, d, h, roofC, wallC, seed) {
  V.add(cx, 0, cz, w, h, d, V.jitter(wallC, seed, 0.06));
  const t = 0.6;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      V.add(cx + sx * (w / 2 - 0.2), 0, cz + sz * (d / 2 - 0.2), t, h + 0.1, t, 0x6b4a2a);
    }
  }
  V.add(cx, 0, cz + d / 2 + 0.05, 1.2, 2.2, 0.3, 0x5a3d20);
  V.add(cx - w / 4, 1.5, cz + d / 2 + 0.05, 1, 1, 0.3, 0x2a2a2a);
  V.add(cx + w / 4, 1.5, cz + d / 2 + 0.05, 1, 1, 0.3, 0x2a2a2a);
  V.add(cx, 1.5, cz - d / 2 - 0.05, 1, 1, 0.3, 0x2a2a2a);
  let y = h;
  for (let i = 0; i < 3; i++) {
    V.add(cx, y, cz, w + 0.8, 0.9, (d + 0.8) * (1 - i / 3.4), V.jitter(roofC, seed + i * 3, 0.06));
    y += 0.9;
  }
  V.add(cx + w / 4, h, cz - d / 4, 0.8, 2.8, 0.8, 0x8a8a8a);
}

function barn(cx, cz, w, d) {
  V.add(cx, 0, cz, w, 3.6, d, V.jitter(0x7a5a3a, 30, 0.06));
  V.add(cx, 0, cz + d / 2 + 0.05, 2.4, 2.8, 0.3, 0x4a3018);
  let y = 3.6;
  for (let i = 0; i < 3; i++) {
    V.add(cx, y, cz, w + 0.8, 0.9, (d + 0.8) * (1 - i / 3.4), V.jitter(0x8a8a8a, 31 + i, 0.05));
    y += 0.9;
  }
}

function well(cx, cz) {
  V.add(cx, 0, cz, 2.4, 1, 2.4, V.jitter(0x8f8b82, 40, 0.05));
  V.add(cx, 0.6, cz, 1.4, 0.5, 1.4, 0x274a6a);
  V.add(cx - 1, 1, cz, 0.3, 2, 0.3, 0x6b4a2a);
  V.add(cx + 1, 1, cz, 0.3, 2, 0.3, 0x6b4a2a);
  V.add(cx, 2.8, cz, 2.8, 0.5, 1.8, 0x9c4a38);
}

function fence(x0, z0, x1, z1) {
  const dx = Math.sign(x1 - x0), dz = Math.sign(z1 - z0);
  const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) / 2;
  for (let i = 0; i <= n; i++) {
    const x = x0 + dx * i * 2, z = z0 + dz * i * 2;
    V.add(x, 0, z, 0.3, 1.2, 0.3, 0x6b4a2a);
    if (i < n) {
      if (dx) V.add(x + dx, 0.7, z, 2, 0.25, 0.2, 0x7a5a3a);
      else V.add(x, 0.7, z + dz, 0.2, 0.25, 2, 0x7a5a3a);
    }
  }
}

function field(cx, cz, w, d) {
  V.add(cx, 0, cz, w, 0.2, d, V.jitter(0x7a5a36, 50, 0.06));
  for (let z = cz - d / 2 + 1; z < cz + d / 2; z += 2) {
    V.add(cx, 0.2, z, w - 1, 0.35, 0.8, V.jitter(0x5f4527, z, 0.05));
  }
}

export function build() {
  house(-16, 40, 6, 5, 3.4, 0x9c4a38, 0xd8cfc0, 1);
  house(-27, 46, 7, 5, 3.6, 0x7a5a3a, 0xcfc4b0, 2);
  house(-14, 53, 5, 5, 3.2, 0xc9a24a, 0xd8cfc0, 3);
  house(-25, 60, 6, 6, 3.4, 0x9c4a38, 0xcfc4b0, 4);
  house(-17, 68, 5, 4, 3.2, 0x7a5a3a, 0xd8cfc0, 5);
  house(14, 38, 6, 5, 3.4, 0xc9a24a, 0xd8cfc0, 6);
  house(25, 44, 6, 5, 3.6, 0x9c4a38, 0xcfc4b0, 7);
  house(16, 53, 5, 5, 3.2, 0x7a5a3a, 0xd8cfc0, 8);
  house(27, 60, 7, 5, 3.4, 0xc9a24a, 0xcfc4b0, 9);
  barn(-32, 36, 5, 9);
  field(-30, 74, 16, 12);
  fence(-39, 67, -39, 81);
  fence(-39, 81, -21, 81);
  fence(-21, 81, -21, 67);
  well(-20, 50);
  barn(-14, 0, 5, 10);
  barn(14, 0, 5, 10);
  barn(0, -14, 9, 4);
}