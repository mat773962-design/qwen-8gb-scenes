// principal.js — punto de entrada: escena, cámara, luces, bucle de animación
// y params de URL. Va ensamblando los módulos de la escena.

import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import { crearMar } from './mar.js';
import { crearCielo } from './cielo.js';
import { crearCiclo } from './ciclo.js';
import { crearCasco } from './casco.js';
import { crearCubierta } from './cubierta.js';
import { crearMastiles } from './mastiles.js';
import { crearVelas, telas, LUZ_TELA } from './velas.js';
import { crearDetalles } from './detalles.js';
import { crearFaroles } from './faroles.js';
import { crearTripulantes } from './tripulantes.js';
import { crearDelfines } from './delfines.js';
import { crearFauna } from './fauna.js';
import { crearEstrellaFugaz } from './estrella.js';
import { crearIsla } from './isla.js';
import { crearNubes } from './nubes.js';
import { crearControles } from './controles.js';
import { alturaAgua } from './olas.js';

const canvas = document.getElementById('escena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xbfe3ff, 180, 1000);

const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 9000);
camera.position.set(38, 16, 44);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 6, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.maxPolarAngle = 1.48;
controls.minDistance = 5;
controls.maxDistance = 300;

// --- luces ---
const solLuz = new THREE.DirectionalLight(0xfff2dd, 1.5);
solLuz.castShadow = true;
solLuz.shadow.mapSize.set(1024, 1024);
const sc = solLuz.shadow.camera;
sc.left = -32; sc.right = 32; sc.top = 34; sc.bottom = -30; sc.near = 40; sc.far = 300;
solLuz.shadow.bias = -0.0006;
scene.add(solLuz, solLuz.target);
const lunaLuz = new THREE.DirectionalLight(0xbcc8ee, 0);
scene.add(lunaLuz, lunaLuz.target);
const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x0e3a5c, 0.6);
scene.add(hemi);

// --- módulos ---
const mar = crearMar();
scene.add(mar.mesh);
const cielo = crearCielo();
scene.add(cielo.mesh);
const ciclo = crearCiclo(scene, { mar, cielo, solLuz, lunaLuz, hemi });

// --- el galeón y su movimiento sobre las olas (B8) ---
const barco = new THREE.Group();
barco.add(crearCasco());
barco.add(crearCubierta());
barco.add(crearMastiles());
const velas = crearVelas();
barco.add(velas);
barco.add(crearDetalles());
const faroles = crearFaroles();
barco.add(faroles.grupo);
const tripulantes = crearTripulantes();
barco.add(tripulantes.grupo);
scene.add(barco);

// --- vida y entorno ---
const delfines = crearDelfines();
scene.add(delfines.grupo);
const fauna = crearFauna();
scene.add(fauna.grupo);
const estrella = crearEstrellaFugaz();
scene.add(estrella.grupo);
const isla = crearIsla();
scene.add(isla.grupo);
const nubes = crearNubes();
scene.add(nubes.mesh);

function moverBarco(dt) {
  const t = ciclo.estado.t;
  const yC = alturaAgua(0, 0, t);
  const yP = alturaAgua(13, 0, t), yS = alturaAgua(-15, 0, t);
  const yB = alturaAgua(0, 4.2, t), yE = alturaAgua(0, -4.2, t);
  const k = 1 - Math.exp(-dt * 5);
  barco.position.y += ((yC * 2 + yP + yS + yB + yE) / 6 - barco.position.y) * k;
  const pitchT = Math.atan2(yP - yS, 28);
  const rollT = -Math.atan2(yB - yE, 8.4);
  barco.rotation.z += (pitchT - barco.rotation.z) * k;
  barco.rotation.x += (rollT - barco.rotation.x) * k;
}

// --- params de URL (?vista, ?hora, ?t) ---
const params = new URLSearchParams(location.search);
if (params.has('hora')) {
  const h = parseFloat(params.get('hora'));
  if (!isNaN(h)) { ciclo.estado.hora = ((h % 24) + 24) % 24; ciclo.estado.horaFija = ciclo.estado.hora; }
}
if (params.has('t')) {
  const t = parseFloat(params.get('t'));
  if (!isNaN(t)) ciclo.estado.tFijo = t;
}

// --- vistas ---
const VISTAS = {
  1: { pos: [38, 16, 44], obj: [0, 6, 0] },
  2: { pos: [15, 8.5, 15], obj: [-2, 6.5, 0] },
  3: { pos: [4, 72, 16], obj: [0, 2, 0] },
  4: { pos: [12, 2.2, 27], obj: [-8, 2.5, 4] },
};
function aplicarVista(n) {
  const v = VISTAS[n] || VISTAS[1];
  camera.position.set(...v.pos);
  controls.target.set(...v.obj);
  controls.update();
}
const vistaInicial = parseInt(params.get('vista'), 10) || 1;
aplicarVista(vistaInicial);
const controles = crearControles({
  ciclo,
  aplicarVista: (k) => { aplicarVista(k); controles.marcarVista(k); },
  vistaInicial,
});

// --- adaptables ---
function redimensionar() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', redimensionar);
window.addEventListener('orientationchange', () => setTimeout(redimensionar, 120));
redimensionar();

// --- bucle ---
const reloj = new THREE.Clock();
function animar() {
  requestAnimationFrame(animar);
  const dt = Math.min(reloj.getDelta(), 0.05);
  ciclo.avanzar(dt);
  moverBarco(dt);
  tripulantes.actualizar(ciclo.estado.t);

  // luz y ambiente de las telas y faroles
  const est = ciclo.estado;
  LUZ_TELA.uSunDir.value.copy(est.luzDir);
  LUZ_TELA.uSunCol.value.copy(est.luzCol);
  LUZ_TELA.uSunI.value = est.luzI;
  LUZ_TELA.uAmb.value.copy(hemi.color).multiplyScalar(hemi.intensity * 0.55 + 0.08);
  LUZ_TELA.uTime.value = est.t;
  LUZ_TELA.uFogColor.value.copy(scene.fog.color);
  faroles.cristal.emissiveIntensity = est.lamp * 2.4;
  for (const l of faroles.luces) l.intensity = est.lamp * 30;

  delfines.actualizar(est.t);
  delfines.particulas.mat.uniforms.uLuz.value = 1 - est.noche * 0.6;
  fauna.actualizar(est.t, est.noche);
  estrella.actualizar(est.t, est.noche);
  isla.actualizar(est.t, est.noche);
  nubes.actualizar(dt, est.t);
  nubes.mat.emissive.copy(hemi.color).multiplyScalar(0.35 + 0.50 * (1 - est.noche));
  controles.actualizarUI();

  cielo.mesh.position.copy(camera.position);
  controls.update();
  if (camera.position.y < 1.7) camera.position.y = 1.7;
  try {
    renderer.render(scene, camera);
  } catch (e) {
    scene.traverse((o) => {
      if (o.geometry)
        for (const k of Object.keys(o.geometry.attributes)) {
          const a = o.geometry.attributes[k];
          if (!a || a.array === undefined) console.error('ATRIBUTO_ROTO', o.name || o.type, k);
        }
    });
    throw e;
  }
}
animar();