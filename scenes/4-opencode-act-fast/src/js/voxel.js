import * as THREE from 'three';

export const mats = {
  piedra: new THREE.MeshLambertMaterial({ color: 0xa8adb3 }),
  piedraOscura: new THREE.MeshLambertMaterial({ color: 0x7d838a }),
  piedraClara: new THREE.MeshLambertMaterial({ color: 0xc2c7cc }),
  techo: new THREE.MeshLambertMaterial({ color: 0x9c4030 }),
  madera: new THREE.MeshLambertMaterial({ color: 0x6b4a2f }),
  maderaClara: new THREE.MeshLambertMaterial({ color: 0x8f6a44 }),
  yeso: new THREE.MeshLambertMaterial({ color: 0xe8dcc0 }),
  oro: new THREE.MeshLambertMaterial({ color: 0xd9a62e }),
  agua: new THREE.MeshLambertMaterial({ color: 0x3f7fae }),
  tierra: new THREE.MeshLambertMaterial({ color: 0x8a6a42 }),
  hierba: new THREE.MeshLambertMaterial({ color: 0x5d8a40 }),
  hierbaOscura: new THREE.MeshLambertMaterial({ color: 0x48702f }),
  hojas: new THREE.MeshLambertMaterial({ color: 0x3f6d2a }),
  hojasClaras: new THREE.MeshLambertMaterial({ color: 0x57863a }),
  tronco: new THREE.MeshLambertMaterial({ color: 0x5a3d22 }),
  humo: new THREE.MeshLambertMaterial({ color: 0xd8d8d8 }),
  negro: new THREE.MeshLambertMaterial({ color: 0x1d1d1f }),
  rojo: new THREE.MeshLambertMaterial({ color: 0xa3282e }),
  bandera: new THREE.MeshLambertMaterial({ color: 0xb02a35, side: THREE.DoubleSide }),
  nube: new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xbcc8d4 })
};

const geoCache = new Map();
export function box(parent, w, h, d, mat, x, y, z, ry = 0) {
  const key = `${w}|${h}|${d}`;
  let g = geoCache.get(key);
  if (!g) { g = new THREE.BoxGeometry(w, h, d); geoCache.set(key, g); }
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function cono(parent, r, h, seg, mat, x, y, z, ry = 0) {
  const g = new THREE.ConeGeometry(r, h, seg);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.castShadow = true;
  parent.add(m);
  return m;
}

export function almena(parent, w, d, mat, y, x = 0, z = 0, paso = 3, largo = 1.6) {
  const nx = Math.floor(w / paso);
  for (let i = 0; i <= nx; i++) {
    const px = x - w / 2 + i * (w / nx);
    box(parent, largo, 1.4, largo, mat, px, y, z - d / 2);
    box(parent, largo, 1.4, largo, mat, px, y, z + d / 2);
  }
  const nz = Math.floor(d / paso);
  for (let i = 1; i < nz; i++) {
    const pz = z - d / 2 + i * (d / nz);
    box(parent, largo, 1.4, largo, mat, x - w / 2, y, pz);
    box(parent, largo, 1.4, largo, mat, x + w / 2, y, pz);
  }
}

export function rand(seedObj) {
  seedObj.s = (seedObj.s * 16807) % 2147483647;
  return (seedObj.s - 1) / 2147483646;
}