import * as THREE from 'three';
import { Voxels, semilla } from './voxel.js';

export function construirNubes() {
  const grupo = new THREE.Group();
  const r = semilla(2024);
  const blancos = [0xffffff, 0xf4f8fc, 0xe8eef6];

  for (let i = 0; i < 16; i++) {
    const b = new Voxels();
    const cx = (r() * 2 - 1) * 130;
    const cy = 40 + r() * 16;
    const cz = (r() * 2 - 1) * 130;
    const blobs = 3 + Math.floor(r() * 4);
    for (let j = 0; j < blobs; j++) {
      const w = 4 + Math.floor(r() * 6);
      const d = 3 + Math.floor(r() * 4);
      const h = 2 + Math.floor(r() * 2);
      const ox = Math.round((r() * 2 - 1) * 6);
      const oz = Math.round((r() * 2 - 1) * 4);
      const oy = Math.floor(r() * 2);
      const col = blancos[Math.floor(r() * 3)];
      b.caja(cx + ox, cy + oy, cz + oz, cx + ox + w, cy + oy + h - 1, cz + oz + d, col);
    }
    const m = b.malla(false);
    m.material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    m.receiveShadow = false;
    m.userData.vel = 0.6 + r() * 0.9;
    grupo.add(m);
  }
  return grupo;
}

export function moverNubes(grupo, dt) {
  for (const n of grupo.children) {
    n.position.x += n.userData.vel * dt;
    if (n.position.x > 160) n.position.x = -160;
  }
}