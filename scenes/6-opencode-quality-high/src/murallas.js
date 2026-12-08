import * as THREE from 'three';

function hash(x, y, z) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

function colorPiedra(x, y, z) {
  const r = hash(x, y, z);
  const c = new THREE.Color();
  let l = 0.50 + r * 0.10;
  if (y % 4 === 0) l -= 0.06;
  if (r < 0.07) l -= 0.12;
  if (r > 0.94) l += 0.08;
  return c.setHSL(0.09, 0.06, l);
}

export function crearMurallas(scene) {
  const pos = [];
  for (let x = -22; x <= 22; x++) {
    for (let z = -22; z <= 22; z++) {
      const m = Math.max(Math.abs(x), Math.abs(z));
      if (m !== 21 && m !== 22) continue;
      if (Math.abs(x) >= 18 && Math.abs(z) >= 18) continue;
      if (Math.abs(x) >= 3 && Math.abs(x) <= 7 && (z === 21 || z === 22)) continue;
      const sur = z === 21 || z === 22;
      for (let y = 0; y <= 8; y++) {
        if (sur && Math.abs(x) <= 2 && y <= 6) continue;
        pos.push([x, y, z]);
      }
      if ((x + z + 400) % 2 === 0) pos.push([x, 9, z]);
    }
  }
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(geo, mat, pos.length);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const m = new THREE.Matrix4();
  pos.forEach(([x, y, z], i) => {
    m.setPosition(x, y + 0.5, z);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, colorPiedra(x, y, z));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  scene.add(mesh);

  const corn = new THREE.MeshLambertMaterial({ color: 0x7c766e });
  for (const [x, z, w, d] of [[0, 21.5, 45, 2.8], [0, -21.5, 45, 2.8], [21.5, 0, 2.8, 45], [-21.5, 0, 2.8, 45]]) {
    const banda = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, d), corn);
    banda.position.set(x, 8.65, z);
    banda.castShadow = true;
    banda.receiveShadow = true;
    scene.add(banda);
  }
  return mesh;
}