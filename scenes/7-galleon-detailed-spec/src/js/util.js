// util.js — pequeños ayudaores reutilizables
import * as THREE from 'three';

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

// Generador pseudoaleatorio con semilla (mulberry32), determinista.
export function rngSemilla(semilla) {
  let a = semilla >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Interpola una clave numérica en una lista ordenada [{x, v}, ...]
export function interpClaves(claves, x) {
  const n = claves.length;
  if (x <= claves[0].x) return claves[0].v;
  if (x >= claves[n - 1].x) return claves[n - 1].v;
  let i = 0;
  while (i < n - 2 && x > claves[i + 1].x) i++;
  const t = (x - claves[i].x) / (claves[i + 1].x - claves[i].x);
  return lerp(claves[i].v, claves[i + 1].v, t * t * (3 - 2 * t));
}

// Fusiona varias geometrías (pos + norm + color opcional) en una sola, sin índices.
export function fusionarGeometrias(geoms, conColor = false) {
  const partes = geoms.map((g) => {
    const p = g.index ? g.toNonIndexed() : g;
    if (p !== g) p.userData = g.userData; // toNonIndexed pierde userData
    return p;
  });
  let total = 0;
  for (const g of partes) total += g.attributes.position.count;
  const pos = new Float32Array(total * 3);
  const norm = new Float32Array(total * 3);
  const col = conColor ? new Float32Array(total * 3).fill(1) : null;
  let o = 0;
  for (const g of partes) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3);
    if (g.attributes.normal) norm.set(g.attributes.normal.array, o * 3);
    if (conColor) {
      if (g.attributes.color) col.set(g.attributes.color.array.subarray(0, n * 3), o * 3);
      else if (g.userData.color) {
        const c = g.userData.color;
        for (let i = 0; i < n; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; }
      }
    }
    o += n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  if (conColor) out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}

// Coloca un color RGB (0-1) en un atributo color de una geometría.
export function pintarGeometria(geom, colorFn) {
  const pos = geom.attributes.position;
  const arr = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const c = colorFn(pos.getX(i), pos.getY(i), pos.getZ(i), i);
    arr[i * 3] = c[0]; arr[i * 3 + 1] = c[1]; arr[i * 3 + 2] = c[2];
  }
  geom.setAttribute('color', new THREE.Float32BufferAttribute(arr, 3));
  return geom;
}