// Capilla voxel del patio: nave, campanario y huerto adyacente.
const TEJO = [0xa8452e, 0x933a26, 0xb5503a];

function hash(x, z) {
  const s = Math.sin(x * 61.7 + z * 97.3) * 19283.77;
  return s - Math.floor(s);
}

export function construirCapilla(ctx, x, z, base) {
  const { voxel } = ctx;
  capilla(ctx, x, z, base);
  // huerto con setos junto a la capilla
  for (let i = 0; i < 5; i++) {
    voxel('arbusto', x - 39, base + 0.7, z + i * 3, 1.2, 1.4, 2.6, 0x3f7a2e);
  }
  for (let gx = 0; gx < 3; gx++) {
    for (let gz = 0; gz < 4; gz++) {
      voxel('cultivo', x - 36.5 + gx * 2.2, base + 0.4, z + 1 + gz * 3, 1.8, 0.8, 2.4,
        gz % 2 ? 0x7a9c3a : 0x8fae4a);
    }
  }
}

// capilla voxel: nave + campanario con cruz dorada
function capilla(ctx, x, z, base) {
  const { voxel } = ctx;
  const PAL = [0xb5ab97, 0xa89e8a, 0xbfb5a1];
  const ancho = 5, prof = 9, alto = 7;
  for (let y = 0; y < alto; y += 1.75) {
    for (let px = -ancho / 2; px <= ancho / 2; px += 1.6) {
      const c = PAL[Math.floor(hash(px * 5 + y, z) * PAL.length)];
      voxel('muro', x + px, base + y + 0.9, z - prof / 2, 1.7, 1.85, 1, c);
      if (!(Math.abs(px) < 1.2 && y < 3.5)) {
        voxel('muro', x + px, base + y + 0.9, z + prof / 2, 1.7, 1.85, 1, c);
      }
    }
    for (let pz = -prof / 2 + 1.6; pz <= prof / 2 - 1.6; pz += 1.6) {
      const c = PAL[Math.floor(hash(x + pz, y * 3) * PAL.length)];
      voxel('muro', x - ancho / 2, base + y + 0.9, z + pz, 1, 1.85, 1.7, c);
      voxel('muro', x + ancho / 2, base + y + 0.9, z + pz, 1, 1.85, 1.7, c);
    }
  }
  // ventanas ojivas oscuras
  for (const pz of [-2.5, 0.5]) {
    voxel('ventana', x - ancho / 2 - 0.3, base + 4, z + pz, 0.8, 2.2, 1.1, 0x2a2d3a);
    voxel('ventana', x + ancho / 2 + 0.3, base + 4, z + pz, 0.8, 2.2, 1.1, 0x2a2d3a);
  }
  voxel('ventana', x, base + 4.5, z - prof / 2 - 0.3, 1.2, 2.4, 0.8, 0x2a2d3a);
  // puerta de madera
  voxel('maderaOscura', x, base + 1.8, z + prof / 2 + 0.2, 2.2, 3.6, 0.5, 0x4a3520);
  // tejado a dos aguas (cumbrera en Z)
  const yTej = base + alto;
  for (let i = 0; i <= 4; i++) {
    const xo = (i / 4) * (ancho / 2 + 0.8);
    const y = yTej + (1 - i / 4) * 3;
    voxel('tejado', x + xo, y, z, 1.4, 0.9, prof + 1.6, TEJO[i % TEJO.length]);
    voxel('tejado', x - xo, y, z, 1.4, 0.9, prof + 1.6, TEJO[i % TEJO.length]);
  }
  voxel('tejadoOsc', x, yTej + 3.4, z, 1, 0.8, prof + 2, 0x6e2c1c);
  // campanario pequeño en la fachada
  const tx = x, tz = z + prof / 2 - 1;
  for (let y = 0; y < 6; y += 1.5) {
    voxel('muro', tx, yTej + 1 + y, tz, 3, 1.6, 3, PAL[y % PAL.length]);
  }
  voxel('ventana', tx, yTej + 5.6, tz + 1.6, 1.4, 1.8, 0.6, 0x2a2d3a);
  // tejado del campanario y cruz
  voxel('tejado', tx, yTej + 7.4, tz, 3.6, 0.8, 3.6, TEJO[0]);
  voxel('tejado', tx, yTej + 8.2, tz, 2.2, 0.8, 2.2, TEJO[1]);
  voxel('tejado', tx, yTej + 9, tz, 1, 1, 1, TEJO[2]);
  voxel('piedraClara', tx, yTej + 10, tz, 0.35, 1.6, 0.35, 0xd9b23b);
  voxel('piedraClara', tx, yTej + 10.3, tz, 1.2, 0.35, 0.35, 0xd9b23b);
}