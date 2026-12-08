import * as THREE from 'three';

// Ayudante voxel: acumula cajas coloreadas y las construye como un solo
// InstancedMesh (eficiente). Coordenadas y tamaños en unidades de mundo.
export class VoxelBuilder {
  constructor() { this.items = []; }

  add(x, y, z, color, s = 1) {
    this.items.push({ x, y, z, c: color, s });
    return this;
  }
  // Muro recto entre (x0,z0) y (x1,z1) a la altura y, con grosor 1 voxel
  line(x0, z0, x1, z1, y, color, s = 1) {
    const dx = Math.sign(x1 - x0) || 1, dz = Math.sign(z1 - z0) || 1;
    let x = x0, z = z0;
    // recorremos el eje mayor
    if (Math.abs(x1 - x0) >= Math.abs(z1 - z0)) {
      for (x = Math.min(x0, x1); x <= Math.max(x0, x1); x += dx) this.add(x, y, z0, color, s);
    } else {
      for (z = Math.min(z0, z1); z <= Math.max(z0, z1); z += dz) this.add(x0, y, z, color, s);
    }
    return this;
  }
  // Relleno rectangular plano en XZ a la altura y
  fill(x0, z0, x1, z1, y, color, s = 1) {
    for (let x = x0; x <= x1; x += s)
      for (let z = z0; z <= z1; z += s) this.add(x, y, z, color, s);
    return this;
  }
  // Anillo (muro hueco) rectangular
  ring(x0, z0, x1, z1, y, color, s = 1) {
    for (let x = x0; x <= x1; x += s) { this.add(x, y, z0, color, s); this.add(x, y, z1, color, s); }
    for (let z = z0 + s; z <= z1 - s; z += s) { this.add(x0, y, z, color, s); this.add(x1, y, z, color, s); }
    return this;
  }
  // caja maciza de voxel (x0..x1, z0..z1, y0..y1 inclusivos por capas)
  box(x0, y0, z0, x1, y1, z1, color, s = 1) {
    for (let y = y0; y <= y1; y += s) this.fill(x0, z0, x1, z1, y, color, s);
    return this;
  }
  // caja hueca (paredes) sin techo
  walls(x0, z0, x1, z1, y0, y1, color, s = 1) {
    for (let y = y0; y <= y1; y += s) this.ring(x0, z0, x1, z1, y, color, s);
    return this;
  }

  build() {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshLambertMaterial();
    const mesh = new THREE.InstancedMesh(geo, mat, this.items.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    const p = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
    this.items.forEach((it, i) => {
      p.set(it.x, it.y, it.z);
      sc.set(it.s, it.s, it.s);
      m.compose(p, q, sc);
      mesh.setMatrixAt(i, m);
      col.setHex(it.c);
      // pequeña variación de luminancia para textura de piedra
      const j = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      col.offsetHSL(0, 0, (j - 0.5) * 0.06);
      mesh.setColorAt(i, col);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  }
}

// Variación de color determinista para detalles
export function tint(hex, i, amt = 0.05) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, (Math.sin(i * 78.233) * 12345.678 % 1 - 0.5) * amt);
  return c;
}