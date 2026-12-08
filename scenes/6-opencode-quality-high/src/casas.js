import * as THREE from 'three';

function hash(a, b) {
  const s = Math.sin(a * 71.3 + b * 29.7) * 43758.5453;
  return s - Math.floor(s);
}

function casa(scene, x, z, w, d, h, rot, tono) {
  const g = new THREE.Group();
  const muro = new THREE.MeshLambertMaterial({ color: 0xd9c9a8 });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), muro);
  cuerpo.position.y = h / 2;
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  g.add(cuerpo);

  const viga = new THREE.MeshLambertMaterial({ color: 0x5b4327 });
  for (const sx of [-w / 2, w / 2]) {
    for (const sz of [-d / 2, d / 2]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, 0.5), viga);
      p.position.set(sx, h / 2, sz);
      p.castShadow = true;
      g.add(p);
    }
  }
  const banda = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.45, d + 0.2), viga);
  banda.position.y = h - 0.4;
  g.add(banda);

  const techo = new THREE.MeshLambertMaterial({ color: tono });
  let y = h;
  let ancho = d + 0.8;
  while (ancho > 0.4) {
    const capa = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.9, ancho), techo);
    capa.position.y = y + 0.45;
    capa.castShadow = true;
    g.add(capa);
    y += 0.9;
    ancho -= 1.1;
  }
  const chemin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 0.9),
    new THREE.MeshLambertMaterial({ color: 0x8b8378 }));
  chemin.position.set(w / 4, h + 1.6, d / 4);
  chemin.castShadow = true;
  g.add(chemin);

  const puerta = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.3),
    new THREE.MeshLambertMaterial({ color: 0x4a3520 }));
  puerta.position.set(0, 1.2, d / 2 + 0.05);
  g.add(puerta);
  const vent = new THREE.MeshLambertMaterial({ color: 0x2e2a24 });
  for (const sx of [-w / 4, w / 4]) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.25), vent);
    v.position.set(sx, h - 1.4, d / 2 + 0.05);
    g.add(v);
  }
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  scene.add(g);
}

function pozo(scene, x, z) {
  const g = new THREE.Group();
  const anillo = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 2.6),
    new THREE.MeshLambertMaterial({ color: 0x8d867c }));
  anillo.position.y = 0.55;
  anillo.castShadow = true;
  g.add(anillo);
  const agua = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.2, 1.6),
    new THREE.MeshLambertMaterial({ color: 0x3f7fae }));
  agua.position.y = 1.05;
  g.add(agua);
  const madera = new THREE.MeshLambertMaterial({ color: 0x6e4f2e });
  for (const sx of [-1.1, 1.1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3, 0.35), madera);
    p.position.set(sx, 1.5, 0);
    p.castShadow = true;
    g.add(p);
  }
  const techo = new THREE.Mesh(new THREE.BoxGeometry(3, 0.5, 2.2),
    new THREE.MeshLambertMaterial({ color: 0x9c5a33 }));
  techo.position.y = 3.1;
  techo.castShadow = true;
  g.add(techo);
  g.position.set(x, 0, z);
  scene.add(g);
}

function puesto(scene, x, z, rot, tono) {
  const g = new THREE.Group();
  const madera = new THREE.MeshLambertMaterial({ color: 0x6e4f2e });
  for (const sx of [-1.4, 1.4]) {
    for (const sz of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, 0.3), madera);
      p.position.set(sx, 1.2, sz);
      p.castShadow = true;
      g.add(p);
    }
  }
  const lona = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.25, 2.8),
    new THREE.MeshLambertMaterial({ color: tono }));
  lona.position.y = 2.5;
  lona.rotation.z = 0.18;
  lona.castShadow = true;
  g.add(lona);
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 1.4), madera);
  mesa.position.y = 1;
  g.add(mesa);
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  scene.add(g);
}

export function crearCasas(scene) {
  casa(scene, -14, -13, 6, 5, 4, 0.3, 0x9c5a33);
  casa(scene, 14, -13, 5, 6, 4.5, -0.2, 0x8a4a2c);
  casa(scene, -15, 1, 5, 5, 3.6, 1.4, 0xa8683a);
  casa(scene, 15, 1, 6, 5, 4, -1.3, 0x935430);
  casa(scene, -12, 13, 5, 4, 3.4, 2.9, 0x9c5a33);
  casa(scene, 12, 13, 5, 5, 3.8, -2.8, 0x8a4a2c);
  casa(scene, -6, -16, 4, 4, 3.2, 0.1, 0xa8683a);
  casa(scene, 7, -16, 4, 4, 3.2, -0.15, 0x935430);
  pozo(scene, 4, 6);
  puesto(scene, -4, 11, 0.4, 0xb03a30);
  puesto(scene, 4, 11, -0.4, 0x3f6fa8);
  puesto(scene, -4, 3, 1.9, 0xc9a227);

  const camino = new THREE.Mesh(new THREE.BoxGeometry(3, 0.16, 21),
    new THREE.MeshLambertMaterial({ color: 0x77716a }));
  camino.position.set(0, 0.08, 9.5);
  camino.receiveShadow = true;
  scene.add(camino);

  const bordillo = new THREE.MeshLambertMaterial({ color: 0x8d867c });
  for (const sx of [-5.2, 5.2]) {
    const borde = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 44), bordillo);
    borde.position.set(sx, 0.22, 42);
    borde.castShadow = true;
    borde.receiveShadow = true;
    scene.add(borde);
  }

  casa(scene, -14, 34, 6, 5, 4, 0.6, 0x9c5a33);
  casa(scene, 16, 30, 5, 5, 3.8, -0.5, 0x8a4a2c);
  casa(scene, -16, 40, 8, 6, 5, 0.15, 0x8f4630);

  const tierra = new THREE.Mesh(new THREE.BoxGeometry(13, 0.3, 9),
    new THREE.MeshLambertMaterial({ color: 0x6b4a2a }));
  tierra.position.set(14, 0.15, 40);
  tierra.receiveShadow = true;
  scene.add(tierra);
  const surco = new THREE.MeshLambertMaterial({ color: 0x4d7a2e });
  for (let i = 0; i < 5; i++) {
    const surcoB = new THREE.Mesh(new THREE.BoxGeometry(12, 0.35, 0.8), surco);
    surcoB.position.set(14, 0.3, 36.6 + i * 1.7);
    scene.add(surcoB);
  }

  const tabla = new THREE.MeshLambertMaterial({ color: 0x7a5a35 });
  const cajas = [[2.2, 0.5, 18, 1], [-2.4, 0.4, 17, 0.8], [2.6, 0.45, 15.8, 0.9], [-2.2, 0.35, 15, 0.7]];
  for (const [x, s, z, t] of cajas) {
    const caja = new THREE.Mesh(new THREE.BoxGeometry(s * 2, s * 2, s * 2), tabla);
    caja.position.set(x, s, z);
    caja.castShadow = true;
    scene.add(caja);
  }
}