// delfines.js — delfines que nadan junto al barco y saltan en arco girando el
// cuerpo según la trayectoria, con salpicadura al salir y al entrar; además
// algunos peces saltan cerca de la superficie.

import * as THREE from 'three';
import { fusionarGeometrias, rngSemilla } from './util.js';
import { alturaAgua } from './olas.js';

// --- pool de partículas para salpicaduras y chorros ---
export function crearParticulas(capacidad, color = 0xf4f8fb) {
  const pos = new Float32Array(capacidad * 3);
  const alpha = new Float32Array(capacidad);
  const size = new Float32Array(capacidad);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLuz: { value: 1 } },
    vertexShader: `
      attribute float aAlpha; attribute float aSize;
      varying float vA;
      void main(){
        vA = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (240.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uLuz;
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = vA * smoothstep(0.5, 0.15, d);
        if (a < 0.01) discard;
        gl_FragColor = vec4(vec3(0.85 + 0.15 * uLuz) * a, a);
      }`,
    transparent: true, depthWrite: false,
  });
  const puntos = new THREE.Points(geo, mat);
  puntos.frustumCulled = false;
  const vel = new Float32Array(capacidad * 3);
  const vida = new Float32Array(capacidad);
  let cursor = 0;

  function emitir(x, y, z, n, fuerza, dispersion) {
    for (let i = 0; i < n; i++) {
      const k = cursor; cursor = (cursor + 1) % capacidad;
      pos[k * 3] = x + (Math.random() - 0.5) * 0.6;
      pos[k * 3 + 1] = y;
      pos[k * 3 + 2] = z + (Math.random() - 0.5) * 0.6;
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * dispersion;
      vel[k * 3] = Math.cos(a) * r;
      vel[k * 3 + 1] = fuerza * (0.6 + Math.random() * 0.7);
      vel[k * 3 + 2] = Math.sin(a) * r;
      vida[k] = 0.7 + Math.random() * 0.5;
      size[k] = 0.5 + Math.random() * 0.7;
      alpha[k] = 1;
    }
  }
  function actualizar(dt) {
    for (let k = 0; k < capacidad; k++) {
      if (vida[k] <= 0) { if (alpha[k] !== 0) alpha[k] = 0; continue; }
      vida[k] -= dt;
      vel[k * 3 + 1] -= 9.8 * dt;
      pos[k * 3] += vel[k * 3] * dt;
      pos[k * 3 + 1] += vel[k * 3 + 1] * dt;
      pos[k * 3 + 2] += vel[k * 3 + 2] * dt;
      alpha[k] = Math.max(0, vida[k]);
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aAlpha.needsUpdate = true;
    geo.attributes.aSize.needsUpdate = true;
  }
  return { puntos, emitir, actualizar, mat };
}

function geometriaDelfin() {
  const cuerpo = new THREE.SphereGeometry(0.5, 12, 9);
  cuerpo.scale(2.3, 0.62, 0.66);
  const hocico = new THREE.ConeGeometry(0.16, 0.7, 8);
  hocico.rotateZ(-Math.PI / 2);
  hocico.translate(1.45, -0.05, 0);
  const aletaD = new THREE.ConeGeometry(0.3, 0.62, 6);
  aletaD.scale(1, 1, 0.22);
  aletaD.rotateZ(0.35);
  aletaD.translate(-0.1, 0.42, 0);
  const cola = new THREE.ConeGeometry(0.34, 0.8, 6);
  cola.scale(1, 0.16, 1);
  cola.rotateZ(Math.PI / 2 + 0.25);
  cola.translate(-1.5, 0.12, 0);
  const g = fusionarGeometrias([cuerpo, hocico, aletaD, cola], true);
  const pos = g.attributes.position;
  const col = g.attributes.color;
  const oscuro = [0.16, 0.21, 0.28], claro = [0.62, 0.68, 0.72];
  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.max(0, (pos.getY(i) + 0.35) / 0.7));
    col.setXYZ(i, oscuro[0] + (claro[0] - oscuro[0]) * t, oscuro[1] + (claro[1] - oscuro[1]) * t, oscuro[2] + (claro[2] - oscuro[2]) * t);
  }
  return g;
}

export function crearDelfines() {
  const grupo = new THREE.Group();
  grupo.name = 'delfines';
  const geo = geometriaDelfin();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const particulas = crearParticulas(360);
  grupo.add(particulas.puntos);
  const rnd = rngSemilla(77);

  const delfines = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    grupo.add(m);
    delfines.push({
      m, R: 17 + rnd() * 13, w: (0.10 + rnd() * 0.08) * (i % 2 ? 1 : -1),
      fase: rnd() * 6.28, periodo: 9 + rnd() * 6, desfase: rnd() * 20, ultimo: -1,
    });
  }
  const peces = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.SphereGeometry(0.16, 8, 6);
    g.scale(2.1, 0.8, 0.5);
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x9fb4c4 }));
    grupo.add(m);
    peces.push({ m, x: -8 + rnd() * 20, z: -10 + rnd() * 20, periodo: 6 + rnd() * 5, desfase: rnd() * 12 });
  }

  const pos = new THREE.Vector3(), dir = new THREE.Vector3();
  const wrappedJump = (prev, tt, P0) => tt < prev; // vuelta de ciclo: sin eventos
  function actualizar(t) {
    for (const d of delfines) {
      const a = d.fase + d.w * t;
      const px = Math.cos(a) * d.R, pz = Math.sin(a) * d.R;
      const tt = (t + d.desfase) % d.periodo;
      const J = 2.1, P0 = d.periodo * 0.55;
      let y = alturaAgua(px, pz, t) + 0.28, pitch = 0, roll = 0.2 * Math.sin(t * 0.7 + d.fase);
      if (tt > P0 && tt < P0 + J) {
        const u = (tt - P0) / J;
        const H = 3.6;
        y = alturaAgua(px, pz, t) + 4 * H * u * (1 - u) * 0.9 + 0.1;
        pitch = (u < 0.5 ? 0.9 : -0.9) * (1 - Math.abs(u - 0.5) * 0.6);
        roll += Math.sin(u * Math.PI) * 0.5 * Math.sign(d.w);
        const prev = d.prev ?? tt;
        if (!wrappedJump(prev, tt, P0)) {
          if (prev <= P0 && tt > P0) particulas.emitir(px, alturaAgua(px, pz, t) + 0.1, pz, 26, 3.2, 2.2);
          if (prev < P0 + J && tt >= P0 + J - 0.1) particulas.emitir(px, alturaAgua(px, pz, t) + 0.1, pz, 30, 2.6, 2.6);
        }
      }
      d.prev = tt;
      const tang = a + (Math.PI / 2) * Math.sign(d.w);
      dir.set(Math.cos(tang), 0, Math.sin(tang));
      pos.set(px, y, pz);
      d.m.position.copy(pos);
      d.m.rotation.set(0, -tang, 0);
      d.m.rotateZ(pitch);
      d.m.rotateX(roll);
    }
    for (const p of peces) {
      const tt = (t + p.desfase) % p.periodo;
      const y = alturaAgua(p.x, p.z, t);
      if (tt < 1.1) {
        const u = tt / 1.1;
        p.m.position.set(p.x + u * 1.6, y + 4 * 0.9 * u * (1 - u), p.z);
        p.m.rotation.z = (u < 0.5 ? 0.8 : -0.8);
        if (p.ultimo === undefined || p.ultimo > tt) particulas.emitir(p.x, y + 0.1, p.z, 10, 1.6, 1.0);
      } else {
        p.m.position.set(p.x, y - 0.5, p.z);
        p.m.rotation.z = 0;
      }
      p.ultimo = tt;
    }
    particulas.actualizar(0.016);
  }
  return { grupo, actualizar, particulas };
}