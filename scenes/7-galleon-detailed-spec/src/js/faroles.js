// faroles.js — faroles de popa y de cubierta, ventanas con marco en la popa.
// De noche el cristal se enciende con luz cálida y dos PointLight iluminan la cubierta.

import * as THREE from 'three';
import { fusionarGeometrias } from './util.js';
import { Y_CUBIERTA } from './casco.js';

const HIERRO = new THREE.Color(0x24242a);
const MADERA_O = new THREE.Color(0x3a2716);

export function crearFaroles() {
  const grupo = new THREE.Group();
  grupo.name = 'faroles';
  const piezas = [];

  // material emisivo compartido (cristal de faroles y ventanas de popa)
  const cristal = new THREE.MeshLambertMaterial({
    color: 0x3a2a18, emissive: new THREE.Color(0xffa050), emissiveIntensity: 0,
  });

  const farol = (x, y, z, conPoste) => {
    if (conPoste) {
      const p = new THREE.CylinderGeometry(0.06, 0.08, 1.5, 6);
      p.translate(x, y - 0.9, z);
      p.userData.color = MADERA_O;
      piezas.push(p);
    }
    for (const dx of [-0.11, 0.11])
      for (const dz of [-0.11, 0.11]) {
        const a = new THREE.BoxGeometry(0.035, 0.34, 0.035);
        a.translate(x + dx, y, z + dz);
        a.userData.color = HIERRO;
        piezas.push(a);
      }
    const techo = new THREE.ConeGeometry(0.2, 0.18, 4);
    techo.rotateY(Math.PI / 4);
    techo.translate(x, y + 0.25, z);
    techo.userData.color = HIERRO;
    piezas.push(techo);
    const base = new THREE.BoxGeometry(0.26, 0.05, 0.26);
    base.translate(x, y - 0.18, z);
    base.userData.color = HIERRO;
    piezas.push(base);
    const vidrio = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.26, 0.17), cristal);
    vidrio.position.set(x, y, z);
    grupo.add(vidrio);
  };

  // farol central de popa y farol de cubierta (con poste)
  farol(-18.1, 6.5, 0, false);
  farol(0.6, Y_CUBIERTA + 1.6, -1.6, true);
  farol(12.6, 4.9, 0, false);

  // --- ventanas de popa con marco (dos filas de tres) ---
  const forma = new THREE.Shape();
  forma.moveTo(-0.34, -0.45); forma.lineTo(0.34, -0.45); forma.lineTo(0.34, 0.45); forma.lineTo(-0.34, 0.45);
  const hueco = new THREE.Path();
  hueco.moveTo(-0.24, -0.35); hueco.lineTo(0.24, -0.35); hueco.lineTo(0.24, 0.35); hueco.lineTo(-0.24, 0.35);
  forma.holes.push(hueco);
  for (const y of [4.3, 3.1]) {
    for (const z of [-1.15, 0, 1.15]) {
      const marco = new THREE.ShapeGeometry(forma);
      marco.rotateY(-Math.PI / 2);
      marco.translate(-17.55 - 0.12 * (y - 3.1), y, z);
      marco.userData.color = MADERA_O;
      piezas.push(marco);
      const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.72), cristal);
      vidrio.rotation.y = -Math.PI / 2;
      vidrio.position.set(-17.5 - 0.12 * (y - 3.1), y, z);
      grupo.add(vidrio);
    }
  }

  const malla = new THREE.Mesh(fusionarGeometrias(piezas, true), new THREE.MeshLambertMaterial({ vertexColors: true }));
  malla.castShadow = true;
  grupo.add(malla);

  // luces cálidas de cubierta
  const luzPopa = new THREE.PointLight(0xffa050, 0, 26, 2);
  luzPopa.position.set(-16.8, 6.2, 0);
  const luzCubierta = new THREE.PointLight(0xffa050, 0, 22, 2);
  luzCubierta.position.set(0.6, Y_CUBIERTA + 1.4, -1.6);
  grupo.add(luzPopa, luzCubierta);

  return { grupo, cristal, luces: [luzPopa, luzCubierta] };
}