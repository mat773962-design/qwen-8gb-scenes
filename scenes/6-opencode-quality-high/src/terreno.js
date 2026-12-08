import * as THREE from 'three';

const T = 2;
const N = 74;
const MITAD = (N * T) / 2;

function hash(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function suave(x, z, celda) {
  const gx = Math.floor(x / celda), gz = Math.floor(z / celda);
  const fx = (x / celda) - gx, fz = (z / celda) - gz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash(gx, gz), b = hash(gx + 1, gz);
  const c = hash(gx, gz + 1), d = hash(gx + 1, gz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function alturaEn(cx, cz) {
  const d = Math.hypot(cx, cz);
  const dp = Math.hypot(cx + 34, cz - 28);
  if (dp < 11) return 0;
  if (d < 46) return 0;
  const n = suave(cx, cz, 14);
  if (d > 64) return 2 + Math.floor(n * 4) * 2;
  return Math.floor(n * 2.4) * 2;
}

function colorEn(cx, cz, t) {
  const r = hash(cx * 3 + 1, cz * 3 + 7);
  const n = suave(cx, cz, 14);
  const d = Math.hypot(cx, cz);
  const dp = Math.hypot(cx + 34, cz - 28);
  const c = new THREE.Color();
  if (dp < 8) return c.setHSL(0.57, 0.6, 0.40 + n * 0.10);
  if (dp < 11) return c.setHSL(0.12, 0.45, 0.5 + r * 0.06);
  if (Math.abs(cx) <= 4 && cz > 20) return c.setHSL(0.09, 0.4, 0.34 + r * 0.06);
  if (d < 21) return c.setHSL(0.08, 0.05, 0.33 + r * 0.07);
  if (t >= 6) return c.setHSL(0.6, 0.03, 0.58 + r * 0.10);
  if (t >= 2) return c.setHSL(0.25 + n * 0.03, 0.35, 0.28 + r * 0.05);
  return c.setHSL(0.27 + n * 0.04, 0.52, 0.27 + n * 0.06 + r * 0.03);
}

export function crearTerreno(scene) {
  const geo = new THREE.BoxGeometry(T, 1, T);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(geo, mat, N * N);
  mesh.receiveShadow = true;
  const m = new THREE.Matrix4();
  let i = 0;
  for (let ix = 0; ix < N; ix++) {
    for (let iz = 0; iz < N; iz++) {
      const cx = -MITAD + T / 2 + ix * T;
      const cz = -MITAD + T / 2 + iz * T;
      const t = alturaEn(cx, cz);
      const alto = 8 + Math.max(t, 0) + 2;
      m.makeScale(1, alto, 1);
      m.setPosition(cx, t - alto / 2, cz);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, colorEn(cx, cz, t));
      i++;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  scene.add(mesh);

  const falda = new THREE.Mesh(
    new THREE.BoxGeometry(900, 2, 900),
    new THREE.MeshLambertMaterial({ color: 0x4f7d36 })
  );
  falda.position.y = -3;
  falda.receiveShadow = true;
  scene.add(falda);
  return mesh;
}