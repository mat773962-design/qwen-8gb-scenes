// estrella.js — estrella fugaz ocasional: una raya de luz cruzando el cielo
// nocturna con desvanecido de entrada y salida.

import * as THREE from 'three';

export function crearEstrellaFugaz() {
  const grupo = new THREE.Group();
  const geo = new THREE.PlaneGeometry(4.2, 0.14, 1, 1);
  // alfa por vértice: cabeza brillante, cola desvanecida
  const n = geo.attributes.position.count;
  const col = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const u = geo.attributes.position.getX(i) / 4.2 + 0.5;
    col[i * 4] = 1; col[i * 4 + 1] = 1; col[i * 4 + 2] = 1;
    col[i * 4 + 3] = Math.pow(u, 1.6);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  const planos = [];
  for (const rot of [0, Math.PI / 2]) {
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = rot === 0 ? 0 : Math.PI / 2;
    grupo.add(m);
    planos.push(m);
  }
  grupo.visible = false;

  const estado = { proxima: 6, t0: -1, dur: 0.9, dir: new THREE.Vector3(), inicio: new THREE.Vector3() };
  const V = new THREE.Vector3();

  function actualizar(t, noche) {
    if (estado.t0 < 0 && noche > 0.55 && t > estado.proxima) {
      estado.t0 = t;
      const az = Math.random() * Math.PI * 2;
      const el = 0.5 + Math.random() * 0.5;
      estado.inicio.set(Math.cos(az) * 2200, Math.sin(el) * 2200, Math.sin(az) * 2200);
      V.set(Math.random() - 0.5, -0.25 - Math.random() * 0.3, Math.random() - 0.5).normalize();
      estado.dir.copy(V);
      grupo.visible = true;
    }
    if (estado.t0 >= 0) {
      const u = (t - estado.t0) / estado.dur;
      if (u >= 1) {
        estado.t0 = -1;
        grupo.visible = false;
        estado.proxima = t + 7 + Math.random() * 9;
        return;
      }
      grupo.position.copy(estado.inicio).addScaledVector(estado.dir, u * 900);
      mat.opacity = Math.sin(u * Math.PI) * 0.95;
      grupo.scale.setScalar(0.7 + u * 0.8);
      // orientar la raya a lo largo de la dirección de vuelo
      const x = estado.dir;
      const y = new THREE.Vector3(0, 1, 0).cross(x).normalize();
      const z = new THREE.Vector3().crossVectors(x, y);
      grupo.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    }
  }
  return { grupo, actualizar };
}