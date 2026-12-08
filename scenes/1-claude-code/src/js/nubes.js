// Nubes voxel a la deriva + banderas animadas en torres y portal.
import * as THREE from 'three';

function hash(x, z) {
  const s = Math.sin(x * 45.16 + z * 91.7) * 21373.13;
  return s - Math.floor(s);
}

export function construirNubes(ctx) {
  const { voxel, animables, scene, caja } = ctx;

  // ---- nubes: cúmulos de cajas blancas, cada nube es un grupo que se desplaza ----
  const geoNube = [];
  for (let i = 0; i < 16; i++) {
    const gx = (hash(i, 1.1) - 0.5) * 420;
    const gz = (hash(i, 2.2) - 0.5) * 420;
    const gy = 62 + hash(i, 3.3) * 34;
    const g = new THREE.Group();
    const n = 4 + Math.floor(hash(i, 4.4) * 5);
    for (let j = 0; j < n; j++) {
      const sx = 6 + hash(i * 7 + j, 5.5) * 14;
      const m = new THREE.Mesh(caja, new THREE.MeshLambertMaterial({
        color: 0xffffff, transparent: true, opacity: 0.92,
      }));
      m.scale.set(sx, 2.4 + hash(i, j + 6.6) * 2.6, sx * (0.6 + hash(i, j + 8.8) * 0.5));
      m.position.set(
        (hash(i + j, 9.9) - 0.5) * 22,
        (hash(i + j, 11.1) - 0.5) * 3,
        (hash(i + j, 13.3) - 0.5) * 14
      );
      g.add(m);
    }
    g.position.set(gx, gy, gz);
    scene.add(g);
    const vel = 1.2 + hash(i, 15.5) * 1.6;
    animables.push((t) => {
      g.position.x = ((gx + t * vel + 240) % 480) - 240;
    });
  }

  // ---- banderas animadas (malla propia, ondean con t) ----
  const astaMat = new THREE.MeshLambertMaterial({ color: 0x4a3520 });
  const puntos = [
    [-26, 24.5, -26], [26, 24.5, -26],       // torres redondas norte
    [-10, 19.5, 26], [10, 19.5, 26],          // portal
    [-9, 26.5, -14], [9, 26.5, -14],          // esquinas del keep
  ];
  const colores = [0xb03028, 0x2e5d9c, 0xd9b23b, 0xb03028, 0x2e5d9c, 0x3f7a2e];
  puntos.forEach(([x, y, z], k) => {
    const asta = new THREE.Mesh(caja, astaMat);
    asta.scale.set(0.35, 5, 0.35);
    asta.position.set(x, y + 2.5, z);
    asta.castShadow = true;
    scene.add(asta);

    const bandGeo = new THREE.PlaneGeometry(3.4, 2, 12, 4);
    const bandMat = new THREE.MeshLambertMaterial({
      color: colores[k], side: THREE.DoubleSide,
    });
    const band = new THREE.Mesh(bandGeo, bandMat);
    band.position.set(x + 1.7, y + 3.6, z);
    band.castShadow = true;
    scene.add(band);
    const base = bandGeo.attributes.position.array.slice();
    const fase = hash(k, 77) * 6;
    animables.push((t) => {
      const pos = bandGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const onda = Math.sin(bx * 1.8 - t * 6 + fase) * 0.28 * ((bx + 1.7) / 3.4);
        pos.setZ(i, base[i * 3 + 2] + onda);
        pos.setY(i, base[i * 3 + 1] + Math.sin(bx * 1.2 - t * 4 + fase) * 0.1);
      }
      pos.needsUpdate = true;
      bandGeo.computeVertexNormals();
    });
  });
}