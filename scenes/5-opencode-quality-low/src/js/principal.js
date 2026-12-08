import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import { agregarLuces } from './luces.js';
import { construirTerreno } from './terreno.js';
import { construirMurallas } from './murallas.js';
import { construirTorres } from './torres.js';
import { construirTorreon } from './torreon.js';
import { construirCasas } from './casas.js';
import { construirVegetacion } from './vegetacion.js';
import { construirNubes, moverNubes } from './nubes.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const escena = new THREE.Scene();
escena.background = new THREE.Color(0x8ec4ea);
escena.fog = new THREE.Fog(0x8ec4ea, 140, 340);

const camara = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 1000);
const control = new OrbitControls(camara, renderer.domElement);
control.maxPolarAngle = Math.PI * 0.495;
control.maxDistance = 260;
control.minDistance = 6;

const vistas = {
  '1': { pos: [50, 32, 62], objetivo: [0, 9, 0] },
  '2': { pos: [0, 11, 58], objetivo: [0, 11, 18] },
  '3': { pos: [0, 92, 16], objetivo: [0, 0, 0] }
};
const v = vistas[new URLSearchParams(location.search).get('vista')] || vistas['1'];
camara.position.set(...v.pos);
control.target.set(...v.objetivo);
control.update();

escena.add(construirTerreno());
escena.add(construirMurallas());
escena.add(construirTorres());
escena.add(construirTorreon());
escena.add(construirCasas());
escena.add(construirVegetacion());
const nubes = construirNubes();
escena.add(nubes);
agregarLuces(escena);

addEventListener('resize', () => {
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const reloj = new THREE.Clock();
renderer.setAnimationLoop(() => {
  moverNubes(nubes, Math.min(reloj.getDelta(), 0.1));
  control.update();
  renderer.render(escena, camara);
});