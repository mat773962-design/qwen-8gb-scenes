import * as THREE from 'three';
import { alturaEn } from './terreno.js';

function hash(a, b) {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function crearVegetacion(scene) {
  const troncos = [];
  const hojas = [];
  const matas = [];
  const piedras = [];
  const dentro = [[-17, 6], [17, 6], [-8, 14], [8, 14], [-18, -8], [18, -8]];

  const arboler = (x, z, pino) => {
    const y = alturaEn(x, z);
    const r = hash(x, z);
    troncos.push([x, y + 1.2, z, 0.8, 2.4, 0.8, new THREE.Color().setHSL(0.07, 0.4, 0.24 + r * 0.08)]);
    const verde = new THREE.Color().setHSL(0.30 + r * 0.05, 0.5, 0.26 + r * 0.08);
    if (pino) {
      hojas.push([x, y + 3.4, z, 3.2, 1.6, 3.2, verde]);
      hojas.push([x, y + 4.8, z, 2.3, 1.5, 2.3, verde.clone().offsetHSL(0, 0, 0.03)]);
      hojas.push([x, y + 6.1, z, 1.4, 1.5, 1.4, verde.clone().offsetHSL(0, 0, 0.06)]);
      hojas.push([x, y + 7.2, z, 0.7, 1.2, 0.7, verde.clone().offsetHSL(0, 0, 0.09)]);
    } else {
      hojas.push([x, y + 3.2, z, 3.6, 1.8, 3.6, verde]);
      hojas.push([x, y + 4.6, z, 2.6, 1.5, 2.6, verde.clone().offsetHSL(0, 0, 0.04)]);
      hojas.push([x, y + 5.7, z, 1.5, 1.2, 1.5, verde.clone().offsetHSL(0, 0, 0.08)]);
    }
  };

  for (let x = -70; x <= 70; x += 4) {
    for (let z = -70; z <= 70; z += 4) {
      const r = hash(x + 31, z + 17);
      const cx = x + (hash(x, z) - 0.5) * 3;
      const cz = z + (hash(z, x) - 0.5) * 3;
      const d = Math.hypot(cx, cz);
      const dp = Math.hypot(cx + 34, cz - 28);
      const t = alturaEn(cx, cz);
      const aldea = [[-14, 34], [16, 30], [-16, 40], [14, 40]];
      const libre = d > 27 && dp > 13 && t >= 0 &&
        !(Math.abs(cx) <= 6 && cz > 18) &&
        !(Math.abs(cx) > 8 && Math.abs(cx) < 24 && cz > 38 && cz < 66) &&
        !aldea.some(([ax, az]) => Math.hypot(cx - ax, cz - az) < 10);
      if (!libre) continue;
      if (r < 0.10) arboler(cx, cz, hash(x * 2, z) < 0.4);
      else if (r < 0.14) matas.push([cx, t + 0.6, cz, 1.6, 1.2, 1.6]);
      else if (r < 0.16) piedras.push([cx, t + 0.4, cz, 1.4, 0.8, 1.1]);
      else if (r < 0.34) matas.push([cx, t + 0.22, cz, 0.55, 0.45, 0.55]);
    }
  }
  for (const [x, z] of dentro) arboler(x, z, false);
  arboler(-10, 29, false);
  arboler(10, 29, false);

  const mk = (arr, mat) => {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, arr.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const m = new THREE.Matrix4();
    arr.forEach((a, i) => {
      const [x, y, z, sx, sy, sz, c] = a;
      m.makeScale(sx, sy, sz);
      m.setPosition(x, y, z);
      mesh.setMatrixAt(i, m);
      if (c) mesh.setColorAt(i, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);
  };
  mk(troncos, new THREE.MeshLambertMaterial({ color: 0xffffff }));
  mk(hojas, new THREE.MeshLambertMaterial({ color: 0xffffff }));
  mk(matas, new THREE.MeshLambertMaterial({ color: 0x3f6d2a }));
  mk(piedras, new THREE.MeshLambertMaterial({ color: 0x8d867c }));
}