// nubes.js — cúmulos irregulares con volumen (esferas instanciadas) que se
// desplazan con el viento y se tiñen con la luz del momento: blancas de día,
// rosadas y naranjas al atardecer, grises azuladas de noche.

import * as THREE from 'three';
import { rngSemilla } from './util.js';

export function crearNubes() {
  const rnd = rngSemilla(9);
  const clusters = [];
  for (let c = 0; c < 10; c++) {
    const ang = rnd() * Math.PI * 2;
    const dist = 220 + rnd() * 300;
    const alt = 70 + rnd() * 80;
    const n = 6 + Math.floor(rnd() * 4);
    const esferas = [];
    for (let i = 0; i < n; i++) {
      esferas.push({
        ox: (rnd() - 0.5) * 30, oy: (rnd() - 0.5) * 8, oz: (rnd() - 0.5) * 16,
        s: 5 + rnd() * 9, f: rnd() * 6.28,
      });
    }
    clusters.push({
      pos: new THREE.Vector3(Math.cos(ang) * dist, alt, Math.sin(ang) * dist),
      esferas,
    });
  }
  const total = clusters.reduce((s, c) => s + c.esferas.length, 0);
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, fog: true });
  const inst = new THREE.InstancedMesh(geo, mat, total);
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const col = new THREE.Color();
  let k = 0;
  for (const c of clusters)
    for (const s of c.esferas) {
      const g = 0.82 + 0.18 * rnd();
      inst.setColorAt(k++, col.setRGB(g, g, Math.min(1, g * 1.03)));
    }
  inst.frustumCulled = false;

  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  const v = new THREE.Vector3(), sc = new THREE.Vector3();
  const IDQ = new THREE.Quaternion();

  function actualizar(dt, t) {
    let i = 0;
    for (const c of clusters) {
      c.pos.x += 2.4 * dt; // viento suave
      if (c.pos.x > 540) c.pos.x -= 1080;
      for (const s of c.esferas) {
        v.set(c.pos.x + s.ox, c.pos.y + s.oy + Math.sin(t * 0.12 + s.f) * 0.8, c.pos.z + s.oz);
        sc.set(s.s, s.s * 0.52, s.s * 0.8);
        m.compose(v, IDQ, sc);
        inst.setMatrixAt(i++, m);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
  }
  return { mesh: inst, actualizar, mat };
}