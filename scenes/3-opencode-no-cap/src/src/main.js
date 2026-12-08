import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import * as V from './voxel.js';
import * as terreno from './terreno.js';
import * as murallas from './murallas.js';
import * as torres from './torres.js';
import * as torreon from './torreon.js';
import * as casas from './casas.js';
import * as vegetacion from './vegetacion.js';
import * as nubes from './nubes.js';
import * as luces from './luces.js';

const params = new URLSearchParams(location.search);
const vista = Math.min(3, Math.max(1, parseInt(params.get('vista') || '1', 10) || 1));
document.getElementById('v').textContent = vista;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fc9e8);
scene.fog = new THREE.Fog(0x8fc9e8, 150, 340);

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.5, 600);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.maxDistance = 260;

const VIEWS = {
  1: { pos: [62, 36, 74], tgt: [0, 6, 0] },
  2: { pos: [0, 7, 54], tgt: [0, 9, 18] },
  3: { pos: [0, 140, 26], tgt: [0, 0, 2] },
};
const view = VIEWS[vista];
camera.position.set(...view.pos);
controls.target.set(...view.tgt);
controls.update();

luces.build(scene);
terreno.build(scene);
murallas.build(scene);
torres.build(scene);
torreon.build(scene);
casas.build(scene);
vegetacion.build(scene);
nubes.build(scene);
V.build(scene);

function resizeIfNeeded() {
  const el = renderer.domElement;
  if (el.clientWidth !== innerWidth || el.clientHeight !== innerHeight) {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }
}
addEventListener('resize', resizeIfNeeded);

renderer.setAnimationLoop(() => {
  resizeIfNeeded();
  controls.update();
  renderer.render(scene, camera);
});