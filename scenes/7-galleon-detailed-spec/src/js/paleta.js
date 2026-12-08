// paleta.js — tabla de colores por hora del día e interpolación suave.
// Los colores de cenit/horizonte de amanecer, mediodía, atardecer y noche
// son los indicados en la especificación (C4).

import * as THREE from 'three';

const C = (h) => new THREE.Color(h);

// zen/hor: cenit y horizonte; sol: color de la luz clave; deep/shallow: tonos del mar.
const TABLA = [
  { h: 0.0,  zen: C(0x050a1c), hor: C(0x16244a), sol: C(0xaebfe8), solI: 0.20, hemiI: 0.20, deep: C(0x061224), shallow: C(0x0d2438), lamp: 1.0 },
  { h: 4.5,  zen: C(0x131c44), hor: C(0x4a3f66), sol: C(0x8a7aa8), solI: 0.10, hemiI: 0.20, deep: C(0x081528), shallow: C(0x123044), lamp: 0.85 },
  { h: 6.0,  zen: C(0x3b4a7a), hor: C(0xffb27a), sol: C(0xff9a4d), solI: 0.80, hemiI: 0.45, deep: C(0x0d2a44), shallow: C(0x2a6a72), lamp: 0.45 },
  { h: 7.5,  zen: C(0x3a6cc4), hor: C(0xffd9a8), sol: C(0xffd9b0), solI: 1.05, hemiI: 0.60, deep: C(0x0d3050), shallow: C(0x2a7a80), lamp: 0.0 },
  { h: 12.0, zen: C(0x2f78d6), hor: C(0xbfe3ff), sol: C(0xfff6e8), solI: 1.30, hemiI: 0.75, deep: C(0x0e3a5c), shallow: C(0x2e8a8a), lamp: 0.0 },
  { h: 16.0, zen: C(0x3a70c8), hor: C(0xd8e4e0), sol: C(0xffe9c4), solI: 1.05, hemiI: 0.65, deep: C(0x0d3454), shallow: C(0x2c8082), lamp: 0.0 },
  { h: 18.0, zen: C(0x3a2d5c), hor: C(0xff6a3d), sol: C(0xff7a3d), solI: 0.70, hemiI: 0.45, deep: C(0x102a48), shallow: C(0x2a5a6e), lamp: 0.35 },
  { h: 19.5, zen: C(0x14183a), hor: C(0x7a4468), sol: C(0xb06080), solI: 0.18, hemiI: 0.28, deep: C(0x0a1830), shallow: C(0x14344c), lamp: 0.8 },
  { h: 21.0, zen: C(0x050a1c), hor: C(0x16244a), sol: C(0xaebfe8), solI: 0.20, hemiI: 0.20, deep: C(0x061224), shallow: C(0x0d2438), lamp: 1.0 },
  { h: 24.0, zen: C(0x050a1c), hor: C(0x16244a), sol: C(0xaebfe8), solI: 0.20, hemiI: 0.20, deep: C(0x061224), shallow: C(0x0d2438), lamp: 1.0 },
];

// Resultado reutilizable (no se crea basura por frame).
export const PAL = {
  zen: new THREE.Color(), hor: new THREE.Color(), sol: new THREE.Color(),
  deep: new THREE.Color(), shallow: new THREE.Color(),
  solI: 1, hemiI: 0.5, lamp: 0,
  niebla: new THREE.Color(), cieloRef: new THREE.Color(),
};

export function muestarPaleta(hora) {
  const h = ((hora % 24) + 24) % 24;
  let i = 0;
  while (i < TABLA.length - 2 && h > TABLA[i + 1].h) i++;
  const a = TABLA[i], b = TABLA[i + 1];
  let t = (h - a.h) / (b.h - a.h);
  t = t * t * (3 - 2 * t);
  PAL.zen.copy(a.zen).lerp(b.zen, t);
  PAL.hor.copy(a.hor).lerp(b.hor, t);
  PAL.sol.copy(a.sol).lerp(b.sol, t);
  PAL.deep.copy(a.deep).lerp(b.deep, t);
  PAL.shallow.copy(a.shallow).lerp(b.shallow, t);
  PAL.solI = a.solI + (b.solI - a.solI) * t;
  PAL.hemiI = a.hemiI + (b.hemiI - a.hemiI) * t;
  PAL.lamp = a.lamp + (b.lamp - a.lamp) * t;
  // niebla = horizonte (para que el mar se funda con el cielo sin costuras)
  PAL.niebla.copy(PAL.hor);
  PAL.cieloRef.copy(PAL.hor).lerp(PAL.zen, 0.45);
  return PAL;
}