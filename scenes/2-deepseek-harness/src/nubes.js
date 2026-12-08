import * as THREE from 'three';

// Nubes voxel: cúmulos de cajas blancas que derivan lentamente en el cielo.

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function construirNubes() {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({
    color: 0xffffff, emissive: 0xaebdcb, emissiveIntensity: 0.55,
  });
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const ale = rng(777);
  const nubes = [];

  for (let i = 0; i < 14; i++) {
    const items = [];
    const n = 6 + Math.floor(ale() * 10);
    const cx = (ale() - 0.5) * 700;
    const cz = (ale() - 0.5) * 700;
    const cy = 85 + ale() * 45;
    for (let j = 0; j < n; j++) {
      items.push({
        x: cx + (ale() - 0.5) * 46,
        y: cy + (ale() - 0.5) * 8,
        z: cz + (ale() - 0.5) * 26,
        sx: 14 + ale() * 22, sy: 5 + ale() * 5, sz: 10 + ale() * 14,
      });
    }
    const mesh = new THREE.InstancedMesh(geo, mat, items.length);
    const m = new THREE.Matrix4(), p = new THREE.Vector3(),
          q = new THREE.Quaternion(), s = new THREE.Vector3();
    items.forEach((it, k) => {
      p.set(it.x, it.y, it.z); s.set(it.sx, it.sy, it.sz);
      m.compose(p, q, s);
      mesh.setMatrixAt(k, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    nubes.push({ mesh, v: 1.5 + ale() * 2 });
  }

  return {
    group,
    actualizar(dt) {
      for (const n of nubes) {
        n.mesh.position.x += n.v * dt;
        if (n.mesh.position.x > 420) n.mesh.position.x = -420;
      }
    },
  };
}