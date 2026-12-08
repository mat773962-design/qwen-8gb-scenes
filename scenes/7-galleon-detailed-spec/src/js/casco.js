// casco.js — casco curvo del galeón (A1): curvas de control por estación,
// perfil de sección con bilges y tummahome, tablones por bandas de color,
// contrapuna (popa), cubierta de tablas, quilla, escopeles, troneras y timón.

import * as THREE from 'three';
import { smoothstep, clamp } from './util.js';

const TS = [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.82, 0.92, 1];
const AN = [0.70, 0.86, 0.96, 1.0, 0.97, 0.86, 0.62, 0.28, 0.05];
const QU = [1.90, 2.25, 2.42, 2.45, 2.35, 2.05, 1.50, 0.80, 0.25];
const AL = [3.90, 3.60, 3.35, 3.25, 3.30, 3.50, 3.90, 4.50, 5.10];
export const Y_CUBIERTA = 3.02;
export const Y_CASTILLO = 5.30;

function interp(arr, t) {
  let i = 0;
  while (i < TS.length - 2 && t > TS[i + 1]) i++;
  const u = clamp((t - TS[i]) / (TS[i + 1] - TS[i]), 0, 1);
  const s = u * u * (3 - 2 * u);
  return arr[i] + (arr[i + 1] - arr[i]) * s;
}
export const mitadAncho = (t) => interp(AN, t) * 4.5;
export const profQuilla = (t) => interp(QU, t);
export const alturaAlberge = (t) => interp(AL, t);
export const xEstacion = (t) => -17.1 + 33.1 * t - 1.1 * Math.pow(1 - t, 3);

// punto del perfil (lado +z): v=0 quilla, v=1 pañol
export function puntoPerfil(t, v) {
  const w = mitadAncho(t), d = profQuilla(t), h = alturaAlberge(t);
  const z = w * Math.pow(Math.sin(v * Math.PI / 2), 0.78) * (1 - 0.14 * smoothstep(0.72, 1, v));
  const y = -d + (h + d) * Math.pow(v, 1.22);
  return [z, y];
}
export const vEnAltura = (t, y) => {
  const d = profQuilla(t), h = alturaAlberge(t);
  return Math.pow(clamp((y + d) / (h + d), 0, 1), 1 / 1.22);
};

const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// colores de madera en espacio lineal
const C = (hex) => new THREE.Color(hex);
const TABLAS = [C(0x8a6a42), C(0x6e4e2c), C(0x59401f), C(0x7a5a34)];
const C_AGUAS = C(0x24160c), C_FRANJA = C(0xa87c33), C_CUBIERTA = C(0x97744a);
const C_QUILLA = C(0x1d1208), C_PANOL = C(0x2a1a0e);

export function crearCasco() {
  const pos = [], col = [], idx = [];
  const push = (x, y, z, c) => { pos.push(x, y, z); col.push(c.r, c.g, c.b); return pos.length / 3 - 1; };
  const quad = (a, b, c, d) => { idx.push(a, b, c, a, c, d); };
  const colorTablon = (v, t, y) => {
    if (y > -0.18 && y < 0.30) return C_AGUAS;
    if (y >= 0.30 && y < 0.52) return C_FRANJA;
    const banda = Math.floor(v * 11);
    const base = TABLAS[banda % TABLAS.length];
    const g = 0.82 + 0.36 * hash(banda, Math.floor(t * 24));
    return [base.r * g, base.g * g, base.b * g];
  };

  // --- casco: retícula estaciones × perfil ---
  const NS = 34, M = 17;
  const grid = [];
  for (let i = 0; i < NS; i++) {
    const t = i / (NS - 1), x = xEstacion(t);
    const fila = [];
    for (let j = 0; j < M; j++) {
      const u = -1 + (2 * j) / (M - 1), v = Math.abs(u);
      const [z, y] = puntoPerfil(t, v);
      const c = colorTablon(v, t, y);
      fila.push(push(x, y, z * Math.sign(u || 1), Array.isArray(c) ? new THREE.Color(...c) : c));
    }
    grid.push(fila);
  }
  for (let i = 0; i < NS - 1; i++)
    for (let j = 0; j < M - 1; j++)
      quad(grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]);

  // --- contrapuna (popa cerrada y curvada) ---
  const filas = [];
  for (let r = 0; r <= 4; r++) {
    const rr = r / 4, fila = [];
    for (let j = 0; j < M; j++) {
      const u = -1 + (2 * j) / (M - 1), v = Math.abs(u);
      const [z0, y0] = puntoPerfil(0, v);
      const [, y1] = puntoPerfil(0, 1);
      const y = y0 + (y1 + 0.15 - y0) * rr;
      const z = z0 + (puntoPerfil(0, 1)[0] * 0.94 - z0) * rr;
      const x = xEstacion(0) - 0.55 * Math.pow(rr, 1.4) * (1 - 0.35 * Math.abs(u));
      const c = colorTablon(clamp((y + 2.2) / 6, 0, 0.99), 0.02, y);
      fila.push(push(x, y, z * Math.sign(u || 1), Array.isArray(c) ? new THREE.Color(...c) : c));
    }
    filas.push(fila);
  }
  for (let r = 0; r < 4; r++)
    for (let j = 0; j < M - 1; j++)
      quad(filas[r][j], filas[r + 1][j], filas[r + 1][j + 1], filas[r][j + 1]);

  // --- cubierta de tablas (de popa a proa, borde a borde) ---
  const filasD = [];
  const MD = 9;
  for (let i = 0; i < NS; i++) {
    const t = i / (NS - 1), x = xEstacion(t);
    const [, yg] = puntoPerfil(t, 1);
    const fila = [];
    for (let j = 0; j < MD; j++) {
      const u = -1 + (2 * j) / (MD - 1);
      const z = puntoPerfil(t, 1)[0] * 0.99 * u;
      const banda = Math.floor((u + 1) * 6.5);
      const g = 0.92 + 0.16 * hash(banda, Math.floor(t * 30));
      fila.push(push(x, Y_CUBIERTA, z, new THREE.Color(C_CUBIERTA.r * g, C_CUBIERTA.g * g, C_CUBIERTA.b * g)));
    }
    filasD.push(fila);
  }
  for (let i = 0; i < NS - 1; i++)
    for (let j = 0; j < MD - 1; j++) {
      const t = i / (NS - 1);
      if (t < 0.30) continue; // bajo el castillo de popa no hay cubierta baja
      quad(filasD[i][j], filasD[i][j + 1], filasD[i + 1][j + 1], filasD[i + 1][j]);
    }

  // --- pañol (borde superior del casco) ---
  const filasP = [];
  for (let i = 0; i < NS; i++) {
    const t = i / (NS - 1), x = xEstacion(t);
    const [zg, yg] = puntoPerfil(t, 1);
    const a = push(x, yg + 0.14, zg * 1.03, C_PANOL);
    const b = push(x, yg + 0.14, zg * 0.80, C_PANOL);
    filasP.push([a, b]);
  }
  for (let i = 0; i < NS - 1; i++) quad(filasP[i][0], filasP[i + 1][0], filasP[i + 1][1], filasP[i][1]);

  // --- quilla y taqueles ---
  const filasQ = [];
  for (let i = 0; i < NS; i++) {
    const t = i / (NS - 1), x = xEstacion(t), d = profQuilla(t);
    const a = push(x, -d + 0.2, 0.17, C_QUILLA), b = push(x, -d + 0.2, -0.17, C_QUILLA);
    const c = push(x, -d - 0.42, -0.10, C_QUILLA), e = push(x, -d - 0.42, 0.10, C_QUILLA);
    filasQ.push([a, b, c, e]);
  }
  for (let i = 0; i < NS - 1; i++) {
    const [a, b, c, e] = filasQ[i], [a2, b2, c2, e2] = filasQ[i + 1];
    quad(a, e, e2, a2);   // cara estribor
    quad(b, b2, c2, c);   // cara babor
    quad(e, c, c2, e2);   // fondo de la quilla
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = 'casco';
  return mesh;
}