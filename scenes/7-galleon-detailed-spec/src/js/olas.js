// olas.js — función de olas Gerstner COMPARTIDA entre el shader del mar y el barco.
// Los mismos parámetros generan código GLSL (malla del mar) y funciones JS
// (barco, delfines y ballena siguen exactamente la misma superficie).

// dx, dz: dirección; amp: amplitud; len: longitud de onda; steep: pendiente;
// hola: [inicio, fin] de atenuación por distancia al origen (evita aliasing lejos).
const DEFINICION = [
  { dx: 0.86, dz: 0.51, amp: 0.60, len: 46, steep: 0.85, hola: [9e9, 9e9] },
  { dx: -0.42, dz: 0.91, amp: 0.40, len: 28, steep: 0.80, hola: [420, 1300] },
  { dx: 0.98, dz: -0.20, amp: 0.24, len: 17, steep: 0.70, hola: [180, 620] },
  { dx: 0.25, dz: 0.97, amp: 0.15, len: 11, steep: 0.60, hola: [100, 330] },
  { dx: -0.80, dz: -0.60, amp: 0.09, len: 7, steep: 0.50, hola: [50, 190] },
];

export const OLAS = DEFINICION.map((o) => {
  const m = Math.hypot(o.dx, o.dz);
  const k = (2 * Math.PI) / o.len;
  return {
    dx: o.dx / m, dz: o.dz / m,
    amp: o.amp, len: o.len, k,
    c: Math.sqrt((9.8 * o.len) / (2 * Math.PI)) * 0.38, // velocidad estilizada (más lenta)
    q: o.steep / (k * o.amp * DEFINICION.length),       // impide que la cresta se cierre
    hola: o.hola,
  };
});

export const AMP_TOTAL = OLAS.reduce((s, o) => s + o.amp, 0);

// Altura del agua en (x, z) en el instante t (sin atenuación: el barco está cerca del origen).
export function alturaAgua(x, z, t) {
  let y = 0;
  for (const o of OLAS) y += o.amp * Math.sin(o.k * (o.dx * x + o.dz * z - o.c * t));
  return y;
}

// Normal aproximada de la superficie (para orientar objetos flotantes).
export function normalAgua(x, z, t, out) {
  let nx = 0, ny = 1, nz = 0;
  for (const o of OLAS) {
    const w = o.k * (o.dx * x + o.dz * z - o.c * t);
    const c = Math.cos(w), s = Math.sin(w);
    nx -= o.amp * o.k * o.dx * c;
    nz -= o.amp * o.k * o.dz * c;
    ny -= o.q * o.amp * o.k * s;
  }
  const m = Math.hypot(nx, ny, nz) || 1;
  out.set(nx / m, ny / m, nz / m);
  return out;
}

// ---- Chunk GLSL generado a partir de los mismos datos ----
const f = (n) => (Math.abs(n) < 1e-6 ? '0.0' : n.toFixed(5));

export const GLSL_MAR = (() => {
  let s = '';
  s += 'void olaGerstner(vec2 p, float t, out vec3 desplaz, out vec3 nrm, out float alt){\n';
  s += '  float dist = length(p);\n';
  s += '  desplaz = vec3(0.0); nrm = vec3(0.0, 1.0, 0.0); alt = 0.0;\n';
  OLAS.forEach((o, i) => {
    s += `  float att${i} = 1.0 - smoothstep(${f(o.hola[0])}, ${f(o.hola[1])}, dist);\n`;
    s += `  float w${i} = ${f(o.k)} * (${f(o.dx)}*p.x + ${f(o.dz)}*p.y - ${f(o.c)}*t);\n`;
    s += `  float a${i} = ${f(o.amp)} * att${i};\n`;
    s += `  desplaz.x += ${f(o.q * o.amp)} * att${i} * ${f(o.dx)} * cos(w${i});\n`;
    s += `  desplaz.z += ${f(o.q * o.amp)} * att${i} * ${f(o.dz)} * cos(w${i});\n`;
    s += `  desplaz.y += a${i} * sin(w${i});\n`;
    s += `  alt += a${i} * sin(w${i});\n`;
    s += `  nrm.x -= ${f(o.amp)} * att${i} * ${f(o.k)} * ${f(o.dx)} * cos(w${i});\n`;
    s += `  nrm.z -= ${f(o.amp)} * att${i} * ${f(o.k)} * ${f(o.dz)} * cos(w${i});\n`;
    s += `  nrm.y -= ${f(o.q * o.amp)} * att${i} * ${f(o.k)} * sin(w${i});\n`;
  });
  s += '  nrm = normalize(nrm);\n}\n';
  return s;
})();