import * as THREE from 'three';

export function crearLuces(scene) {
  const amb = new THREE.AmbientLight(0xcfe0ff, 0.55);
  scene.add(amb);

  const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x5d7a3a, 0.35);
  scene.add(hemi);

  const sol = new THREE.DirectionalLight(0xfff2d8, 1.5);
  sol.position.set(70, 110, 45);
  sol.castShadow = true;
  sol.shadow.camera.left = -110;
  sol.shadow.camera.right = 110;
  sol.shadow.camera.top = 110;
  sol.shadow.camera.bottom = -110;
  sol.shadow.camera.near = 10;
  sol.shadow.camera.far = 320;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.bias = -0.0006;
  scene.add(sol);

  const rebote = new THREE.DirectionalLight(0x8fb4e8, 0.25);
  rebote.position.set(-60, 40, -70);
  scene.add(rebote);

  return { sol, amb };
}