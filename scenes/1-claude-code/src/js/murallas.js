// Murallas perimetrales voxel con almenas, contrafuertes y portillo de arco.
const PIEDRA = [0x9a968a, 0x8f8b80, 0xa39f92, 0x94908a];

function hash(x, z) {
  const s = Math.sin(x * 91.7 + z * 47.3) * 24634.6345;
  return s - Math.floor(s);
}

export function construirMurallas(ctx) {
  const { voxel } = ctx;
  const L = 26;          // semilado de la muralla
  const G = 3;           // grosor
  const BASE = 2;        // altura del patio
  const ALTO = 10;

  function muro(eje, fijo, desde, hasta) {
    for (let t = desde; t <= hasta; t += 2) {
      for (let y = 0; y < ALTO; y += 2) {
        const cx = eje === 'x' ? t : fijo;
        const cz = eje === 'x' ? fijo : t;
        const c = PIEDRA[Math.floor(hash(t * 3 + y, fijo * 7) * PIEDRA.length)];
        voxel('muro', cx, BASE + y + 1, cz, G, 2, G, c);
      }
      // cornisa saliente
      const cx = eje === 'x' ? t : fijo;
      const cz = eje === 'x' ? fijo : t;
      voxel('cornisa', cx, BASE + ALTO + 0.5, cz, G + 0.8, 1, G + 0.8, 0x86826f);
      // almenas
      if ((t - desde) % 4 === 0) {
        voxel('muro', cx, BASE + ALTO + 2, cz, G, 2, G, PIEDRA[2]);
      }
    }
  }

  // cuatro lados; el sur deja hueco para la puerta (x entre -5 y 5)
  muro('x', -L, -L, L);
  muro('z', -L, -L, L);
  muro('z', L, -L, L);
  muro('x', L, -L, -7);
  muro('x', L, 7, L);

  // torre de la puerta: maciza con arco voxel
  const ARCO_W = 6;      // semiancho del hueco
  const ARCO_H = 9;      // altura del arranque del arco
  for (let x = -10; x <= 10; x += 2) {
    for (let y = 0; y < 16; y += 2) {
      const dx = Math.abs(x);
      // hueco: rectángulo hasta ARCO_H, luego semicírculo
      const techoArco = dx <= ARCO_W
        ? ARCO_H + Math.sqrt(Math.max(0, ARCO_W * ARCO_W - dx * dx))
        : 0;
      const esHueco = dx <= ARCO_W - 1 && y + 1 < techoArco;
      if (esHueco) continue;
      const c = PIEDRA[Math.floor(hash(x * 5, y * 3) * PIEDRA.length)];
      voxel('muro', x, BASE + y + 1, L, 2, 2, G, c);
    }
  }
  // dovela central decorativa sobre el arco
  voxel('piedraClara', 0, BASE + ARCO_H + ARCO_W + 1.2, L + 0.3, 2.6, 2.6, G + 0.6, 0xb0aa98);
  // almenas de la torre-portal
  for (let x = -10; x <= 10; x += 4) {
    voxel('muro', x, BASE + 17, L, 2, 2, G, PIEDRA[2]);
    voxel('cornisa', x, BASE + 16, L, 2.8, 1, G + 0.8, 0x86826f);
  }

  // hojas de madera abiertas hacia fuera, pegadas a las jambas
  for (const sx of [-1, 1]) {
    voxel('madera', sx * (ARCO_W + 1), BASE + 5, L + G / 2 + 0.9, 1.2, 10, 2.6, 0x5d3f23);
    for (let y = 1; y <= 9; y += 3) {
      voxel('hierro', sx * (ARCO_W + 1), BASE + y, L + G / 2 + 0.9, 1.4, 0.6, 2.8, 0x33383d);
    }
  }
  // rejilla (tradicional) medio subida dentro del arco
  const REJ = BASE + ARCO_H - 1;   // borde inferior de la rejilla
  for (let x = -4.5; x <= 4.5; x += 1.5) {
    voxel('hierro', x, REJ + 2, L, 0.35, 4.5, 0.35, 0x33383d);
  }
  for (let y = 0; y < 3; y++) {
    voxel('hierro', 0, REJ + 0.6 + y * 1.5, L, 9.5, 0.35, 0.35, 0x33383d);
  }
  // antorchas en las jambas
  for (const sx of [-1, 1]) {
    voxel('antorcha', sx * (ARCO_W + 2.2), BASE + 6, L + G / 2 + 0.4, 0.5, 1.6, 0.5, 0x4a3520);
    voxel('fuego', sx * (ARCO_W + 2.2), BASE + 7.2, L + G / 2 + 0.4, 0.9, 1, 0.9, 0xff9a2e);
  }
  // ménsulas (matacanes) bajo la cornisa de la torre-portal
  for (let x = -10; x <= 10; x += 2) {
    voxel('cornisa', x, BASE + 15.2, L + 1.4, 2, 1, 5, 0x86826f);
  }
  // estandartes en la fachada del portal (cuelgan de la cornisa superior)
  for (const sx of [-7, 7]) {
    estandarte(voxel, sx, L + 2.2, BASE + 12, sx < 0 ? 0xb03028 : 0x2e5d9c);
  }
  // escudo dorado sobre el arco
  voxel('piedraClara', 0, BASE + ARCO_H + ARCO_W + 3.4, L + 1.8, 1.8, 2.2, 0.6, 0xd9b23b);

  // contrafuertes exteriores cada 9
  for (let t = -18; t <= 18; t += 9) {
    contrafuerte(voxel, t, -L - 2.5, BASE);
    contrafuerte(voxel, t, L + 2.5, BASE);
    contrafuerte(voxel, -L - 2.5, t, BASE);
    contrafuerte(voxel, L + 2.5, t, BASE);
  }

  // estandartes colgando del paramento exterior (solo norte, este y oeste)
  const colores = [0xb03028, 0x2e5d9c, 0xd9b23b];
  let k = 0;
  for (const t of [-16, 0, 16]) {
    banderola(voxel, t, -L - 2.6, BASE, colores[k++ % 3]);
    banderola(voxel, -L - 2.6, t, BASE, colores[k++ % 3], true);
    banderola(voxel, L + 2.6, t, BASE, colores[k++ % 3], true);
  }
  // antorchas sobre la cornisa (interior)
  for (const t of [-20, -10, 0, 10, 20]) {
    for (const [ax, az] of [[t, -L + 1.8], [t, L - 1.8], [-L + 1.8, t], [L - 1.8, t]]) {
      voxel('antorcha', ax, BASE + ALTO + 1.6, az, 0.4, 1.4, 0.4, 0x4a3520);
      voxel('fuego', ax, BASE + ALTO + 2.6, az, 0.8, 0.9, 0.8, 0xff9a2e);
    }
  }
}

// estandarte colgado de la fachada sur del portal (y = borde superior del paño)
function estandarte(voxel, x, z, yArriba, color) {
  voxel('maderaOscura', x, yArriba + 0.4, z, 3.2, 0.4, 0.4, 0x4a3520);
  for (let i = 0; i < 5; i++) {
    const estrech = i === 4 ? 0.55 : 1;
    voxel('tela', x, yArriba - 0.8 - i * 1.4, z, 2.4 * estrech, 1.5, 0.5, color);
  }
  voxel('tela', x, yArriba - 7.6, z, 1.2, 1, 0.5, color);
  voxel('piedraClara', x, yArriba - 3, z + 0.3, 0.9, 0.9, 0.3, 0xd9b23b);
}

function banderola(voxel, x, z, base, color, ejeZ = false) {
  const sx = ejeZ ? 0.5 : 2.6;
  const sz = ejeZ ? 2.6 : 0.5;
  // asta horizontal + paño cayendo
  voxel('maderaOscura', x, base + 8.6, z, ejeZ ? 0.4 : 3.4, 0.4, ejeZ ? 3.4 : 0.4, 0x4a3520);
  for (let y = 0; y < 5; y++) {
    const estrech = y === 4 ? 0.6 : 1;
    voxel('tela', x, base + 7.6 - y * 1.5, z, sx * estrech, 1.5, sz * estrech, color);
  }
  // punta en V
  voxel('tela', x, base + 1.2, z, sx * 0.4, 1, sz * 0.4, color);
}

function contrafuerte(voxel, x, z, base) {
  for (let y = 0; y < 8; y += 2) {
    voxel('muro', x, base + y + 1, z, 2.6, 2, 2.6, y < 6 ? 0x8a867a : 0x7c7869);
  }
}