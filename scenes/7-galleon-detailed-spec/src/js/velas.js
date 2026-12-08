// velas.js — velas curvas infladas por el viento con ondeo continuo (shader),
// bandera en el palo mayor y gallardetes en proa y mesana.

import * as THREE from 'three';
import { MASTILES } from './mastiles.js';

// Uniformes de luz compartidos por todas las telas (los actualiza principal.js)
export const LUZ_TELA = {
  uSunDir: { value: new THREE.Vector3(0, 1, 0) },
  uSunCol: { value: new THREE.Color(1, 1, 1) },
  uSunI: { value: 1 },
  uAmb: { value: new THREE.Color(0.32, 0.36, 0.45) },
  uFogColor: { value: new THREE.Color(0.7, 0.85, 1) },
  uFogNear: { value: 180 },
  uFogFar: { value: 1000 },
  uTime: { value: 0 },
};

const VERT = /* glsl */ `
uniform float uBillow, uOndear, uAmp, uTaper, uTime;
varying vec2 vUv; varying vec3 vN; varying vec3 vWP;
void main(){
  vUv = uv;
  vec3 p = position;
  float u = uv.x, v = uv.y;
  float bul = sin(3.14159 * u) * sin(3.14159 * (1.0 - v) * 0.85 + 0.12);
  p.z -= uBillow * bul;
  float rip = sin(u * 9.0 + uTime * 2.6 + v * 5.0) + 0.6 * sin(u * 17.0 - uTime * 3.7 + v * 3.0);
  p.z += uOndear * rip * (0.25 + 0.75 * (1.0 - v));
  p.z += uAmp * sin(u * 7.0 - uTime * 6.5 + v * 2.0) * u;
  p.y *= 1.0 - uTaper * u;
  vec3 n = normalize(vec3((0.5 - u) * uBillow * 2.2, 0.0, 1.0));
  vN = normalize(normalMatrix * n);
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWP = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uSunDir, uSunCol, uAmb, uColA, uColB, uFogColor;
uniform float uSunI, uBand, uFogNear, uFogFar;
varying vec2 vUv; varying vec3 vN; varying vec3 vWP;
vec3 lin2srgb(vec3 c){
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 L = normalize(uSunDir);
  float dif = max(dot(N, L), 0.0);
  float trans = max(dot(-N, L), 0.0) * 0.4;
  vec3 base = uColA;
  if (uBand > 0.5 && uBand < 1.5) base = mix(uColA, uColB, step(0.5, vUv.x));
  if (uBand > 1.5) {
    float borde = step(vUv.x, 0.05) + step(0.95, vUv.x) + step(vUv.y, 0.07) + step(0.93, vUv.y);
    base = mix(uColA, uColB, clamp(borde, 0.0, 1.0));
  }
  vec3 col = base * (uAmb * 0.8 + uSunCol * uSunI * (dif * 0.62 + trans * 0.8));
  col *= 0.82 + 0.18 * vUv.y;
  float fogF = smoothstep(uFogNear, uFogFar, length(cameraPosition - vWP));
  col = mix(col, uFogColor, fogF);
  gl_FragColor = vec4(lin2srgb(col), 1.0);
}`;

export const telas = [];

function materialTela(opts) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...LUZ_TELA,
      uBillow: { value: opts.billow ?? 0.55 },
      uOndear: { value: opts.ondear ?? 0.05 },
      uAmp: { value: opts.amp ?? 0 },
      uTaper: { value: opts.taper ?? 0 },
      uBand: { value: opts.band ?? 0 },
      uColA: { value: new THREE.Color(opts.colA ?? 0xd9cbaa) },
      uColB: { value: new THREE.Color(opts.colB ?? 0xb7a687) },
    },
    vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
  });
  telas.push(mat);
  return mat;
}

function velaRecta(ancho, alto) {
  const g = new THREE.PlaneGeometry(ancho, alto, 12, 8);
  g.rotateY(Math.PI / 2);
  g.translate(0, -alto / 2, 0);
  return g;
}

function velaTriangular(pts) {
  // pts: [A, B, C] triángulo; malla baricéntrica de 10x10
  const [A, B, C] = pts;
  const pos = [], uv = [], idx = [];
  const N = 10;
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= N - i; j++) {
      const a = i / N, b = j / N, c = 1 - a - b;
      pos.push(
        A.x * a + B.x * b + C.x * c,
        A.y * a + B.y * b + C.y * c,
        A.z * a + B.z * b + C.z * c
      );
      uv.push(b, a);
    }
  }
  const ancho = N + 1;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N - i; j++) {
      const r = i * ancho + j;
      idx.push(r, r + ancho, r + 1);
      if (j < N - i - 1) idx.push(r + 1, r + ancho, r + ancho + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function crearVelas() {
  const grupo = new THREE.Group();
  grupo.name = 'velas';
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  const velas = [
    { x: 8.2, y: 12.4, w: 10.0, h: 5.6 }, { x: 8.6, y: 16.4, w: 7.6, h: 4.4 },
    { x: -1.5, y: 11.3, w: 12.0, h: 6.2 }, { x: -1.5, y: 15.8, w: 9.5, h: 4.8 },
    { x: -1.5, y: 19.8, w: 6.0, h: 3.2 },
  ];
  for (const v of velas) {
    const m = new THREE.Mesh(velaRecta(v.w, v.h), materialTela({}));
    m.position.set(v.x, v.y, 0);
    m.castShadow = true;
    grupo.add(m);
  }

  // contramesana (vela latina de mesana) con su verga inclinada
  const vergaM = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.10, 8.5, 8),
    new THREE.MeshLambertMaterial({ color: 0x5a4126 })
  );
  vergaM.rotation.z = 0.62;
  vergaM.position.set(-12.6, 10.6, 0);
  grupo.add(vergaM);
  const spanker = new THREE.Mesh(velaRecta(6.6, 4.6), materialTela({ billow: 0.5 }));
  spanker.rotation.z = -0.55;
  spanker.position.set(-13.4, 9.6, 0);
  grupo.add(spanker);

  // foque: vela triangular del bauprés
  const jib = new THREE.Mesh(
    velaTriangular([V(16.2, 4.8, 0), V(10.0, 12.6, 0), V(13.8, 5.4, 0)]),
    materialTela({ billow: 0.45 })
  );
  grupo.add(jib);

  // bandera en el palo mayor
  const bandera = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.0, 14, 6).translate(-1.7, -0.4, 0),
    materialTela({ amp: 0.42, ondear: 0.02, band: 2, colA: 0x8a1616, colB: 0x3a0808 })
  );
  bandera.position.set(MASTILES.mayor.x - 0.2, MASTILES.mayor.base + MASTILES.mayor.alto - 0.4, 0);
  grupo.add(bandera);

  // gallardetes en proa y mesana
  for (const [nombre, y] of [['proa', 19.2], ['mesana', 14.6]]) {
    const g = new THREE.PlaneGeometry(4.6, 0.55, 12, 2).translate(-2.3, 0, 0);
    const m = new THREE.Mesh(g, materialTela({ amp: 0.22, taper: 0.8, band: 1, colA: 0xd8b021, colB: 0x8a1616 }));
    m.position.set(MASTILES[nombre].x, y, 0);
    grupo.add(m);
  }
  return grupo;
}