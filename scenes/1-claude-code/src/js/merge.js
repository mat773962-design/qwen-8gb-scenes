// Fusiona geometrías de BoxGeometry (pos + normal + color) en una sola.
import * as THREE from 'three';

export function fusionarGeometrias(lista) {
  let totalPos = 0, totalIdx = 0;
  for (const g of lista) {
    totalPos += g.attributes.position.count;
    totalIdx += g.index ? g.index.count : 0;
  }
  const pos = new Float32Array(totalPos * 3);
  const nor = new Float32Array(totalPos * 3);
  const col = new Float32Array(totalPos * 3);
  const idx = totalIdx ? new Uint32Array(totalIdx) : null;
  let po = 0, io = 0, vBase = 0;
  for (const g of lista) {
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
    pos.set(p.array, po * 3);
    nor.set(n.array, po * 3);
    if (c) col.set(c.array, po * 3);
    else col.fill(1, po * 3, (po + p.count) * 3);
    if (g.index) {
      const gi = g.index.array;
      for (let i = 0; i < gi.length; i++) idx[io + i] = gi[i] + vBase;
      io += gi.length;
    }
    vBase += p.count;
    po += p.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (idx) out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}