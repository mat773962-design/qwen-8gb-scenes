import * as THREE from 'three';

export function agregarLuces(escena) {
  const hemi = new THREE.HemisphereLight(0xbfd9ff, 0x6a7a4f, 1.05);
  escena.add(hemi);

  const sol = new THREE.DirectionalLight(0xfff1d6, 2.6);
  sol.position.set(70, 95, 45);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  const c = sol.shadow.camera;
  c.left = -90; c.right = 90; c.top = 90; c.bottom = -90;
  c.near = 10; c.far = 320;
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.8;
  escena.add(sol);

  const relleno = new THREE.DirectionalLight(0x9db8e8, 0.5);
  relleno.position.set(-60, 40, -50);
  escena.add(relleno);

  const fog = new THREE.PointLight(0xffa040, 60, 30, 1.6);
  fog.position.set(0, 6, 24);
  escena.add(fog);

  const patio = new THREE.PointLight(0xffc069, 50, 40, 1.6);
  patio.position.set(0, 7, -2);
  escena.add(patio);
}