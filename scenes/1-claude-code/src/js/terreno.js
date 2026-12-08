// Terreno voxel: colinas, pradera, foso con agua, camino y explanada del castillo.
import * as THREE from 'three';
import { fusionarGeometrias } from './merge.js';

export function alturaTerreno(x, z) {
  // meseta plana para el castillo
  const d = Math.max(Math.abs(x), Math.abs(z));
  const inside = d < 34 ? 1 : 0;
  const colinas =
    Math.sin(x * 0.045) * Math.cos(z * 0.05) * 2.2 +
    Math.sin(x * 0.11 + 2.1) * Math.sin(z * 0.09 + 1.3) * 1.1 +
    Math.sin((x + z) * 0.021) * 1.6;
  let h = 1.2 + colinas;
  // suave hacia el borde del mapa
  const borde = Math.max(Math.abs(x), Math.abs(z));
  if (borde > 78) h -= (borde - 78) * 0.35;
  return inside ? 2 : Math.max(0.4, h);
}

function hash(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export function construirTerreno(ctx) {
  const { voxel, animables } = ctx;
  const N = 46;            // semilado del mapa (en voxels de 2)
  const V = 4;             // tamaño de voxel horizontal
  const hierba = [0x5f9c3e, 0x67a544, 0x5a9440, 0x6fae4b];
  const tierra = 0x8a6b45;

  for (let ix = -N; ix <= N; ix++) {
    for (let iz = -N; iz <= N; iz++) {
      const x = ix * V, z = iz * V;
      const d = Math.max(Math.abs(x), Math.abs(z));
      const h = alturaTerreno(x, z);

      // foso: anillo alrededor del castillo
      const enFoso = d > 27 && d < 33;
      if (enFoso) {
        voxel('tierraFosa', x, -1.5, z, V, 3, V, 0x77613f);
        continue; // el agua se dibuja aparte
      }

      // camino desde la puerta (sur) hacia el borde
      const enCamino = Math.abs(x) < 5 && z > 30 && z < 190;
      let color;
      const r = hash(ix, iz);
      if (enCamino) color = r < 0.5 ? tierra : 0x93744e;
      else if (d < 27) color = r < 0.12 ? 0x8f8f7a : 0x7fae57; // patio hierba corta
      else color = hierba[Math.floor(r * hierba.length)];

      // alto del bloque: hasta h, tapa visible
      const alto = h + 2;
      voxel('suelo', x, (h - 2) / 2 - 1, z, V, alto, V, color);
    }
  }

  // agua del foso (material transparente propio, se funde aparte)
  const aguaGeos = [];
  const caja = ctx.caja;
  for (let ix = -N; ix <= N; ix++) {
    for (let iz = -N; iz <= N; iz++) {
      const x = ix * V, z = iz * V;
      const d = Math.max(Math.abs(x), Math.abs(z));
      if (d > 27 && d < 33) {
        const g = caja.clone();
        g.applyMatrix4(new THREE.Matrix4().compose(
          new THREE.Vector3(x, 0.35, z), new THREE.Quaternion(),
          new THREE.Vector3(V, 0.7, V)));
        const n = g.attributes.position.count;
        const cols = new Float32Array(n * 3);
        const c = new THREE.Color(0x2f7fae);
        for (let i = 0; i < n; i++) { cols[i*3]=c.r; cols[i*3+1]=c.g; cols[i*3+2]=c.b; }
        g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
        aguaGeos.push(g);
      }
    }
  }
  const meshAgua = new THREE.Mesh(
    fusionarGeometrias(aguaGeos),
    new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.8 })
  );
  meshAgua.receiveShadow = true;
  meshAgua.frustumCulled = false;
  ctx.scene.add(meshAgua);
  // puente sobre el foso (del camino a la puerta)
  for (let zz = 24; zz <= 36; zz += 2) {
    voxel('puente', 0, 1.6, zz, 8, 1.2, 2, 0x8a6b45);
    if (zz % 4 === 0) {
      voxel('puente', -4.4, 2.6, zz, 0.8, 2.4, 0.8, 0x6e5233);
      voxel('puente', 4.4, 2.6, zz, 0.8, 2.4, 0.8, 0x6e5233);
    }
  }

  // rocas dispersas
  for (let i = 0; i < 40; i++) {
    const a = hash(i, 7) * Math.PI * 2;
    const r = 60 + hash(i, 13) * 110;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < 5 && z > 0) continue; // no estorbar el camino
    const h = alturaTerreno(x, z);
    const s = 1 + hash(i, 29) * 2.4;
    voxel('roca', x, h + s / 2 - 0.4, z, s * 1.4, s, s * 1.2, 0x8d8d85);
  }

}