// cubierta.js — castillo de popa elevado, escaleras, cubierta de castillo,
// barandillas con balaustres (instanciadas) y escotillas de cubierta.

import * as THREE from 'three';
import { fusionarGeometrias } from './util.js';
import { puntoPerfil, xEstacion, mitadAncho, Y_CUBIERTA, Y_CASTILLO } from './casco.js';

const MADERA = new THREE.Color(0x6b4a28);
const MADERA_OSC = new THREE.Color(0x40291a);
const TOLDilla = new THREE.Color(0x8a6a42);

function caja(w, h, d, x, y, z, color, rotY = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y, z);
  g.userData.color = color;
  return g;
}

export function crearCubierta() {
  const grupo = new THREE.Group();
  grupo.name = 'cubierta';
  const piezas = [];

  const T0 = 0.30; // frente del castillo
  const xF = xEstacion(T0);
  const zgF = puntoPerfil(T0, 1)[0];

  // --- muros laterales del castillo (del pañol a la cubierta alta) ---
  for (const lado of [1, -1]) {
    const filas = [];
    for (let i = 0; i <= 10; i++) {
      const t = (i / 10) * T0;
      const [zg, yg] = puntoPerfil(t, 1);
      const x = xEstacion(t);
      filas.push([
        new THREE.Vector3(x, yg + 0.05, zg * 1.0 * lado),
        new THREE.Vector3(x, Y_CASTILLO, zg * 0.88 * lado),
      ]);
    }
    for (let i = 0; i < 10; i++) {
      const [a, b] = filas[i], [c, d] = filas[i + 1];
      const g = new THREE.BufferGeometry();
      const p = [];
      const quad = (A, B, C, D) => p.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z, A.x, A.y, A.z, C.x, C.y, C.z, D.x, D.y, D.z);
      if (lado > 0) quad(a, c, d, b); else quad(a, b, d, c);
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.computeVertexNormals();
      g.userData.color = MADERA;
      piezas.push(g);
    }
  }

  // --- frente del castillo ---
  const frente = caja(0.25, Y_CASTILLO - Y_CUBIERTA + 0.4, zgF * 1.76, xF, (Y_CASTILLO + Y_CUBIERTA) / 2, 0, MADERA);
  piezas.push(frente);

  // --- cubierta del castillo (tablas) ---
  {
    const p = [], idx = [];
    const NX = 10, NZ = 7;
    for (let i = 0; i <= NX; i++) {
      const t = (i / NX) * T0;
      const zg = puntoPerfil(t, 1)[0] * 0.88;
      for (let j = 0; j <= NZ; j++) {
        const u = -1 + (2 * j) / NZ;
        p.push(xEstacion(t), Y_CASTILLO, zg * u);
      }
    }
    for (let i = 0; i < NX; i++)
      for (let j = 0; j < NZ; j++) {
        const a = i * (NZ + 1) + j, b = a + 1, c = a + NZ + 1, d = c + 1;
        idx.push(a, d, c, a, b, d);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.userData.color = TOLDilla;
    piezas.push(g);
  }

  // --- escaleras a cada lado del castillo ---
  for (const lado of [1, -1]) {
    for (let s = 0; s < 4; s++) {
      const y = Y_CUBIERTA + 0.45 + s * 0.56;
      piezas.push(caja(0.55, 0.16, 1.3, xF + 0.5 - s * 0.5, y, lado * (zgF * 0.88 - 0.5), MADERA_OSC));
    }
  }

  // --- barandilla del castillo: travesaños + balaustres (instanciados) ---
  const zg = zgF * 0.88;
  const balusters = [];
  const railY = Y_CASTILLO + 0.62;
  piezas.push(caja(0.1, 0.1, zg * 2, xF - 0.15, railY, 0, MADERA_OSC)); // travesaño de proa del castillo
  for (const lado of [1, -1]) {
    piezas.push(caja(10.4, 0.1, 0.1, -12.9, railY, lado * zg, MADERA_OSC));
    for (let i = 0; i <= 9; i++) {
      const t = 0.02 + (i / 9) * (T0 - 0.04);
      balusters.push([xEstacion(t), lado * puntoPerfil(t, 1)[0] * 0.88]);
    }
  }
  for (let i = 0; i <= 8; i++) {
    const u = -1 + (2 * i) / 8;
    balusters.push([xF - 0.15, u * zg]);
  }

  // --- escotillas con aro en la cubierta baja ---
  for (const x of [1.5, 7.5]) {
    piezas.push(caja(2.2, 0.22, 1.6, x, Y_CUBIERTA + 0.11, 0, MADERA_OSC));
    piezas.push(caja(1.8, 0.1, 1.2, x, Y_CUBIERTA + 0.2, 0, new THREE.Color(0x120c06)));
  }

  const malla = new THREE.Mesh(fusionarGeometrias(piezas, true), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  malla.castShadow = true;
  malla.receiveShadow = true;
  grupo.add(malla);

  const geoBal = new THREE.CylinderGeometry(0.045, 0.06, 0.62, 6);
  const inst = new THREE.InstancedMesh(geoBal, new THREE.MeshLambertMaterial({ color: 0x4a3925 }), balusters.length);
  const m = new THREE.Matrix4();
  balusters.forEach(([x, z], i) => {
    m.makeTranslation(x, Y_CASTILLO + 0.31, z);
    inst.setMatrixAt(i, m);
  });
  inst.castShadow = true;
  grupo.add(inst);
  return grupo;
}