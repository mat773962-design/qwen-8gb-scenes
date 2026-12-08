import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { crearLuces } from './luces.js';
import { crearTerreno } from './terreno.js';
import { crearMurallas } from './murallas.js';
import { crearTorres } from './torres.js';
import { crearTorreon } from './torreon.js';
import { crearCasas } from './casas.js';
import { crearVegetacion } from './vegetacion.js';
import { crearNubes } from './nubes.js';

const params = new URLSearchParams(location.search);
const vista = parseInt(params.get('vista') || '1', 10);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ec8e8);
scene.fog = new THREE.Fog(0x9ec8e8, 160, 420);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const castillo = new THREE.Group();
scene.add(castillo);

crearLuces(scene);
crearTerreno(scene);

crearMurallas(castillo);
crearTorres(castillo);
crearTorreon(castillo);
crearCasas(castillo);
crearVegetacion(scene);
const nubes = vista === 3 ? null : crearNubes(scene);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2.05;

const VISTAS = {
  1: { pos: [60, 36, 80], target: [0, 12, 0] },
  2: { pos: [20, 10, 74], target: [0, 9, 36] },
  3: { pos: [0, 150, 58], target: [0, 0, 4] }
};
const v = VISTAS[vista] || VISTAS[1];
camera.position.set(...v.pos);
controls.target.set(...v.target);
controls.update();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const reloj = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  if (nubes) nubes.rotation.y = reloj.getElapsedTime() * 0.004;
  controls.update();
  renderer.render(scene, camera);
}
animate();