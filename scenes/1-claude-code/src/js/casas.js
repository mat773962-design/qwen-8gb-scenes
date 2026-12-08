// Casas voxel: casas de la aldea exterior y construcciones del patio.
import { alturaTerreno } from './terreno.js';
import { construirCapilla } from './capilla.js';
const MADERA = [0x7a5a36, 0x6e5233, 0x86653e];
const TEJO = [0xa8452e, 0x933a26, 0xb5503a];
const TEJO_GRISES = [0x6b6f75, 0x5d6167, 0x777b82];
const PAJIZO = [0xc9a24a, 0xb8923f, 0xd4ad55];

function hash(x, z) {
  const s = Math.sin(x * 83.1 + z * 57.7) * 15273.31;
  return s - Math.floor(s);
}

// casa voxel: base de madera/piedra + tejado a dos aguas
export function construirCasa(ctx, x, z, base, ancho, prof, altoPared, tipo = 'teja') {
  const { voxel } = ctx;
  const hw = ancho / 2, hd = prof / 2;
  const palette = tipo === 'pajizo' ? PAJIZO : tipo === 'pizarra' ? TEJO_GRISES : TEJO;

  // paredes con entramado de madera
  for (let y = 0; y < altoPared; y += 1.6) {
    const esViga = (Math.round(y / 1.6) % 2 === 0);
    const c = esViga ? 0x5d4527 : MADERA[Math.floor(hash(x + y, z) * MADERA.length)];
    // pared trasera y frontal (con hueco para puerta en frontal)
    for (let px = -hw + 0.8; px <= hw - 0.8; px += 1.6) {
      const enPuerta = Math.abs(px) < 1.2 && y < 3.2;
      if (!enPuerta) voxel('casa', x + px, base + y + 0.8, z - hd, 1.7, 1.7, 0.8, c);
      const enVentana = Math.abs(Math.abs(px) - hw + 1.6) < 0.5 && y > 1.6 && y < altoPared - 1.6;
      if (enVentana) {
        voxel('ventana', x + px, base + y + 0.8, z + hd, 1.4, 1.4, 0.9, 0x2a2d24);
      } else {
        voxel('casa', x + px, base + y + 0.8, z + hd, 1.7, 1.7, 0.8, c);
      }
    }
    // paredes laterales
    for (let pz = -hd + 0.8; pz <= hd - 0.8; pz += 1.6) {
      voxel('casa', x - hw, base + y + 0.8, z + pz, 0.8, 1.7, 1.7, c);
      voxel('casa', x + hw, base + y + 0.8, z + pz, 0.8, 1.7, 1.7, c);
    }
  }
  // puerta
  voxel('maderaOscura', x, base + 1.6, z + hd + 0.15, 2.2, 3.2, 0.5, 0x4a3520);
  voxel('maderaOscura', x, base + 3.4, z + hd + 0.15, 2.6, 0.5, 0.6, 0x3d2a17);

  // tejado a dos aguas (cumbrera a lo largo de X), planas superpuestas
  const yTej = base + altoPared;
  const paso = 0.8;
  const pendiente = 0.5;
  let i = 0;
  for (let zo = hd + 0.8; zo > -0.01; zo -= paso, i++) {
    const y = yTej + (hd + 0.8 - zo) * pendiente;
    const c = palette[i % palette.length];
    voxel('tejado', x, y, z + zo, ancho + 1.6, 1, paso * 2.2, c);
    if (zo > 0.01) voxel('tejado', x, y, z - zo, ancho + 1.6, 1, paso * 2.2, c);
  }
  voxel('tejadoOsc', x, yTej + (hd + 0.8) * pendiente + 0.5, z, ancho + 2, 0.9, 1.3, 0x6e2c1c);

  // chimenea con humo base
  if (hash(x, z) > 0.35) {
    const chx = x + hw * 0.5;
    voxel('piedraOscura', chx, yTej + 2, z, 1.4, 4, 1.4, 0x7c7869);
    voxel('piedraOscura', chx, yTej + 4.2, z, 1.8, 0.7, 1.8, 0x6a665a);
  }
}

// patio interior: plaza empedrada, cobertizo, puestos y pozo
function patioInterior(ctx) {
  const { voxel } = ctx;
  const BASE = 2;

  // plaza empedrada desde la puerta hasta el keep
  const PAL = [0x9a968a, 0x8a8678, 0xa5a192, 0x7f7b6e];
  for (let px = -12; px <= 12; px += 2) {
    for (let pz = -2; pz <= 22; pz += 2) {
      const c = PAL[Math.floor(hash(px * 7 + pz, pz * 3) * PAL.length)];
      voxel('sueloPatio', px, BASE + 0.06, pz, 2, 0.14, 2, c);
    }
  }
  // camino de piedra hacia la puerta del keep
  for (let pz = -14; pz <= -2; pz += 2) {
    voxel('sueloPatio', 0, BASE + 0.06, pz, 4, 0.14, 2, PAL[Math.floor(hash(pz, 5) * PAL.length)]);
  }
  // establo contra la muralla oeste
  construirCasa(ctx, -18, -8, BASE, 8, 12, 5, 'pajizo');
  // granero contra el norte
  construirCasa(ctx, -14, 14, BASE, 10, 8, 5.5, 'teja');
  // cocina / despensa al este
  construirCasa(ctx, 17, 8, BASE, 7, 9, 4.5, 'pizarra');
  // puestos del mercado cerca de la puerta
  for (const px of [-8, 8]) {
    for (const [ox, oz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) {
      voxel('maderaOscura', px + ox, BASE + 1.5, 18 + oz, 0.5, 3, 0.5, 0x4a3520);
    }
    const c = hash(px, 3) > 0.5 ? 0xb03a2e : 0x2e6b8a;
    voxel('tela', px, BASE + 3.3, 18, 4.4, 0.5, 4.4, c);
    voxel('tela', px, BASE + 2.9, 18 + 2.3, 4.4, 1, 0.4, c);
    voxel('madera', px, BASE + 0.8, 18, 3.4, 0.6, 2.4, 0x86653e);
  }
  // pozo en el centro del patio
  const wX = 8, wZ = 6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    voxel('piedraClara', wX + Math.cos(a) * 1.6, BASE + 0.6, wZ + Math.sin(a) * 1.6, 1.3, 1.2, 1.3, 0x9a968a);
  }
  voxel('agua', wX, BASE + 0.5, wZ, 2.2, 0.4, 2.2, 0x2f7fae);
  for (const s of [-1.6, 1.6]) voxel('maderaOscura', wX + s, BASE + 2, wZ, 0.5, 3.4, 0.5, 0x4a3520);
  voxel('maderaOscura', wX, BASE + 3.8, wZ, 4, 0.5, 0.5, 0x4a3520);
  voxel('tejadoOsc', wX, BASE + 4.6, wZ, 3, 0.4, 2.4, 0x6e2c1c);

  // barriles y cajas decorativas
  for (const [bx, bz] of [[-20, 4], [-20, 6.5], [20, -2], [14, 17], [-6, 20]]) {
    voxel('barril', bx, BASE + 0.9, bz, 1.5, 1.8, 1.5, 0x7a5a36);
    voxel('barril', bx, BASE + 1.3, bz, 1.6, 0.3, 1.6, 0x4a3520);
  }
  // carro
  voxel('madera', -3, BASE + 1, 12, 2.4, 0.5, 4, 0x6e5233);
  voxel('madera', -4.2, BASE + 1.6, 12, 0.3, 1, 4, 0x5d4527);
  voxel('madera', -1.8, BASE + 1.6, 12, 0.3, 1, 4, 0x5d4527);
  for (const [wx, wz] of [[-4.4, 10.5], [-1.6, 10.5], [-4.4, 13.5], [-1.6, 13.5]]) {
    voxel('maderaOscura', wx, BASE + 0.7, wz, 0.5, 1.6, 1.6, 0x3d2a17);
  }
  // heno
  for (const [hx, hz] of [[20, 14], [-21, 16]]) {
    voxel('heno', hx, BASE + 1, hz, 2.6, 2, 2.6, 0xc9a24a);
    voxel('heno', hx, BASE + 2.3, hz, 2, 1, 2, 0xd4ad55);
  }

  // capilla con campanario y huerto (sureste del patio)
  construirCapilla(ctx, 17, -16, BASE);
}

// aldea exterior: casas junto al camino y cerca de la muralla
function aldeaExterior(ctx) {
  const { voxel } = ctx;
  const casas = [
    [-22, 50, 8, 7, 4.8, 'teja'], [18, 48, 9, 7, 5, 'pajizo'],
    [-34, 64, 7, 6, 4.5, 'pizarra'], [30, 62, 8, 8, 5, 'teja'],
    [-46, 40, 7, 7, 4.5, 'pajizo'], [40, 38, 7, 6, 4.5, 'teja'],
    [-24, 80, 9, 7, 5, 'teja'], [18, 78, 8, 7, 4.8, 'pajizo'],
    [44, 70, 7, 7, 4.5, 'pizarra'], [-48, 72, 8, 6, 4.5, 'teja'],
  ];
  for (const [x, z, a, p, h, t] of casas) {
    const base = alturaTerreno(x, z) - 0.5;
    construirCasa(ctx, x, z, base, a, p, h, t);
  }
  // cerca de madera alrededor de una parcelas
  for (let i = 0; i < 14; i++) {
    const fx = 30 + (i % 7) * 3, fz = 84 + Math.floor(i / 7) * 12;
    voxel('maderaOscura', fx, 2.6, fz, 0.4, 2.4, 0.4, 0x5d4527);
  }
  for (let i = 0; i < 6; i++) {
    voxel('maderaOscura', 30 + i * 3.5, 3.2, 84, 3.5, 0.3, 0.3, 0x5d4527);
    voxel('maderaOscura', 30 + i * 3.5, 2.2, 84, 3.5, 0.3, 0.3, 0x5d4527);
  }
  // cultivos
  for (let gx = 0; gx < 6; gx++) {
    for (let gz = 0; gz < 4; gz++) {
      const cx = 31 + gx * 3.4, cz = 88 + gz * 3;
      voxel('cultivo', cx, 2.3, cz, 2.2, 1, 2.2, gz % 2 ? 0x7a9c3a : 0x8fae4a);
    }
  }
}

export function construirAldea(ctx) {
  patioInterior(ctx);
  aldeaExterior(ctx);
}