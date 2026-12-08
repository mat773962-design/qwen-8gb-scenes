import * as THREE from 'three';
import { VoxelBuilder } from './voxel.js';

// Murallas perimetrales del castillo: lienzo de piedra con almenas,
// puerta de acceso sur con arco y dos garitas flanqueándola.
// Voxel de tamaño 2; la meseta del terreno está en y=4.

const S = 2;                 // tamaño de voxel
const H = 38;                // semilado del lienzo
const Y0 = 5;                // primera capa (centro del voxel)
const TOP = 13;              // última capa del lienzo
const STONE = 0x918d84, STONE_D = 0x6f6b62, WOOD = 0x4f3a20;

export function construirMurallas() {
  const b = new VoxelBuilder();

  for (let y = Y0; y <= TOP; y += S) {
    for (let x = -H; x <= H; x += S) {
      const puerta = Math.abs(x) <= 4 && y <= 11;      // hueco de la puerta sur
      if (!puerta) b.add(x, y, H, STONE);
      b.add(x, y, -H, STONE);                          // muro norte
    }
    for (let z = -H + S; z <= H - S; z += S) {
      b.add(-H, y, z, STONE);                          // muro oeste
      b.add(H, y, z, STONE);                           // muro este
    }
  }
  // dintel y dintel decorativo sobre la puerta
  b.fill(-4, 13, 4, H, STONE_D, S);
  b.add(-6, 11, H, STONE_D, S); b.add(6, 11, H, STONE_D, S);
  b.add(-6, 13, H, STONE_D, S); b.add(6, 13, H, STONE_D, S);
  // puerta de madera hundida
  for (let y = 5; y <= 11; y += S)
    for (let x = -3; x <= 3; x += 2) b.add(x, y, H - S, 0x6a4a28, S);

  // almenas sobre el lienzo
  for (let x = -H; x <= H; x += S * 2) {
    b.add(x, TOP + 2, H, STONE);
    b.add(x, TOP + 2, -H, STONE);
  }
  for (let z = -H + S * 2; z <= H - S * 2; z += S * 2) {
    b.add(-H, TOP + 2, z, STONE);
    b.add(H, TOP + 2, z, STONE);
  }

  // garitas de la puerta (x = ±10, z = H)
  for (const gx of [-10, 10]) {
    const x0 = gx - 3, x1 = gx + 3, z0 = H - 3, z1 = H + 3;
    b.walls(x0, z0, x1, z1, Y0, 15, STONE, S);
    b.fill(x0, z0, x1, z1, 15, STONE_D, S);          // plataforma
    for (let x = x0; x <= x1; x += S * 2) {          // almenas
      b.add(x, 17, z0, STONE); b.add(x, 17, z1, STONE);
    }
    for (let z = z0 + S; z <= z1 - S; z += S * 2) {
      b.add(x0, 17, z, STONE); b.add(x1, 17, z, STONE);
    }
    // tejado piramidal de tejas
    let r = 4;
    for (let y = 18; r >= 0; y += 2) {
      b.fill(gx - r, H - r, gx + r, H + r, y, 0x8a4a32, S);
      r -= 2;
    }
  }

  // antorchas de la puerta: postes de madera, llama y luz puntual
  const torches = new THREE.Group();
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb340 });
  for (const tx of [-6, 6]) {
    b.add(tx, 9, H + 2, WOOD, 1);
    b.add(tx, 11, H + 2, WOOD, 1);
    const flame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.8), flameMat);
    flame.position.set(tx, 12.4, H + 2);
    torches.add(flame);
    const lamp = new THREE.PointLight(0xff9540, 130, 38, 2);
    lamp.position.set(tx, 13, H + 2);
    torches.add(lamp);
  }
  // luz interior del túnel para que la puerta no se vea negra
  const lampIn = new THREE.PointLight(0xffb060, 180, 30, 2);
  lampIn.position.set(0, 10, H - 4);
  torches.add(lampIn);

  // patio empedrado dentro de las murallas
  const patio = new THREE.Mesh(
    new THREE.BoxGeometry(74, 0.4, 74),
    new THREE.MeshLambertMaterial({ color: 0x8d867b })
  );
  patio.position.y = 4.1;
  patio.receiveShadow = true;
  torches.add(patio);

  const g = new THREE.Group();
  g.add(b.build());
  g.add(torches);
  return g;
}