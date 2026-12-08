import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import { fusionarGeometrias } from './merge.js';
import { crearLuces, fondoCielo } from './luces.js';
import { construirTerreno } from './terreno.js';
import { construirMurallas } from './murallas.js';
import { construirTorres } from './torres.js';
import { construirTorreon } from './torreon.js';
import { construirCasa, construirAldea } from './casas.js';
import { construirVegetacion } from './vegetacion.js';
import { construirNubes } from './nubes.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xc9dcef, 160, 520);
scene.add(fondoCielo());

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 1200);
const vista = new URLSearchParams(location.search).get('vista') || '1';
const objetivo = new THREE.Vector3(0, 8, 0);
if (vista === '2') { camera.position.set(-13, 10, 66); objetivo.set(2, 8, 26); }
else if (vista === '3') { camera.position.set(0.1, 120, 26); }
else { camera.position.set(62, 40, 84); }

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(objetivo);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 8; controls.maxDistance = 300;
controls.update();

const luces = crearLuces(scene);

// ---- context shared by all builders: collects boxes per material ----
const materiales = {};
const cajaGeoms = new THREE.BoxGeometry(1, 1, 1);
function mat(nombre, color, extra = {}) {
  if (!materiales[nombre]) {
    materiales[nombre] = new THREE.MeshLambertMaterial({ color, ...extra });
  }
  return materiales[nombre];
}
const ctx = {
  scene, mat, caja: cajaGeoms,
  acum: new Map(),          // nombre material -> lista de matrices
  animables: [],            // funciones update(t)
  luzSol: luces.sol,
};
function voxel(m, x, y, z, sx, sy, sz, color) {
  const g = cajaGeoms.clone();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
  if (!ctx.acum.has(m)) ctx.acum.set(m, []);
  ctx.acum.get(m).push({ m4, color });
}
ctx.voxel = voxel;

// ---- modules ----
const ter = construirTerreno(ctx);
const mur = construirMurallas(ctx);
const tor = construirTorres(ctx);
const tor2 = construirTorreon(ctx);
const aldea = construirAldea(ctx);
const veg = construirVegetacion(ctx);
const nub = construirNubes(ctx);

// ---- bake: merge all accumulated boxes into one mesh per material ----
for (const [nombre, items] of ctx.acum) {
  if (!items.length) continue;
  const geos = items.map(({ m4, color }) => {
    const g = cajaGeoms.clone().applyMatrix4(m4);
    const c = new THREE.Color(color === undefined ? 0xffffff : color);
    const n = g.attributes.position.count;
    const cols = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { cols[i*3] = c.r; cols[i*3+1] = c.g; cols[i*3+2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    return g;
  });
  const merged = fusionarGeometrias(geos);
  const extra = nombre === 'fuego' ? { emissive: 0xff7b1e, emissiveIntensity: 1 } : {};
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...extra });
  const mesh = new THREE.Mesh(merged, m);
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
}

// antorchas: pequeñas luces puntuales cálidas (pocas, por rendimiento)
const lucesAntorchas = [
  [0, 9, 29], [-7, 9, 29], [7, 9, 29],          // portal
  [0, 10, 7],                                    // puerta del keep
];
for (const [x, y, z] of lucesAntorchas) {
  const p = new THREE.PointLight(0xff8a2e, 12, 16, 2);
  p.position.set(x, y, z);
  scene.add(p);
  ctx.animables.push((t) => {
    p.intensity = 10 + Math.sin(t * 9 + x) * 2.4 + Math.sin(t * 23 + z) * 1.2;
  });
}

// animated objects added directly (clouds drift, water, flags)
for (const fn of ctx.animables) fn(0);

const reloj = new THREE.Clock();
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
(function loop() {
  requestAnimationFrame(loop);
  const t = reloj.getElapsedTime();
  for (const fn of ctx.animables) fn(t);
  controls.update();
  renderer.render(scene, camera);
})();