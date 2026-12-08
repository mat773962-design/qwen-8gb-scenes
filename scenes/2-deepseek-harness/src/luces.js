import * as THREE from 'three';

// Iluminación: sol cálido con sombras suaves, hemisferio cielo/tierra
// y un leve ambiente de relleno.

export function construirLuces() {
  const group = new THREE.Group();

  const sol = new THREE.DirectionalLight(0xfff1d0, 2.6);
  sol.position.set(140, 180, 90);
  sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  const d = 160;
  Object.assign(sol.shadow.camera, { left: -d, right: d, top: d, bottom: -d, near: 10, far: 600 });
  sol.shadow.bias = -0.0002;
  sol.shadow.normalBias = 0.8;
  group.add(sol);
  group.add(sol.target);

  const hemi = new THREE.HemisphereLight(0xbdd7ff, 0x5e7a3a, 0.75);
  group.add(hemi);

  const relleno = new THREE.AmbientLight(0x8fa8c8, 0.35);
  group.add(relleno);

  return { group, sol };
}