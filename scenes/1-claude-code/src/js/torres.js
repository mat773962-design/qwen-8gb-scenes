// Torres voxel en las cuatro esquinas: dos redondas con cono, dos cuadradas.
const PIEDRA = [0x9a968a, 0x8f8b80, 0xa39f92, 0x94908a];
const TEJO = [0xa8452e, 0x933a26, 0xb5503a];

function hash(x, z) {
  const s = Math.sin(x * 57.31 + z * 113.9) * 12578.123;
  return s - Math.floor(s);
}

export function construirTorres(ctx) {
  const { voxel } = ctx;
  const L = 26, BASE = 2;

  torreRedonda(voxel, -L, -L, BASE, 16);
  torreRedonda(voxel, L, -L, BASE, 16);
  torreCuadrada(voxel, -L, L, BASE);
  torreCuadrada(voxel, L, L, BASE);
}

// torre cilíndrica voxel con tejado cónico
function torreRedonda(voxel, cx, cz, base, alto) {
  const R = 4.5;
  for (let y = 0; y < alto; y += 1.5) {
    // anillo de voxels: perímetro de círculo aproximado con cajas
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const x = cx + Math.cos(a) * R;
      const z = cz + Math.sin(a) * R;
      const c = PIEDRA[Math.floor(hash(x + y, z) * PIEDRA.length)];
      voxel('muro', x, base + y + 0.75, z, 2.2, 1.6, 2.2, c);
    }
    // relleno interior solo en la base (ahorro de geometría)
    if (y < 3) {
      voxel('muroRelleno', cx, base + y + 0.75, cz, R * 1.6, 1.6, R * 1.6, 0x7c7869);
    }
  }
  // plataforma de almenas
  const yTop = base + alto;
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const x = cx + Math.cos(a) * (R + 0.6);
    const z = cz + Math.sin(a) * (R + 0.6);
    voxel('muro', x, yTop + 0.6, z, 2.2, 1.2, 2.2, PIEDRA[2]);
    if (i % 2 === 0) voxel('muro', x, yTop + 1.9, z, 2, 1.6, 2, PIEDRA[1]);
  }
  // cono de tejado voxel (capas que encogen)
  let r = R + 0.5, y = yTop + 1.4;
  let ti = 0;
  while (r > 0.4) {
    const steps = Math.max(6, Math.floor(r * 5));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2 + ti * 0.2;
      const x = cx + Math.cos(a) * r * 0.8;
      const z = cz + Math.sin(a) * r * 0.8;
      const c = TEJO[ti % TEJO.length];
      voxel('tejado', x, y, z, 1.8, 1.2, 1.8, c);
    }
    // capa maciza central para que se vea cierre
    voxel('tejado', cx, y, cz, r * 1.5, 1.2, r * 1.5, TEJO[ti % TEJO.length]);
    r -= 0.75;
    y += 1.1;
    ti++;
  }
  // punta y asta (la bandera animada va en nubes.js)
  voxel('tejado', cx, y + 0.5, cz, 0.8, 1.6, 0.8, 0xd9b23b);
  voxel('asta', cx, y + 2.4, cz, 0.3, 3.4, 0.3, 0x4a3520);
}

// torre cuadrada con almenas y pequeña azotea
function torreCuadrada(voxel, cx, cz, base) {
  const W = 4;   // semiancho
  const alto = 14;
  for (let y = 0; y < alto; y += 2) {
    // cuatro paredes de grosor 2 con hueco interior
    pared(voxel, cx, cz, W, y, base);
  }
  const yTop = base + alto;
  // cornisa
  for (let s = -W; s <= W; s += 2) {
    voxel('cornisa', cx + s, yTop + 0.5, cz - W - 0.5, 2, 1, 3, 0x86826f);
    voxel('cornisa', cx + s, yTop + 0.5, cz + W + 0.5, 2, 1, 3, 0x86826f);
    voxel('cornisa', cx - W - 0.5, yTop + 0.5, cz + s, 3, 1, 2, 0x86826f);
    voxel('cornisa', cx + W + 0.5, yTop + 0.5, cz + s, 3, 1, 2, 0x86826f);
  }
  // almenas
  for (let s = -W; s <= W; s += 4) {
    for (const [ox, oz] of [[s, -W - 0.5], [s, W + 0.5], [-W - 0.5, s], [W + 0.5, s]]) {
      voxel('muro', cx + ox, yTop + 2, cz + oz, 2, 2, 2, PIEDRA[2]);
    }
  }
  // pequeñas ventanas flecha
  for (const y2 of [5, 9]) {
    voxel('ventana', cx, base + y2, cz - W - 0.6, 0.8, 2.2, 1, 0x23262b);
    voxel('ventana', cx, base + y2, cz + W + 0.6, 0.8, 2.2, 1, 0x23262b);
    voxel('ventana', cx - W - 0.6, base + y2, cz, 1, 2.2, 0.8, 0x23262b);
    voxel('ventana', cx + W + 0.6, base + y2, cz, 1, 2.2, 0.8, 0x23262b);
  }
}

function pared(voxel, cx, cz, W, y, base) {
  const c = PIEDRA[Math.floor(hash(cx + y, cz - y) * PIEDRA.length)];
  // paredes con hueco central: 4 tiras
  voxel('muro', cx, base + y + 1, cz - W, W * 2 + 2, 2, 2, c);
  voxel('muro', cx, base + y + 1, cz + W, W * 2 + 2, 2, 2, c);
  voxel('muro', cx - W, base + y + 1, cz, 2, 2, W * 2 - 2, c);
  voxel('muro', cx + W, base + y + 1, cz, 2, 2, W * 2 - 2, c);
}

