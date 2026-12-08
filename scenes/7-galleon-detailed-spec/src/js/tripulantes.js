// tripulantes.js — tres marineros sencillos: uno en el timón, uno rolleando
// cuerda en cubierta y otro de vigía en la cofa. Se balancean suavemente.

import * as THREE from 'three';

const PIEL = new THREE.Color(0xc99a6b);
const OSCURO = new THREE.Color(0x2a2622);

function figura(colorCapa, colorSombrero) {
  const g = new THREE.Group();
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  const add = (geo, c) => {
    const m = new THREE.Mesh(geo, mat(c));
    m.castShadow = true;
    g.add(m);
    return m;
  };
  for (const s of [-1, 1]) {
    const pierna = add(new THREE.CylinderGeometry(0.085, 0.1, 0.74, 6), OSCURO);
    pierna.position.set(0.11 * s, 0.37, 0);
  }
  const torso = add(new THREE.CylinderGeometry(0.24, 0.3, 0.64, 8), colorCapa);
  torso.position.y = 1.04;
  const brazos = [];
  for (const s of [-1, 1]) {
    const bra = new THREE.Group();
    bra.position.set(0.27 * s, 1.3, 0);
    const b = add(new THREE.CylinderGeometry(0.07, 0.08, 0.56, 6), colorCapa);
    b.position.y = -0.26;
    const mano = add(new THREE.SphereGeometry(0.07, 6, 5), PIEL);
    mano.position.y = -0.55;
    g.add(bra);
    brazos.push(bra);
  }
  const cabeza = add(new THREE.SphereGeometry(0.17, 8, 6), PIEL);
  cabeza.position.y = 1.53;
  const ala = add(new THREE.CylinderGeometry(0.24, 0.26, 0.035, 10), colorSombrero);
  ala.position.y = 1.64;
  const copa = add(new THREE.CylinderGeometry(0.14, 0.16, 0.2, 8), colorSombrero);
  copa.position.y = 1.74;
  return { g, brazos };
}

export function crearTripulantes() {
  const grupo = new THREE.Group();
  grupo.name = 'tripulantes';

  const timonel = figura(new THREE.Color(0x27406e), new THREE.Color(0x1a1a20));
  timonel.g.position.set(-16.1, 5.3, 0.1);
  timonel.g.rotation.y = -Math.PI / 2;
  grupo.add(timonel.g);

  const marinero = figura(new THREE.Color(0x7a2a22), new THREE.Color(0x26201a));
  marinero.g.position.set(-4.1, 3.02, -1.7);
  marinero.g.rotation.y = 2.4;
  grupo.add(marinero.g);

  const vigia = figura(new THREE.Color(0x3a5a3a), new THREE.Color(0x201a14));
  vigia.g.position.set(-1.5, 18.3, 0);
  vigia.g.rotation.y = Math.PI / 2;
  vigia.g.scale.setScalar(0.95);
  grupo.add(vigia.g);

  function actualizar(t) {
    timonel.g.rotation.z = Math.sin(t * 1.2) * 0.035;
    timonel.brazos[0].rotation.x = -0.95 + Math.sin(t * 0.9) * 0.22;
    timonel.brazos[1].rotation.x = -0.85 + Math.sin(t * 0.9 + 0.4) * 0.22;
    marinero.g.rotation.z = Math.sin(t * 1.5 + 2) * 0.04;
    marinero.brazos[0].rotation.x = -0.7 + Math.sin(t * 2.2) * 0.3;
    marinero.brazos[1].rotation.x = -0.7 + Math.sin(t * 2.2 + 3.1) * 0.3;
    vigia.g.rotation.z = Math.sin(t * 1.1 + 4) * 0.05;
    vigia.brazos[0].rotation.x = -2.4 + Math.sin(t * 1.7) * 0.2;
    vigia.brazos[1].rotation.x = -0.2;
  }
  return { grupo, actualizar };
}