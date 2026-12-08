// cielo.js — domo celeste: degradado cenit/horizonte, sol con disco y halo,
// luna con manchas, estrellas titilantes y franja de vía láctea. Todo procedural.

import * as THREE from 'three';

const VERT = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uZen, uHor, uSunDir, uSunColor, uMoonDir;
uniform float uNight, uTime;
varying vec3 vDir;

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
  vec3 d = normalize(vDir);
  float el = clamp(d.y, -1.0, 1.0);
  float tt = pow(clamp(el, 0.0, 1.0), 0.55);
  vec3 col = mix(uHor, uZen, tt);
  col = mix(col, uHor, smoothstep(0.0, -0.25, el));

  // --- Sol: disco + halo (se apaga bajo el horizonte) ---
  float solArriba = smoothstep(-0.09, 0.03, uSunDir.y);
  float sd = max(dot(d, uSunDir), 0.0);
  col += uSunColor * (pow(sd, 220.0) * 0.55 + pow(sd, 20.0) * 0.20 + pow(sd, 4.0) * 0.06) * solArriba;
  float disco = smoothstep(cos(0.030), cos(0.021), dot(d, uSunDir));
  col = mix(col, uSunColor * 1.6 + vec3(0.15), disco * solArriba);

  // --- Luna: halo + disco con manchas ---
  float lunaArriba = smoothstep(-0.10, 0.04, uMoonDir.y);
  float md = max(dot(d, uMoonDir), 0.0);
  col += vec3(0.70, 0.76, 0.92) * (pow(md, 120.0) * 0.30 + pow(md, 16.0) * 0.10) * uNight * lunaArriba;
  float mdisc = smoothstep(cos(0.030), cos(0.021), dot(d, uMoonDir));
  if (mdisc > 0.001) {
    vec3 mT = normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0)));
    vec3 mB = normalize(cross(mT, uMoonDir));
    vec2 mp = vec2(dot(d, mT), dot(d, mB)) * 38.0;
    float manchas = fbm(mp * 0.9 + 11.0);
    float lune = mix(0.95, 0.55, smoothstep(0.42, 0.75, manchas));
    col = mix(col, vec3(0.88, 0.90, 0.98) * lune, mdisc * uNight * lunaArriba);
  }

  // --- Estrellas titilantes ---
  float arriba = smoothstep(-0.02, 0.08, el);
  if (uNight > 0.02 && arriba > 0.01) {
    vec2 suv = vec2(atan(d.z, d.x) * cos(min(el, 1.2)), el) * 60.0;
    vec2 cell = floor(suv), fr = fract(suv);
    float h = h21(cell);
    if (h > 0.80) {
      vec2 sp = vec2(h21(cell + 7.1), h21(cell + 3.7));
      float dist = length(fr - sp);
      float br = (h - 0.80) / 0.20;
      float tw = 0.6 + 0.4 * sin(uTime * (2.0 + 7.0 * h) + h * 43.0);
      float radio = 0.035 + 0.075 * br;
      col += vec3(0.88, 0.92, 1.0) * smoothstep(radio, 0.0, dist) * (0.35 + 0.65 * br) * tw * uNight * arriba * 1.5;
    }
  }

  // --- Vía láctea ---
  vec3 bn = normalize(vec3(0.42, 0.38, -0.82));
  float b = dot(d, bn);
  vec2 muv = vec2(atan(d.z, d.x) * 2.2, asin(clamp(d.y, -1.0, 1.0)) * 3.0);
  float nube = fbm(muv * 1.5 + 3.0);
  float banda = exp(-b * b * 24.0) * (0.30 + 0.70 * nube);
  float polvo = exp(-b * b * 90.0) * smoothstep(0.35, 0.65, fbm(muv * 2.2 + 9.0));
  col += vec3(0.70, 0.74, 0.90) * banda * uNight * arriba * 0.22;
  col -= vec3(0.08, 0.08, 0.10) * polvo * uNight * arriba * banda;

  gl_FragColor = vec4(lin2srgb(col), 1.0);
}`;

export function crearCielo() {
  const uniforms = {
    uZen: { value: new THREE.Color(0x2f78d6) },
    uHor: { value: new THREE.Color(0xbfe3ff) },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uSunColor: { value: new THREE.Color(0xfff6e8) },
    uMoonDir: { value: new THREE.Vector3(0, -1, 0) },
    uNight: { value: 0 },
    uTime: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT, fragmentShader: FRAG,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(6000, 48, 32), mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  mesh.name = 'cielo';
  return { mesh, uniforms };
}