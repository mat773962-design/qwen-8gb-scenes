// ciclo.js — el ciclo de día y noche: un día completo dura 120 s (C1).
// Calcula la posición del sol y de la luna, aplica la paleta de colores a
// luces, niebla, cielo y mar, y expone el factor de noche para el resto de la escena.

import * as THREE from 'three';
import { muestarPaleta, PAL } from './paleta.js';
import { smoothstep } from './util.js';

export const DIASegundos = 120;
export const HORA_INICIO = 9.5;
const COLOR_LUNA = new THREE.Color(0xbcc8ee);
const FOAM_DIA = new THREE.Color(0.90, 0.94, 0.97);
const FOAM_NOCHE = new THREE.Color(0.08, 0.10, 0.14);

export function crearCiclo(scene, { mar, cielo, solLuz, lunaLuz, hemi }) {
  const estado = {
    hora: HORA_INICIO, t: 0, pausado: false,
    horaFija: null, tFijo: null, noche: 0,
    lamp: 0, luzDir: new THREE.Vector3(0, 1, 0), luzCol: new THREE.Color(1, 1, 1), luzI: 1,
  };
  const sunDir = new THREE.Vector3();
  const moonDir = new THREE.Vector3();

  function direcciones(hora) {
    const a = (Math.PI * (hora - 6)) / 12; // 0 a las 6 h (este), π a las 18 h (oeste)
    sunDir.set(Math.cos(a), Math.sin(a) * 1.1, 0.35).normalize();
    moonDir.set(Math.cos(a + Math.PI), Math.sin(a + Math.PI) * 0.4, -0.3).normalize();
  }

  function aplicar() {
    const pal = muestarPaleta(estado.hora);
    direcciones(estado.hora);
    const solEl = sunDir.y;
    const noche = 1 - smoothstep(-0.14, 0.08, solEl);
    estado.noche = noche;

    // Luz clave del día (soleable, con sombras)
    const fuerzaSol = smoothstep(-0.05, 0.18, solEl);
    solLuz.intensity = 1.55 * pal.solI * fuerzaSol;
    solLuz.color.copy(pal.sol);
    solLuz.position.copy(sunDir).multiplyScalar(140);

    // Luz de la luna (sin sombras, tenue y azulada)
    const fuerzaLuna = smoothstep(0.06, -0.16, solEl);
    lunaLuz.intensity = 0.4 * fuerzaLuna;
    lunaLuz.position.copy(moonDir).multiplyScalar(140);

    hemi.intensity = pal.hemiI;
    hemi.color.copy(PAL.cieloRef);
    hemi.groundColor.copy(pal.deep);

    if (scene.fog) scene.fog.color.copy(pal.niebla);

    // Cielo
    const cu = cielo.uniforms;
    cu.uZen.value.copy(pal.zen);
    cu.uHor.value.copy(pal.hor);
    cu.uSunDir.value.copy(sunDir);
    cu.uSunColor.value.copy(pal.sol);
    cu.uMoonDir.value.copy(moonDir);
    cu.uNight.value = noche;
    cu.uTime.value = estado.t;

    // Mar: colores, reflejo del cielo y camino brillante de sol/luna (B6)
    const mu = mar.uniforms;
    mu.uDeep.value.copy(pal.deep);
    mu.uShallow.value.copy(pal.shallow);
    mu.uSkyRef.value.copy(PAL.cieloRef);
    mu.uLamp.value = pal.lamp;
    mu.uFogColor.value.copy(pal.niebla);
    mu.uFoam.value.copy(FOAM_DIA).lerp(FOAM_NOCHE, noche);
    const usesSol = fuerzaSol >= fuerzaLuna;
    mu.uSunDir.value.copy(usesSol ? sunDir : moonDir);
    mu.uSunColor.value.copy(usesSol ? pal.sol : COLOR_LUNA);
    mu.uSunI.value = usesSol ? 1.6 * fuerzaSol * pal.solI : 1.1 * fuerzaLuna;
    mu.uTime.value = estado.t;

    // datos reutilizables por velas y demás
    estado.lamp = pal.lamp;
    estado.luzDir.copy(usesSol ? sunDir : moonDir);
    estado.luzCol.copy(usesSol ? pal.sol : COLOR_LUNA);
    estado.luzI = usesSol ? 1.2 * fuerzaSol * pal.solI : 0.35 * fuerzaLuna;
  }

  function avanzar(dt) {
    if (estado.tFijo == null) estado.t += dt;
    if (estado.horaFija != null) {
      // ?hora fija la hora y detiene el ciclo (F4)
    } else if (!estado.pausado) {
      estado.hora = (estado.hora + (dt * 24) / DIASegundos) % 24;
    }
    if (estado.tFijo != null) estado.t = estado.tFijo;
    if (estado.horaFija == null && estado.tFijo != null) {
      estado.hora = (HORA_INICIO + (estado.t * 24) / DIASegundos) % 24;
    }
    aplicar();
  }

  aplicar();
  return { estado, avanzar, aplicar, direcciones, sunDir, moonDir };
}