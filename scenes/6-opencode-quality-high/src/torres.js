import * as THREE from 'three';

function hash(a, b, c) {
  const s = Math.sin(a * 91.7 + b * 47.3 + c * 13.9) * 43758.5453;
  return s - Math.floor(s);
}

const OSCURO = 0x2b2723;

export function crearTorres(scene) {
  const stone = [];
  const roof = [];
  const flags = [];

  const piedra = (x, y, z, osc) => {
    const r = hash(x, y, z);
    const c = new THREE.Color().setHSL(0.09, 0.06, osc ? 0.16 : 0.48 + r * 0.12);
    stone.push([x, y, z, c]);
  };
  const teja = (x, y, z) => {
    const r = hash(x + 5, y, z + 9);
    roof.push([x, y, z, new THREE.Color().setHSL(0.02, 0.55, 0.30 + r * 0.10)]);
  };

  function torre(cx, cz) {
    for (let y = 0; y <= 11; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== 3) continue;
          const centro = (dx === 0 && Math.abs(dz) === 3) || (dz === 0 && Math.abs(dx) === 3);
          piedra(cx + dx, y, cz + dz, centro && (y === 5 || y === 6));
        }
      }
    }
    [7, 7, 5, 5, 3, 3, 1].forEach((s, i) => {
      const h = (s - 1) / 2;
      for (let dx = -h; dx <= h; dx++)
        for (let dz = -h; dz <= h; dz++) teja(cx + dx, 12 + i, cz + dz);
    });
    flags.push([cx, 23, cz]);
  }

  torre(21, 21); torre(-21, 21); torre(21, -21); torre(-21, -21);

  const KX = 0, KZ = -6;
  for (let y = 0; y <= 15; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== 5) continue;
        const ventana =((dx === 0 || Math.abs(dx) === 3) && dz === 5 && (y === 6 || y === 7 || y === 11))
          || ((dz === 0 || Math.abs(dz) === 3) && Math.abs(dx) === 5 && (y === 6 || y === 7 || y === 11));
        piedra(KX + dx, y, KZ + dz, (y <= 2 && dx === 0 && dz === 5) || ventana);
      }
    }
  }
  for (let dx = -6; dx <= 6; dx++)
    for (let dz = -6; dz <= 6; dz++)
      if (Math.max(Math.abs(dx), Math.abs(dz)) === 6) piedra(KX + dx, 16, KZ + dz, false);
  for (let dx = -6; dx <= 6; dx++)
    for (let dz = -6; dz <= 6; dz++)
      if (Math.max(Math.abs(dx), Math.abs(dz)) === 6 && (dx + dz + 400) % 2 === 0)
        piedra(KX + dx, 17, KZ + dz, false);
  for (let y = 16; y <= 21; y++)
    for (let dx = -2; dx <= 2; dx++)
      for (let dz = -2; dz <= 2; dz++)
        if (Math.max(Math.abs(dx), Math.abs(dz)) === 2)
          piedra(KX + dx, y, KZ + dz, dz === 2 && (dx === 0) && (y === 19));
  [5, 3, 1].forEach((s, i) => {
    const h = (s - 1) / 2;
    for (let dx = -h; dx <= h; dx++)
      for (let dz = -h; dz <= h; dz++) teja(KX + dx, 22 + i, KZ + dz);
  });
  flags.push([KX, 29, KZ]);

  const mk = (arr) => {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshLambertMaterial({ color: 0xffffff }), arr.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const m = new THREE.Matrix4();
    arr.forEach(([x, y, z, c], i) => {
      m.setPosition(x, y + 0.5, z);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);
  };
  mk(stone);
  mk(roof);

  const palo = new THREE.BoxGeometry(0.25, 4, 0.25);
  const paño = new THREE.BoxGeometry(2.2, 1.2, 0.12);
  const matP = new THREE.MeshLambertMaterial({ color: 0x4a3b28 });
  const matF = new THREE.MeshLambertMaterial({ color: 0xa8322a });
  flags.forEach(([x, y, z]) => {
    const a = new THREE.Mesh(palo, matP);
    a.position.set(x, y - 2, z);
    a.castShadow = true;
    const b = new THREE.Mesh(paño, matF);
    b.position.set(x + 1.2, y - 0.8, z);
    b.castShadow = true;
    scene.add(a, b);
  });
}