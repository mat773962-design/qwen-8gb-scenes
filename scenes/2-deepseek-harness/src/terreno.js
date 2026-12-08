import * as THREE from 'three';

// Terreno voxel: rejilla de cajas con alturas cuantizadas (ruido de valor) y
// meseta plana en el centro para el castillo. Caminho de tierra hacia la puerta.

const CELL = 4, HALF = 56;               // 112x112 celdas de 4m
const N = HALF * 2;

function hash(x, z) {
  let n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
function smooth(t) { return t * t * (3 - 2 * t); }
function noise2(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const xf = x - xi, zf = z - zi;
  const a = hash(xi, zi), b = hash(xi + 1, zi);
  const c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  const u = smooth(xf), v = smooth(zf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z) {
  return noise2(x * 0.045, z * 0.045) * 0.65 +
         noise2(x * 0.12, z * 0.12) * 0.35;
}

// Altura de terreno (en unidades de voxel) en coordenadas de mundo
export function alturaTerreno(wx, wz) {
  const r = Math.hypot(wx, wz);
  let h = Math.round(fbm(wx, wz) * 6);            // 0..6
  if (r < 66) h = 4;                              // meseta del castillo
  else if (r < 76) h = Math.min(h + 2, 5);        // transición suave
  // terrace de la aldea sur (plano a la misma cota que la meseta)
  const dv = Math.max(Math.abs(wx) - 36, 0, 44 - wz, wz - 112);
  if (dv <= 0) h = 4;
  else if (dv < 10) h = Math.min(h, 4);
  return Math.max(0, h);
}

export function construirTerreno() {
  const geo = new THREE.BoxGeometry(CELL, 1, CELL);
  const mat = new THREE.MeshLambertMaterial();
  const mesh = new THREE.InstancedMesh(geo, mat, N * N);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.frustumCulled = false;

  const m = new THREE.Matrix4();
  const color = new THREE.Color();
  const CESPED = [0x5f8f3e, 0x6a9c46, 0x557f37, 0x74a54e];
  const TIERRA = 0x8a6a44;

  let i = 0;
  for (let gz = 0; gz < N; gz++) {
    for (let gx = 0; gx < N; gx++) {
      const wx = (gx - HALF + 0.5) * CELL;
      const wz = (gz - HALF + 0.5) * CELL;
      const h = alturaTerreno(wx, wz);
      m.makeScale(1, Math.max(1, h + 1), 1);
      m.setPosition(wx, (Math.max(1, h + 1)) * 0.5 - 1, wz);
      mesh.setMatrixAt(i, m);

      // camino de tierra: franja al sur desde la puerta hasta el borde
      const enCamino = Math.abs(wx) < 4.5 && wz > 30 && wz < HALF * CELL - 4;
      if (enCamino) {
        color.setHex(TIERRA).offsetHSL(0, 0, (hash(gx, gz) - 0.5) * 0.05);
      } else {
        const hn = Math.min(
          alturaTerreno(wx + CELL, wz), alturaTerreno(wx - CELL, wz),
          alturaTerreno(wx, wz + CELL), alturaTerreno(wx, wz - CELL));
        if (h - hn >= 2) {
          color.setHex(0x77664a).offsetHSL(0, 0, (hash(gx, gz) - 0.5) * 0.06); // tierra en acantilados
        } else {
          const idx = Math.floor(hash(gx * 3, gz * 5) * CESPED.length);
          color.setHex(CESPED[idx]);
          if (h >= 5) color.lerp(new THREE.Color(0x8b8577), (h - 4) / 4); // roca en cumbres
        }
      }
      mesh.setColorAt(i, color);
      i++;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.instanceColor.needsUpdate = true;
  return mesh;
}

// Montículo voxel decorativo (para colinas cercanas)
export function colinaVoxel(cx, cz, radio, altura) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: 0x5f8f3e });
  const geo = new THREE.BoxGeometry(CELL, 1, CELL);
  const r0 = Math.ceil(radio / CELL);
  const lista = [];
  for (let gz = -r0; gz <= r0; gz++)
    for (let gx = -r0; gx <= r0; gx++) {
      const d = Math.hypot(gx, gz) * CELL;
      if (d > radio) continue;
      const h = Math.max(1, Math.round(altura * (1 - d / radio)) + 1);
      lista.push([gx * CELL + cx, h, gz * CELL + cz]);
    }
  const mesh = new THREE.InstancedMesh(geo, mat, lista.length);
  mesh.receiveShadow = true;
  const m = new THREE.Matrix4();
  lista.forEach(([x, h, z], i) => {
    m.makeScale(1, h, 1);
    m.setPosition(x, h * 0.5 - 1, z);
    mesh.setMatrixAt(i, m);
  });
  g.add(mesh);
  return g;
}