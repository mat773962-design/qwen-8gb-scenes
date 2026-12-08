import * as THREE from 'three';
import { OrbitControls } from './lib/OrbitControls.js';
import { crearTerreno } from './terreno.js';
import { crearMurallas } from './murallas.js';
import { crearTorres } from './torres.js';
import { crearTorreon } from './torreon.js';
import { crearCasas } from './casas.js';
import { crearVegetacion } from './vegetacion.js';
import { crearNubes } from './nubes.js';
import { crearLuces } from './luces.js';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 600);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;

crearLuces(scene);
crearTerreno(scene);
crearMurallas(scene);
crearTorres(scene);
crearTorreon(scene);
crearCasas(scene);
crearVegetacion(scene);
const actualizarNubes = crearNubes(scene);

const vista = new URLSearchParams(location.search).get('vista');
if (vista === '2') { camera.position.set(0, 7, 52); controls.target.set(0, 6, 20); }
else if (vista === '3') { camera.position.set(0, 86, 0.5); controls.target.set(0, 0, 0); }
else { camera.position.set(58, 34, 70); controls.target.set(0, 6, 0); }
controls.update();

let w = 0, h = 0;
const reloj = new THREE.Clock();
renderer.setAnimationLoop(() => {
  if (innerWidth !== w || innerHeight !== h) {
    w = innerWidth;
    h = innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  const dt = reloj.getDelta();
  controls.update();
  actualizarNubes(dt);
  renderer.render(scene, camera);
});