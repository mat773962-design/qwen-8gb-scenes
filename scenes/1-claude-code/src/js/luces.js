import * as THREE from 'three';

export function crearLuces(scene) {
  const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x6f7a52, 0.85);
  scene.add(hemi);

  const sol = new THREE.DirectionalLight(0xfff0cf, 2.4);
  sol.position.set(90, 130, 60);
  sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  const c = sol.shadow.camera;
  c.left = -150; c.right = 150; c.top = 150; c.bottom = -150;
  c.near = 10; c.far = 500;
  sol.shadow.bias = -0.00005;
  sol.shadow.normalBias = 1.5;
  scene.add(sol);
  scene.add(sol.target);

  const relleno = new THREE.DirectionalLight(0x8fb4ff, 0.35);
  relleno.position.set(-70, 50, -80);
  scene.add(relleno);

  return { sol, hemi };
}

// Cúpula de cielo con degradado (sin texturas externas)
export function fondoCielo() {
  const geo = new THREE.SphereGeometry(600, 24, 12);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      arriba: { value: new THREE.Color(0x3f7fd4) },
      medio: { value: new THREE.Color(0x9cc4ec) },
      horizonte: { value: new THREE.Color(0xe8dcc0) },
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 arriba; uniform vec3 medio; uniform vec3 horizonte;
      varying vec3 vPos;
      void main() {
        float h = normalize(vPos).y;
        vec3 col = h > 0.12
          ? mix(medio, arriba, smoothstep(0.12, 0.6, h))
          : mix(horizonte, medio, smoothstep(-0.05, 0.12, h));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const cielo = new THREE.Mesh(geo, mat);
  cielo.frustumCulled = false;
  return cielo;
}