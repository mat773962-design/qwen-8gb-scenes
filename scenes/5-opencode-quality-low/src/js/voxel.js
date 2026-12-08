import * as THREE from 'three';

const geometria = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshLambertMaterial({ color: 0xffffff });

export function semilla(s) {
  let a = s >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Voxels {
  constructor() { this.items = []; }

  add(x, y, z, color) { this.items.push([x, y, z, color]); return this; }

  caja(x0, y0, z0, x1, y1, z1, color) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) this.add(x, y, z, color);
    return this;
  }

  muros(x0, z0, x1, z1, y0, y1, color) {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        for (let z = z0; z <= z1; z++)
          if (x === x0 || x === x1 || z === z0 || z === z1) this.add(x, y, z, color);
    return this;
  }

  disco(cx, cz, radio, y0, y1, color, hueca = false) {
    for (let y = y0; y <= y1; y++)
      for (let x = -radio; x <= radio; x++)
        for (let z = -radio; z <= radio; z++) {
          const d = Math.hypot(x, z);
          if (d > radio + 0.35) continue;
          if (hueca && d < radio - 1.2) continue;
          this.add(cx + x, y, cz + z, color);
        }
    return this;
  }

  malla(sombra = true) {
    const m = new THREE.InstancedMesh(geometria, material, this.items.length);
    const p = new THREE.Matrix4();
    const c = new THREE.Color();
    this.items.forEach(([x, y, z, color], i) => {
      p.setPosition(x, y, z);
      m.setMatrixAt(i, p);
      m.setColorAt(i, c.set(color));
    });
    m.castShadow = sombra;
    m.receiveShadow = true;
    return m;
  }
}