import * as THREE from 'three';

function hash(a, b, c) {
  const s = Math.sin(a * 53.1 + b * 97.7 + c * 31.3) * 43758.5453;
  return s - Math.floor(s);
}

export function crearTorreon(scene) {
  const stone = [];
  const roof = [];
  const piedra = (x, y, z) => {
    const r = hash(x, y, z);
    stone.push([x, y, z, new THREE.Color().setHSL(0.09, 0.06, 0.46 + r * 0.14)]);
  };
  const teja = (x, y, z) => {
    const r = hash(x + 3, y, z + 7);
    roof.push([x, y, z, new THREE.Color().setHSL(0.02, 0.55, 0.30 + r * 0.10)]);
  };

  for (const sx of [-5, 5]) {
    for (let y = 0; y <= 9; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) piedra(sx + dx, y, 22 + dz);
      }
    }
    for (let dx = -2; dx <= 2; dx++)
      for (let dz = -2; dz <= 2; dz++)
        if (Math.max(Math.abs(dx), Math.abs(dz)) === 2 && (dx + dz + 400) % 2 === 0)
          piedra(sx + dx, 10, 22 + dz);
    [5, 3, 1].forEach((s, i) => {
      const h = (s - 1) / 2;
      for (let dx = -h; dx <= h; dx++)
        for (let dz = -h; dz <= h; dz++) teja(sx + dx, 11 + i, 22 + dz);
    });
  }

  const mk = (arr, parent) => {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshLambertMaterial({ color: 0xffffff }), arr.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const m = new THREE.Matrix4();
    arr.forEach(([x, y, z, c], i) => {
      m.setPosition(x, y + 0.5, z);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    parent.add(mesh);
  };
  mk(stone, scene);
  mk(roof, scene);

  const hierro = new THREE.MeshLambertMaterial({ color: 0x232120 });
  for (let x = -2; x <= 2; x++) {
    const barra = new THREE.Mesh(new THREE.BoxGeometry(0.28, 7, 0.28), hierro);
    barra.position.set(x, 3.5, 21.5);
    barra.castShadow = true;
    scene.add(barra);
  }
  for (let y = 1; y <= 6; y += 2) {
    const barra = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 0.28), hierro);
    barra.position.set(0, y, 21.5);
    barra.castShadow = true;
    scene.add(barra);
  }

  const madera = new THREE.MeshLambertMaterial({ color: 0x6e4f2e });
  const puente = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.5, 9), madera);
  puente.position.set(0, 0.25, 27);
  puente.receiveShadow = true;
  puente.castShadow = true;
  scene.add(puente);
  for (const sx of [-3.4, 3.4]) {
    const viga = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 9), madera);
    viga.position.set(sx, 0.6, 27);
    viga.castShadow = true;
    scene.add(viga);
  }

  const matal = new THREE.MeshLambertMaterial({ color: 0xa8322a });
  const barraMat = new THREE.MeshLambertMaterial({ color: 0x4a3b28 });
  for (const sx of [-5, 5]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.4, 0.15), matal);
    band.position.set(sx, 6.4, 24.65);
    const varilla = new THREE.Mesh(new THREE.BoxGeometry(2, 0.18, 0.18), barraMat);
    varilla.position.set(sx, 8.2, 24.65);
    scene.add(band, varilla);
  }

  const fuego = new THREE.MeshLambertMaterial({ color: 0xffa030, emissive: 0xff7010, emissiveIntensity: 1.4 });
  for (const sx of [-2.9, 2.9]) {
    const antorcha = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), fuego);
    antorcha.position.set(sx, 5.2, 24.7);
    const luz = new THREE.PointLight(0xff8830, 12, 14, 2);
    luz.position.set(sx, 5.4, 25.4);
    scene.add(antorcha, luz);
  }
}