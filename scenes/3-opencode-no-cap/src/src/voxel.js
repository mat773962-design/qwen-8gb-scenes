import * as THREE from 'three';

const boxes = [];

// y = base inferior de la caja
export function add(x, y, z, w, h, d, color) {
  boxes.push({ x, z, w, h, d, color, yc: y + h / 2 });
}

export function rnd(seed) {
  let t = (seed | 0) + 0x6D2B79F5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function rng(seed) {
  let t = (seed | 0) + 0x6D2B79F5;
  return function () {
    t += 0x6D2B79F5;
    let r = t;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function jitter(color, seed, amt = 0.06) {
  const c = new THREE.Color(color);
  const r = rnd(seed) * 2 - 1;
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(
    hsl.h,
    THREE.MathUtils.clamp(hsl.s + r * 0.04, 0, 1),
    THREE.MathUtils.clamp(hsl.l + r * amt, 0.04, 0.96)
  );
  return c;
}

export function build(scene) {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshLambertMaterial();
  const mesh = new THREE.InstancedMesh(geo, material, boxes.length);
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const c = new THREE.Color();
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    p.set(b.x, b.yc, b.z);
    s.set(b.w, b.h, b.d);
    q.identity();
    m.compose(p, q, s);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.set(b.color));
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}