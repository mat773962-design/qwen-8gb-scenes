// fauna.js — gaviotas que planean y aletean de día (desaparecen de noche) y
// una ballena lejana que asoma el lomo y lanza un chorro de vez en cuando.

import * as THREE from 'three';
import { crearParticulas } from './delfines.js';

const BLANCO = new THREE.MeshLambertMaterial({ color: 0xe8ecf0, transparent: true });
const GRIS = new THREE.MeshLambertMaterial({ color: 0x8a949e, transparent: true });
const PICO = new THREE.MeshLambertMaterial({ color: 0xd8a021, transparent: true });

function gaviota() {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), BLANCO);
  cuerpo.scale.set(2.4, 0.8, 0.8);
  g.add(cuerpo);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), BLANCO);
  cabeza.position.set(0.42, 0.06, 0);
  g.add(cabeza);
  const pico = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), PICO);
  pico.rotateZ(-Math.PI / 2);
  pico.position.set(0.6, 0.05, 0);
  g.add(pico);
  const alas = [];
  for (const s of [1, -1]) {
    const pivote = new THREE.Group();
    pivote.position.set(0, 0.05, 0.1 * s);
    const ala = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 1.0), GRIS);
    ala.rotation.x = -Math.PI / 2;
    ala.position.z = 0.5 * s;
    pivote.add(ala);
    // la punta de la ala es más oscura
    g.add(pivote);
    alas.push(pivote);
  }
  return { g, alas };
}

export function crearFauna() {
  const grupo = new THREE.Group();
  grupo.name = 'fauna';

  const gavis = [];
  for (let i = 0; i < 6; i++) {
    const { g, alas } = gaviota();
    grupo.add(g);
    gavis.push({
      g, alas, R: 24 + i * 6, alt: 13 + (i % 3) * 6, w: (0.09 + (i % 4) * 0.02) * (i % 2 ? 1 : -1),
      fase: i * 1.7, ciclo: 4 + (i % 3),
    });
  }

  // --- ballena lejana ---
  const ballena = new THREE.Group();
  ballena.position.set(-140, 0, -300);
  ballena.rotation.y = 0.7;
  const lomo = new THREE.Mesh(
    new THREE.SphereGeometry(1, 12, 8),
    new THREE.MeshLambertMaterial({ color: 0x25313d })
  );
  lomo.scale.set(12, 2.8, 3.6);
  ballena.add(lomo);
  const aleta = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 6), new THREE.MeshLambertMaterial({ color: 0x1d2731 }));
  aleta.scale.set(1, 1, 0.3);
  aleta.position.set(-1, 2.4, 0);
  ballena.add(aleta);
  const chorro = crearParticulas(140);
  grupo.add(ballena, chorro.puntos);
  let ultimoCiclo = -1;

  function actualizar(t, noche) {
    // gaviotas
    const op = Math.min(1, Math.max(0, 1 - noche * 1.7));
    BLANCO.opacity = op; GRIS.opacity = op; PICO.opacity = op;
    grupo.visible = true;
    for (const b of gavis) {
      b.g.visible = op > 0.03;
      if (!b.g.visible) continue;
      const a = b.fase + b.w * t;
      b.g.position.set(Math.cos(a) * b.R, b.alt + Math.sin(t * 0.4 + b.fase) * 1.5, Math.sin(a) * b.R);
      b.g.rotation.y = b.w > 0 ? -(a + Math.PI / 2) : (Math.PI / 2 - a);
      b.g.rotation.z = 0.25 * Math.sign(b.w);
      const aletea = Math.sin(t * 0.5 + b.fase * 3) > 0.2;
      const bat = aletea ? 0.25 + 0.7 * Math.sin(t * 8 + b.fase) : 0.08;
      b.alas[0].rotation.x = bat;
      b.alas[1].rotation.x = -bat;
    }
    // ballena: asoma el lomo y echa el chorro
    const PER = 34;
    const tt = t % PER;
    const cyc = Math.floor(t / PER);
    let y = -6;
    if (tt < 7) y = -6 + 7.2 * (tt / 7) * (tt / 7) * (3 - 2 * tt / 7);
    else if (tt < 16) y = 1.2 + Math.sin(t * 0.8) * 0.15;
    else if (tt < 23) y = 1.2 - 7.2 * ((tt - 16) / 7) * ((tt - 16) / 7) * (3 - 2 * (tt - 16) / 7);
    ballena.position.y = y;
    if (cyc !== ultimoCiclo && tt > 6.5) {
      ultimoCiclo = cyc;
      chorro.emitir(-140, 3.4, -300, 60, 5.5, 0.9);
    }
    chorro.mat.uniforms.uLuz.value = 1 - noche * 0.6;
    chorro.actualizar(0.016);
  }
  return { grupo, actualizar };
}