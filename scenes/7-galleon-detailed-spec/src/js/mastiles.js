// mastiles.js — tres mástiles con vergas y cofa, bauprés, y jarcia:
// amarras, bauprés y escalas de cuerda (flechastes) con peldaños instanciados.

import * as THREE from 'three';
import { fusionarGeometrias } from './util.js';
import { puntoPerfil, xEstacion, Y_CUBIERTA } from './casco.js';

export const MASTILES = {
  proa: { x: 8.5, base: 2.2, alto: 19.5, r0: 0.34, r1: 0.16, inclinar: -0.05 },
  mayor: { x: -1.5, base: 2.2, alto: 23.5, r0: 0.40, r1: 0.18, inclinar: 0 },
  mesana: { x: -11.5, base: 5.0, alto: 15.0, r0: 0.28, r1: 0.13, inclinar: 0.10 },
};
export const VERGAS = [
  { mastil: 'proa', y: 12.6, largo: 10.5 }, { mastil: 'proa', y: 16.6, largo: 8.0 },
  { mastil: 'mayor', y: 11.5, largo: 12.5 }, { mastil: 'mayor', y: 16.0, largo: 10.0 },
  { mastil: 'mayor', y: 20.0, largo: 6.5 },
];

const MASTIL_COL = new THREE.Color(0x5a4126);
const CUERDA = 0x2e2620;

export function crearMastiles() {
  const grupo = new THREE.Group();
  grupo.name = 'mastiles';
  const piezas = [];
  const cuerdas = [];
  const peldaños = [];

  const tope = {};
  for (const [nombre, m] of Object.entries(MASTILES)) {
    const h = m.alto;
    const g = new THREE.CylinderGeometry(m.r1, m.r0, h, 10);
    g.translate(0, h / 2, 0);
    g.rotateZ(m.inclinar);
    g.translate(m.x, m.base, 0);
    g.userData.color = MASTIL_COL;
    piezas.push(g);
    tope[nombre] = new THREE.Vector3(m.x - Math.sin(m.inclinar) * m.alto, m.base + Math.cos(m.inclinar) * m.alto, 0);
  }

  // vergas
  for (const v of VERGAS) {
    const m = MASTILES[v.mastil];
    const t = (v.y - m.base) / m.alto;
    const xc = m.x - Math.sin(m.inclinar) * m.alto * t;
    const g = new THREE.CylinderGeometry(0.07, 0.11, v.largo, 8);
    g.rotateX(Math.PI / 2);
    g.translate(xc, v.y, 0);
    g.userData.color = MASTIL_COL;
    piezas.push(g);
    v.x = xc;
  }

  // cofa en el palo mayor
  {
    const y = 18.2;
    const plat = new THREE.CylinderGeometry(1.05, 0.95, 0.14, 12);
    plat.translate(MASTILES.mayor.x, y, 0);
    plat.userData.color = MASTIL_COL;
    piezas.push(plat);
    const muro = new THREE.CylinderGeometry(1.0, 1.0, 0.75, 12, 1, true);
    muro.translate(MASTILES.mayor.x, y + 0.42, 0);
    muro.userData.color = new THREE.Color(0x4a3520);
    piezas.push(muro);
  }

  // bauprés
  {
    const g = new THREE.CylinderGeometry(0.10, 0.22, 12, 8);
    g.rotateZ(-1.19);
    g.translate(15.5 + Math.cos(0.38) * 6, 4.3 + Math.sin(0.38) * 6, 0);
    g.userData.color = MASTIL_COL;
    piezas.push(g);
  }

  const addCuerda = (a, b) => cuerdas.push(a.x, a.y, a.z, b.x, b.y, b.z);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // amarras (shrouds) a ambos lados de proa y mayoral, con escalas de cuerda
  for (const nombre of ['proa', 'mayor']) {
    const m = MASTILES[nombre];
    const top = tope[nombre];
    for (const lado of [1, -1]) {
      const pies = [];
      const n = 4;
      for (let i = 0; i < n; i++) {
        const x = m.x - 2.2 + (i / (n - 1)) * 4.4;
        const z = puntoPerfil(Math.min(0.95, Math.max(0.05, (x + 17.1) / 33.1)), 1)[0] * 0.95 * lado;
        const pie = V(x, Y_CUBIERTA + 0.1, z);
        addCuerda(top, pie);
        pies.push(pie);
      }
      // flechastes: peldaños entre amarras vecinas
      for (let i = 0; i < n - 1; i++) {
        for (let j = 1; j <= 7; j++) {
          const f = j / 8;
          const a = pies[i].clone().lerp(top, f);
          const b = pies[i + 1].clone().lerp(top, f);
          peldaños.push([a, b]);
        }
      }
    }
  }
  // burdas: del tope de cada mástil a la popa / al mástil vecino / al bauprés
  addCuerda(tope.proa, V(19.5, 7.2, 0));
  addCuerda(tope.proa, V(-6, 16.5, 0));
  addCuerda(tope.mayor, V(6.5, 15.0, 0));
  addCuerda(tope.mayor, V(-14.5, 11.5, 0));
  addCuerda(tope.mesana, V(-16.5, 6.0, 1.6));
  addCuerda(tope.mesana, V(-16.5, 6.0, -1.6));
  for (const lado of [1, -1]) {
    addCuerda(tope.mayor, V(-15.5, 4.6, 3.6 * lado));
    addCuerda(tope.proa, V(12.5, 3.6, 3.0 * lado));
  }

  const mallaCuerda = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(cuerdas, 3)),
    new THREE.LineBasicMaterial({ color: CUERDA })
  );
  grupo.add(mallaCuerda);

  const malla = new THREE.Mesh(fusionarGeometrias(piezas, true), new THREE.MeshLambertMaterial({ vertexColors: true }));
  malla.castShadow = true;
  grupo.add(malla);

  const geoP = new THREE.CylinderGeometry(0.028, 0.028, 1, 5);
  const inst = new THREE.InstancedMesh(geoP, new THREE.MeshLambertMaterial({ color: 0x3a2f22 }), peldaños.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3(), mid = new THREE.Vector3();
  peldaños.forEach(([a, b], i) => {
    dir.subVectors(b, a);
    const len = dir.length();
    mid.addVectors(a, b).multiplyScalar(0.5);
    q.setFromUnitVectors(up, dir.normalize());
    m.compose(mid, q, new THREE.Vector3(1, len, 1));
    inst.setMatrixAt(i, m);
  });
  grupo.add(inst);
  return grupo;
}