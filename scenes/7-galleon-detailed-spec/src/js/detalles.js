// detalles.js — vida de cubierta: troneras con marco, timón y caña, mascarón
// de proa, barriles (instanciados), cajas, cañones con carros, ancla y rollos de cuerda.

import * as THREE from 'three';
import { fusionarGeometrias } from './util.js';
import { puntoPerfil, xEstacion, vEnAltura, Y_CUBIERTA } from './casco.js';

const MADERA = new THREE.Color(0x5f4226);
const MADERA_O = new THREE.Color(0x3a2716);
const HIERRO = new THREE.Color(0x2b2b30);
const CUERDA = new THREE.Color(0x8a7248);

function caja(w, h, d, x, y, z, color, rx = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx) g.rotateX(rx);
  g.translate(x, y, z);
  g.userData.color = color;
  return g;
}

export function crearDetalles() {
  const grupo = new THREE.Group();
  grupo.name = 'detalles';
  const piezas = [];

  // --- troneras con marco en ambos costados ---
  for (const lado of [1, -1]) {
    for (let i = 0; i < 5; i++) {
      const x = -10 + i * 5;
      const t = (x + 17.1) / 33.1;
      const [z0] = puntoPerfil(t, vEnAltura(t, 1.7));
      const forma = new THREE.Shape();
      forma.moveTo(-0.6, -0.6); forma.lineTo(0.6, -0.6); forma.lineTo(0.6, 0.6); forma.lineTo(-0.6, 0.6);
      const hueco = new THREE.Path();
      hueco.moveTo(-0.42, -0.42); hueco.lineTo(0.42, -0.42); hueco.lineTo(0.42, 0.42); hueco.lineTo(-0.42, 0.42);
      forma.holes.push(hueco);
      const marco = new THREE.ShapeGeometry(forma);
      marco.rotateY(lado > 0 ? 0 : Math.PI);
      marco.translate(x, 1.7, z0 * lado + 0.07 * lado);
      marco.userData.color = MADERA_O;
      piezas.push(marco);
      const obs = new THREE.PlaneGeometry(0.9, 0.9);
      if (lado < 0) obs.rotateY(Math.PI);
      obs.translate(x, 1.7, z0 * lado + 0.02 * lado);
      obs.userData.color = new THREE.Color(0x060606);
      piezas.push(obs);
    }
  }

  // --- timón, cable y caña del timonel ---
  piezas.push(caja(0.9, 3.0, 0.16, -17.7, -0.7, 0, MADERA_O));
  const cabezote = new THREE.CylinderGeometry(0.14, 0.16, 2.6, 8);
  cabezote.translate(-17.4, 4.2, 0);
  cabezote.userData.color = MADERA_O;
  piezas.push(cabezote);
  const cana = new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6);
  cana.rotateZ(1.35);
  cana.translate(-16.5, 5.7, 0);
  cana.userData.color = MADERA;
  piezas.push(cana);

  // --- mascarón de proa (figura tallada estilizada) ---
  const dorado = new THREE.Color(0xb08d3f);
  const torso = new THREE.ConeGeometry(0.34, 1.7, 8);
  torso.rotateZ(-0.5);
  torso.translate(16.6, 4.4, 0);
  torso.userData.color = dorado;
  piezas.push(torso);
  const cabeza = new THREE.SphereGeometry(0.26, 10, 8);
  cabeza.translate(17.3, 5.1, 0);
  cabeza.userData.color = dorado;
  piezas.push(cabeza);
  for (const lado of [1, -1]) {
    const brazo = new THREE.ConeGeometry(0.09, 0.8, 6);
    brazo.rotateZ(-1.9);
    brazo.translate(16.9, 4.7, 0.22 * lado);
    brazo.userData.color = dorado;
    piezas.push(brazo);
  }
  const pico = new THREE.ConeGeometry(0.22, 0.9, 6);
  pico.rotateZ(2.2);
  pico.translate(16.9, 3.4, 0);
  pico.userData.color = MADERA_O;
  piezas.push(pico);

  // --- barriles con aros (geometría instanciada) ---
  const perfilB = [];
  for (const [r, y] of [[0.0, 0], [0.30, 0.02], [0.36, 0.22], [0.38, 0.45], [0.36, 0.68], [0.30, 0.88], [0.0, 0.9]])
    perfilB.push(new THREE.Vector2(r, y));
  const cuerpo = new THREE.LatheGeometry(perfilB, 10);
  cuerpo.userData.color = new THREE.Color(0x7a5836);
  const aros = [];
  for (const y of [0.24, 0.66]) {
    const a = new THREE.TorusGeometry(0.365, 0.022, 5, 12);
    a.rotateX(Math.PI / 2);
    a.translate(0, y, 0);
    a.userData.color = HIERRO;
    aros.push(a);
  }
  const geoBarril = fusionarGeometrias([cuerpo, ...aros], true);
  const lugares = [[3.6, 1.9, 0.2], [4.4, 2.4, 1.1], [3.9, 2.6, -0.9], [-4.5, -2.0, 0.5], [-5.2, -1.4, 2.2], [9.5, 1.6, -0.4]];
  const instB = new THREE.InstancedMesh(geoBarril, new THREE.MeshLambertMaterial({ vertexColors: true }), lugares.length);
  const m = new THREE.Matrix4();
  lugares.forEach(([x, z, rot], i) => {
    const y = x < -6 ? 5.3 : Y_CUBIERTA;
    m.makeRotationY(rot);
    m.setPosition(x, y, z);
    instB.setMatrixAt(i, m);
  });
  instB.castShadow = true;
  grupo.add(instB);

  // --- cajas ---
  piezas.push(caja(0.95, 0.8, 0.95, 6.5, Y_CUBIERTA + 0.4, -2.1, MADERA));
  piezas.push(caja(0.8, 0.7, 0.8, 7.3, Y_CUBIERTA + 0.35, -1.4, MADERA_O));
  piezas.push(caja(1.1, 0.5, 0.8, -8.5, 5.3 + 0.25, 1.8, MADERA));

  // --- cañones con carros (dos por lado) ---
  for (const lado of [1, -1]) {
    for (const x of [-3.5, 3.0]) {
      const z = 1.9 * lado;
      piezas.push(caja(0.55, 0.42, 0.75, x, Y_CUBIERTA + 0.21, z, MADERA_O));
      const tub = new THREE.CylinderGeometry(0.13, 0.19, 1.8, 10);
      tub.rotateX(Math.PI / 2);
      tub.rotateY(0);
      tub.translate(x, Y_CUBIERTA + 0.55, z + 0.5 * lado);
      tub.userData.color = HIERRO;
      piezas.push(tub);
      for (const dx of [-0.2, 0.2])
        for (const dz of [-0.28, 0.28]) {
          const rueda = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 8);
          rueda.rotateZ(Math.PI / 2);
          rueda.translate(x + dx, Y_CUBIERTA + 0.14, z + dz);
          rueda.userData.color = MADERA_O;
          piezas.push(rueda);
        }
    }
  }

  // --- ancla colgada en el costado de estribor ---
  {
    const x = 12.5, z = 3.1;
    piezas.push(caja(0.13, 2.1, 0.13, x, 1.1, z, HIERRO));
    piezas.push(caja(1.1, 0.13, 0.13, x, 2.0, z, HIERRO));
    for (const s of [1, -1]) {
      const brazo = caja(0.7, 0.12, 0.12, x + 0.25 * s, 0.25, z, HIERRO);
      brazo.rotateZ(0);
      piezas.push(brazo);
      const puna = new THREE.ConeGeometry(0.16, 0.4, 4);
      puna.rotateZ(s > 0 ? -0.7 : 0.7);
      puna.translate(x + 0.6 * s, 0.35, z);
      puna.userData.color = HIERRO;
      piezas.push(puna);
    }
  }

  // --- rollos de cuerda ---
  for (const [x, z] of [[6.2, 1.6], [-4.2, -2.4], [10.2, -1.4]]) {
    const r = new THREE.TorusGeometry(0.42, 0.11, 6, 14);
    r.rotateX(Math.PI / 2);
    r.scale(1, 0.5, 1);
    r.translate(x, Y_CUBIERTA + 0.1, z);
    r.userData.color = CUERDA;
    piezas.push(r);
  }

  const malla = new THREE.Mesh(fusionarGeometrias(piezas, true), new THREE.MeshLambertMaterial({ vertexColors: true }));
  malla.castShadow = true;
  malla.receiveShadow = true;
  grupo.add(malla);
  return grupo;
}