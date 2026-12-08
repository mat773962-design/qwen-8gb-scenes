import { Voxels } from './voxel.js';

const PIEDRA = [0x9aa0a8, 0x8f959d, 0xa7adb4, 0x848a92];
const TEJADO = [0x9c4a2f, 0x8a3f28, 0xa8553a];
const RANURA = 0x2e3138;

function torre(b, cx, cz, radio, alto, conTecho, sem) {
  let i = sem;
  for (let y = 1; y <= alto; y++) {
    for (let x = -radio; x <= radio; x++) {
      for (let z = -radio; z <= radio; z++) {
        const d = Math.hypot(x, z);
        if (d > radio + 0.35) continue;
        const col = (y % 5 === 0) ? 0x7e848c : PIEDRA[(i++) % PIEDRA.length];
        b.add(cx + x, y, cz + z, col);
      }
    }
  }
  for (let y = 3; y < alto; y += 5) {
    b.add(cx, y, cz + radio, RANURA);
    b.add(cx, y, cz - radio, RANURA);
    b.add(cx + radio, y, cz, RANURA);
    b.add(cx - radio, y, cz, RANURA);
  }
  if (conTecho) {
    let r = radio + 0.4;
    let y = alto + 1;
    while (r > 0.55) {
      for (let x = -4; x <= 4; x++)
        for (let z = -4; z <= 4; z++)
          if (Math.hypot(x, z) <= r + 0.3) b.add(cx + x, y, cz + z, TEJADO[Math.abs(x * 3 + z * 5 + y) % 3]);
      r -= 0.62;
      y++;
    }
    b.add(cx, y, cz, 0x6e3420);
  } else {
    for (let x = -radio - 1; x <= radio + 1; x++)
      for (let z = -radio - 1; z <= radio + 1; z++) {
        const d = Math.hypot(x, z);
        if (d > radio + 0.6 || d < radio - 1.1) continue;
        if (((x + z) & 1) === 0) b.add(cx + x, alto + 1, cz + z, PIEDRA[(i++) % 4]);
      }
    for (let fy = alto + 1; fy <= alto + 5; fy++) b.add(cx, fy, cz, 0x5c3d22);
    b.caja(cx + 1, alto + 3, cz, cx + 2, alto + 5, cz, 0xc0392b);
  }
}

export function construirTorres() {
  const b = new Voxels();
  torre(b, 20, 20, 3.6, 11, true, 1);
  torre(b, -20, 20, 3.6, 11, true, 5);
  torre(b, 20, -20, 3.6, 11, true, 9);
  torre(b, -20, -20, 3.6, 11, true, 13);
  torre(b, 5, 20, 2.3, 12, false, 3);
  torre(b, -5, 20, 2.3, 12, false, 7);
  return b.malla();
}