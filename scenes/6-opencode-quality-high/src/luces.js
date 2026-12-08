import * as THREE from 'three';

export function crearLuces(scene) {
  scene.background = new THREE.Color(0x8fc1e8);
  scene.fog = new THREE.Fog(0x8fc1e8, 105, 260);

  const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x77643f, 0.62);
  scene.add(hemi);

  const sol = new THREE.DirectionalLight(0xffeecb, 1.9);
  sol.position.set(70, 100, 50);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  const cam = sol.shadow.camera;
  cam.left = -85;
  cam.right = 85;
  cam.top = 85;
  cam.bottom = -85;
  cam.near = 20;
  cam.far = 320;
  sol.shadow.bias = -0.0004;
  scene.add(sol);

  const relleno = new THREE.DirectionalLight(0xa8c4ff, 0.38);
  relleno.position.set(-60, 40, -70);
  scene.add(relleno);
  return { sol, hemi };
}