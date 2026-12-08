import * as THREE from 'three';

function hash(a, b) {
  const s = Math.sin(a * 45.16 + b * 91.72) * 43758.5453;
  return s - Math.floor(s);
}

export function crearNubes(scene) {
  const grupo = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xeef4fa });
  for (let i = 0; i < 14; i++) {
    const nube = new THREE.Group();
    const px = -130 + hash(i, 1) * 260;
    const py = 46 + hash(i, 2) * 16;
    const pz = -130 + hash(i, 3) * 260;
    const piezas = 4 + Math.floor(hash(i, 4) * 5);
    for (let p = 0; p < piezas; p++) {
      const r1 = hash(i * 7 + p, 5), r2 = hash(i * 7 + p, 6), r3 = hash(i * 7 + p, 7);
      const caja = new THREE.Mesh(new THREE.BoxGeometry(6 + r1 * 9, 1.6 + r2 * 1.6, 4 + r3 * 6), mat);
      caja.position.set((r1 - 0.5) * 12, (r2 - 0.5) * 2.2, (r3 - 0.5) * 8);
      nube.add(caja);
    }
    nube.position.set(px, py, pz);
    nube.userData.vel = 0.6 + hash(i, 8) * 0.8;
    grupo.add(nube);
  }
  scene.add(grupo);
  return (dt) => {
    for (const nube of grupo.children) {
      nube.position.x += nube.userData.vel * dt;
      if (nube.position.x > 140) nube.position.x = -140;
    }
  };
}