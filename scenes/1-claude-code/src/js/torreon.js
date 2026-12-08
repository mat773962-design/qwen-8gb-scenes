// Torre del homenaje (keep) voxel en el centro del patio.
const PIEDRA = [0x9a968a, 0x8f8b80, 0xa39f92, 0x94908a];
const TEJO = [0xa8452e, 0x933a26, 0xb5503a];

function hash(x, z) {
  const s = Math.sin(x * 71.3 + z * 39.7) * 31578.65;
  return s - Math.floor(s);
}

export function construirTorreon(ctx) {
  const { voxel } = ctx;
  const cx = 0, cz = -4, BASE = 2;
  const W = 8;        // semiancho (x)
  const D = 10;       // semiprofundo (z)
  const ALTO = 22;

  // muros exteriores del keep con textura voxel
  for (let y = 0; y < ALTO; y += 2) {
    for (let x = -W; x <= W; x += 2) {
      const c = PIEDRA[Math.floor(hash(x * 3 + y, cz) * PIEDRA.length)];
      voxel('muro', cx + x, BASE + y + 1, cz - D, 2, 2, 2.4, c);
      voxel('muro', cx + x, BASE + y + 1, cz + D, 2, 2, 2.4, c);
    }
    for (let z = -D + 2; z <= D - 2; z += 2) {
      const c = PIEDRA[Math.floor(hash(cz + z, y * 5) * PIEDRA.length)];
      voxel('muro', cx - W, BASE + y + 1, cz + z, 2.4, 2, 2, c);
      voxel('muro', cx + W, BASE + y + 1, cz + z, 2.4, 2, 2, c);
    }
  }

  // puerta doble del keep (sur), arco de madera
  const PY = 7;
  for (let x = -3; x <= 3; x += 1.5) {
    for (let y = 0; y < PY; y += 1.5) {
      const arco = y > PY - 3 && Math.abs(x) > (PY - 1 - y) * 0.9;
      if (!arco) voxel('madera', cx + x, BASE + y + 0.75, cz + D + 0.4, 1.6, 1.6, 1, 0x5d3f23);
    }
  }
  voxel('piedraClara', cx, BASE + PY + 1.2, cz + D + 0.3, 8, 2, 2.8, 0xb0aa98);

  // ventanas con tracería simple
  for (const y of [6, 12, 18]) {
    for (const x of [-5, 0, 5]) {
      if (y === 6 && x === 0) continue;
      ventana(ctx, voxel, cx + x, BASE + y, cz - D - 0.4);
      if (!(y === 6)) ventana(ctx, voxel, cx + x, BASE + y, cz + D + 0.4);
    }
    ventanaLateral(voxel, cx - W - 0.4, BASE + y, cz);
    ventanaLateral(voxel, cx + W + 0.4, BASE + y, cz);
  }

  // cornisa y almenas alrededor de la azotea
  const yTop = BASE + ALTO;
  for (let x = -W - 1; x <= W + 1; x += 2) {
    voxel('cornisa', cx + x, yTop + 0.5, cz - D - 1, 2, 1, 3.4, 0x86826f);
    voxel('cornisa', cx + x, yTop + 0.5, cz + D + 1, 2, 1, 3.4, 0x86826f);
    if ((x + W + 1) % 4 === 0) {
      voxel('muro', cx + x, yTop + 2, cz - D - 1, 2, 2, 2, PIEDRA[2]);
      voxel('muro', cx + x, yTop + 2, cz + D + 1, 2, 2, 2, PIEDRA[2]);
    }
  }
  for (let z = -D; z <= D; z += 2) {
    voxel('cornisa', cx - W - 1, yTop + 0.5, cz + z, 3.4, 1, 2, 0x86826f);
    voxel('cornisa', cx + W + 1, yTop + 0.5, cz + z, 3.4, 1, 2, 0x86826f);
    if ((z + D) % 4 === 0) {
      voxel('muro', cx - W - 1, yTop + 2, cz + z, 2, 2, 2, PIEDRA[2]);
      voxel('muro', cx + W + 1, yTop + 2, cz + z, 2, 2, 2, PIEDRA[2]);
    }
  }

  // tejado a dos aguas voxel sobre la azotea interior
  tejadoAguas(voxel, cx, cz, yTop + 1, W + 1, D + 1, 8);

  // cuatro almenas en esquinas + antorchas de la puerta
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const ex = cx + sx * (W + 1), ez = cz + sz * (D + 1);
    for (let y = 0; y < 4; y += 2) voxel('muro', ex, yTop + 1 + y, ez, 3, 2, 3, PIEDRA[1]);
    voxel('antorcha', ex, yTop + 6, ez, 0.5, 1.6, 0.5, 0x4a3520);
    voxel('fuego', ex, yTop + 7.2, ez, 0.9, 1, 0.9, 0xff9a2e);
  }
  // antorchas junto a la puerta del keep
  for (const sx of [-5, 5]) {
    voxel('antorcha', cx + sx, BASE + 6, cz + D + 1.2, 0.5, 1.6, 0.5, 0x4a3520);
    voxel('fuego', cx + sx, BASE + 7.2, cz + D + 1.2, 0.9, 1, 0.9, 0xff9a2e);
  }

  // estandartes colgantes en la fachada sur del keep
  const COLORES = [0xb03028, 0xd9b23b, 0x2e5d9c];
  let k = 0;
  for (const sx of [-6, 0, 6]) {
    if (sx === 0) continue; // no tapar la puerta
    estandarteKeep(voxel, cx + sx, cz + D + 1.4, BASE + 14, COLORES[k++ % 3]);
  }
  estandarteKeep(voxel, cx - W - 1.4, cz, BASE + 14, COLORES[k++ % 3], true);
  estandarteKeep(voxel, cx + W + 1.4, cz, BASE + 14, COLORES[k++ % 3], true);
}

// estandarte voxel colgado de la fachada (yArriba = borde superior del asta)
function estandarteKeep(voxel, x, z, yArriba, color, ejeX = false) {
  const sx = ejeX ? 0.5 : 2.4;
  const sz = ejeX ? 2.4 : 0.5;
  voxel('maderaOscura', x, yArriba + 0.4, z, ejeX ? 0.4 : 3, 0.4, ejeX ? 3 : 0.4, 0x4a3520);
  for (let i = 0; i < 5; i++) {
    const e = i === 4 ? 0.55 : 1;
    voxel('tela', x, yArriba - 0.8 - i * 1.4, z, sx * e, 1.5, sz * e, color);
  }
  voxel('tela', x, yArriba - 7.6, z, sx * 0.5, 1, sz * 0.5, color);
  voxel('piedraClara', x, yArriba - 3, z + (ejeX ? 0 : 0.3), ejeX ? 0.3 : 0.9, 0.9, ejeX ? 0.9 : 0.3, 0xd9b23b);
}

function ventana(ctx, voxel, x, y, z) {
  voxel('ventana', x, y, z, 1.6, 2.6, 1, 0x23262b);
  voxel('piedraClara', x, y + 1.6, z, 2.2, 0.7, 1.2, 0xb0aa98);
}
function ventanaLateral(voxel, x, y, z) {
  voxel('ventana', x, y, z, 1, 2.6, 1.6, 0x23262b);
  voxel('piedraClara', x, y + 1.6, z, 1.2, 0.7, 2.2, 0xb0aa98);
}

// tejado a dos aguas: hileras de cajas que suben hacia la cumbrera (a lo largo de X)
function tejadoAguas(voxel, cx, cz, y0, W, D, alto) {
  const pasos = Math.ceil(D);
  for (let i = 0; i <= pasos; i++) {
    const zOff = -D + (i / pasos) * D;      // mitad sur
    const y = y0 + (i / pasos) * alto;
    const c = TEJO[i % TEJO.length];
    voxel('tejado', cx, y, cz + zOff, W * 2 + 3, 1.1, (D / pasos) + 0.6, c);
    voxel('tejado', cx, y, cz - zOff, W * 2 + 3, 1.1, (D / pasos) + 0.6, c);
  }
  // cumbrera
  voxel('tejadoOsc', cx, y0 + alto + 0.4, cz, W * 2 + 3.4, 1, 1.4, 0x6e2c1c);
}