// isla.js — isla lejana con colinas, palmeras y rocas, y un faro cuyo haz
// gira de noche.

import * as THREE from 'three';
import { fusionarGeometrias, rngSemilla } from './util.js';

const ARENA = new THREE.Color(0xcbb27a);
const VERDE = new THREE.Color(0x4a7a3a);
const ROCA = new THREE.Color(0x6a6a72);
const TRONCO = new THREE.Color(0x6a4a2e);
const HOJA = new THREE.Color(0x3f7a34);

function islaBase() {
  const g = [];
  const principal = new THREE.SphereGeometry(52, 20, 14);
  principal.scale(1, 0.34, 0.8);
  principal.translate(0, -6, 0);
  g.push(principal);
  const hombro = new THREE.SphereGeometry(26, 16, 12);
  hombro.scale(1, 0.4, 0.9);
  hombro.translate(30, -8, 18);
  g.push(hombro);
  const m = fusionarGeometrias(g, true);
  const pos = m.attributes.position, col = m.attributes.color;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = Math.min(1, Math.max(0, (y + 4) / 12));
    col.setXYZ(i, ARENA.r + (VERDE.r - ARENA.r) * t, ARENA.g + (VERDE.g - ARENA.g) * t, ARENA.b + (VERDE.b - ARENA.b) * t);
  }
  return m;
}

function palmera(x, z, alto, rnd) {
  const curv = (rnd() - 0.5) * 2;
  const tronco = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x, 0, z),
    new THREE.Vector3(x + curv * 0.6, alto * 0.5, z + curv * 0.3),
    new THREE.Vector3(x + curv * 1.6, alto, z + curv * 0.8),
  ]);
  return new THREE.TubeGeometry(tronco, 6, 0.32, 6);
}

function hojaFronda(lon, anch) {
  const g = new THREE.PlaneGeometry(lon, anch, 6, 1);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / lon + 0.5;
    pos.setY(i, pos.getY(i) * (1 - 0.7 * u) - 1.1 * u * u);
  }
  g.computeVertexNormals();
  return g;
}

export function crearIsla() {
  const grupo = new THREE.Group();
  grupo.name = 'isla';
  grupo.position.set(-300, 0, -340);
  grupo.scale.setScalar(2.2);
  const rnd = rngSemilla(4);

  const base = new THREE.Mesh(islaBase(), new THREE.MeshLambertMaterial({ vertexColors: true }));
  grupo.add(base);

  // rocas en la orilla
  const rocas = [];
  for (let i = 0; i < 6; i++) {
    const r = new THREE.DodecahedronGeometry(2.5 + rnd() * 3, 0);
    r.scale(1, 0.6 + rnd() * 0.5, 1);
    const a = rnd() * 6.28;
    r.translate(Math.cos(a) * (48 + rnd() * 14), -1 + rnd(), Math.sin(a) * (40 + rnd() * 12));
    rocas.push(r);
  }
  grupo.add(new THREE.Mesh(fusionarGeometrias(rocas, true), new THREE.MeshLambertMaterial({ color: ROCA })));

  // palmeras
  const troncos = [], hojas = [];
  for (let i = 0; i < 7; i++) {
    const a = rnd() * 6.28, d = 12 + rnd() * 26;
    const x = Math.cos(a) * d, z = Math.sin(a) * d * 0.7;
    const alto = 7 + rnd() * 4;
    troncos.push(palmera(x, z, alto, rnd));
    for (let j = 0; j < 7; j++) {
      const h = hojaFronda(3.4, 0.75);
      h.rotateY((j / 7) * Math.PI * 2 + rnd());
      h.rotateZ(-0.5 - rnd() * 0.4);
      h.translate(x, alto, z);
      hojas.push(h);
    }
  }
  grupo.add(new THREE.Mesh(fusionarGeometrias(troncos, true), new THREE.MeshLambertMaterial({ color: TRONCO })));
  grupo.add(new THREE.Mesh(fusionarGeometrias(hojas, true), new THREE.MeshLambertMaterial({ color: HOJA, side: THREE.DoubleSide })));

  // --- faro sobre un roquedo hacia el barco ---
  const faro = new THREE.Group();
  faro.position.set(-52, 0, 26);
  const peñasco = new THREE.DodecahedronGeometry(7, 0);
  peñasco.scale(1.3, 0.7, 1.1);
  peñasco.translate(0, 1, 0);
  faro.add(new THREE.Mesh(peñasco, new THREE.MeshLambertMaterial({ color: ROCA })));
  const torre = [];
  const c1 = new THREE.CylinderGeometry(1.5, 2.1, 5, 12); c1.translate(0, 8, 0);
  const c2 = new THREE.CylinderGeometry(1.3, 1.5, 4, 12); c2.translate(0, 12.5, 0);
  const c3 = new THREE.CylinderGeometry(1.5, 1.3, 4, 12); c3.translate(0, 16.5, 0);
  c1.userData.color = new THREE.Color(0xe8e4da);
  c2.userData.color = new THREE.Color(0xb03028);
  c3.userData.color = new THREE.Color(0xe8e4da);
  torre.push(c1, c2, c3);
  faro.add(new THREE.Mesh(fusionarGeometrias(torre, true), new THREE.MeshLambertMaterial({ vertexColors: true })));
  const galeria = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.3, 12), new THREE.MeshLambertMaterial({ color: 0x2a2a30 }));
  galeria.position.y = 18.7;
  faro.add(galeria);
  const lanterna = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.1, 1.6, 8),
    new THREE.MeshLambertMaterial({ color: 0x332211, emissive: new THREE.Color(0xffd080), emissiveIntensity: 0 })
  );
  lanterna.position.y = 19.6;
  faro.add(lanterna);
  const tejado = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.2, 8), new THREE.MeshLambertMaterial({ color: 0xb03028 }));
  tejado.position.y = 20.9;
  faro.add(tejado);

  // haz giratorio (dos conos aditivos)
  const hazMat = new THREE.MeshBasicMaterial({
    color: 0xffe0a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  const haz = new THREE.Group();
  haz.position.y = 19.6;
  for (const s of [1, -1]) {
    const cono = new THREE.Mesh(new THREE.ConeGeometry(4.5, 75, 12, 1, true), hazMat);
    cono.rotation.z = (Math.PI / 2) * s;
    cono.position.x = 37.5 * s;
    haz.add(cono);
  }
  faro.add(haz);
  grupo.add(faro);

  function actualizar(t, noche) {
    haz.rotation.y = t * 0.7;
    hazMat.opacity = noche * 0.06;
    lanterna.material.emissiveIntensity = noche * 2.5;
  }
  return { grupo, actualizar };
}