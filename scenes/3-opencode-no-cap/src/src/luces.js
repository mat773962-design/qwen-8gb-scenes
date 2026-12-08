import * as THREE from 'three';

export function build(scene) {
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x7a6a4f, 1.0);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.0);
  sun.position.set(70, 110, 45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -95; sc.right = 95; sc.top = 95; sc.bottom = -95;
  sc.near = 20; sc.far = 320;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  return sun;
}