// mar.js — malla del océano (rejilla radial densa cerca del barco) y shader.
// El desplazamiento usa GLSL_MAR generado desde olas.js: la MISMA función
// que usa el barco en JS para subir, bajar, cabecear y balancearse.

import * as THREE from 'three';
import { GLSL_MAR, AMP_TOTAL } from './olas.js';

const RING = 120, SEG = 192, RMIN = 2, RMAX = 3200, POT = 2.2;

function crearGeometriaMar() {
  const pos = [0, 0, 0];
  for (let i = 1; i <= RING; i++) {
    const r = RMIN + (RMAX - RMIN) * Math.pow(i / RING, POT);
    for (let j = 0; j < SEG; j++) {
      const a = (j / SEG) * Math.PI * 2;
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
    }
  }
  const idx = [];
  for (let j = 0; j < SEG; j++) idx.push(0, 1 + ((j + 1) % SEG), 1 + j);
  for (let i = 1; i < RING; i++) {
    const b0 = 1 + (i - 1) * SEG, b1 = 1 + i * SEG;
    for (let j = 0; j < SEG; j++) {
      const j2 = (j + 1) % SEG;
      idx.push(b0 + j, b1 + j2, b1 + j);
      idx.push(b0 + j, b0 + j2, b1 + j2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

const VERT = /* glsl */ `
uniform float uTime;
varying vec3 vWP; varying vec3 vN; varying float vAlt;
${GLSL_MAR}
void main(){
  vec2 p = vec2(position.x, position.z);
  vec3 desplaz, nrm; float alt;
  olaGerstner(p, uTime, desplaz, nrm, alt);
  vec3 wp = vec3(position.x + desplaz.x, desplaz.y, position.z + desplaz.z);
  vWP = wp; vN = nrm; vAlt = alt / ${AMP_TOTAL.toFixed(4)};
  gl_Position = projectionMatrix * modelViewMatrix * vec4(wp, 1.0);
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec3 uDeep, uShallow, uSkyRef, uSunDir, uSunColor, uLampColor, uFogColor, uFoam;
uniform float uSunI, uLamp, uFogNear, uFogFar;
varying vec3 vWP; varying vec3 vN; varying float vAlt;

float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float vn(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){ return 0.58 * vn(p) + 0.29 * vn(p * 2.3) + 0.13 * vn(p * 4.9); }
vec3 lin2srgb(vec3 c){
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vWP);
  float hn = clamp(vAlt * 0.5 + 0.5, 0.0, 1.0);

  vec3 col = mix(uDeep, uShallow, smoothstep(0.30, 0.92, hn * 0.72 + N.y * 0.28));

  float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0) * 0.85;
  col = mix(col, uSkyRef, clamp(fres, 0.0, 1.0));

  vec3 L = normalize(uSunDir);
  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  float spec = pow(ndh, 320.0) * 4.5 + pow(ndh, 70.0) * 0.16 + pow(ndh, 14.0) * 0.02;
  col += uSunColor * spec * uSunI;

  // espuma: crestas + alrededor del casco + estela + proa
  vec2 wpz = vWP.xz;
  float cf = smoothstep(0.55, 0.88, hn) * (0.45 + 0.55 * fbm(wpz * 0.33 + vec2(uTime * 0.55, -uTime * 0.4)));
  float de = length(vec2(vWP.x / 17.5, vWP.z / 5.9));
  float hf = smoothstep(1.45, 1.10, de) * smoothstep(0.80, 1.05, de) * (0.35 + 0.35 * fbm(wpz * 0.8 + uTime * 0.7));
  float s = -vWP.x;
  float wf = 0.0;
  if (s > 0.0) {
    float w = 1.7 + s * 0.16;
    wf = exp(-s / 55.0) * exp(-(vWP.z * vWP.z) / (w * w))
       * (0.45 + 0.55 * fbm(vec2(s * 0.35 - uTime * 2.3, vWP.z * 0.6)));
  }
  float bf = exp(-(((vWP.x - 15.0) * (vWP.x - 15.0)) / 22.0 + (vWP.z * vWP.z) / 7.0))
           * (0.5 + 0.5 * fbm(wpz * 1.1 + vec2(-uTime * 1.4, uTime)));
  float foam = clamp(cf * 0.38 + hf * 0.8 + wf * 0.9 + bf * 0.6, 0.0, 1.0);
  col = mix(col, uFoam, foam);

  // luz cálida de los faroles reflejada en el agua junto al casco
  float dShip = length(wpz);
  col += uLampColor * uLamp * exp(-dShip / 10.0) * (0.06 + 0.09 * fbm(wpz * 1.6 + uTime * 0.8));

  float fogF = smoothstep(uFogNear, uFogFar, length(cameraPosition - vWP));
  col = mix(col, uFogColor, fogF);
  gl_FragColor = vec4(lin2srgb(col), 1.0);
}`;

export function crearMar() {
  const uniforms = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x0a2438) },
    uShallow: { value: new THREE.Color(0x1e6a6e) },
    uSkyRef: { value: new THREE.Color(0x9fc8e8) },
    uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.4) },
    uSunColor: { value: new THREE.Color(0xfff2dd) },
    uSunI: { value: 1.0 },
    uLampColor: { value: new THREE.Color(0xffb066) },
    uLamp: { value: 0 },
    uFogColor: { value: new THREE.Color(0xbfe3ff) },
    uFoam: { value: new THREE.Color(0.90, 0.94, 0.97) },
    uFogNear: { value: 180 },
    uFogFar: { value: 1000 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.FrontSide,
  });
  const mesh = new THREE.Mesh(crearGeometriaMar(), mat);
  mesh.frustumCulled = false;
  mesh.name = 'mar';
  return { mesh, uniforms };
}