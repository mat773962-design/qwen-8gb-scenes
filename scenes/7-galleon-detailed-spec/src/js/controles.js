// controles.js — interfaz en pantalla: barra de hora, pausar/reanudar el ciclo
// y botones de las cuatro vistas. Pensada para usarse también con el dedo.

export function crearControles({ ciclo, aplicarVista, vistaInicial }) {
  const ui = document.getElementById('ui');

  const horaTxt = document.createElement('div');
  horaTxt.id = 'hora';
  ui.appendChild(horaTxt);

  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '24';
  slider.step = '0.01';
  slider.setAttribute('aria-label', 'Hora del día');
  ui.appendChild(slider);

  const btnPausa = document.createElement('button');
  ui.appendChild(btnPausa);

  const grupo = document.createElement('div');
  grupo.className = 'grupo';
  ui.appendChild(grupo);
  const nombres = { 1: 'General', 2: 'Cubierta', 3: 'Cenital', 4: 'A ras' };
  const botones = {};
  for (const k of [1, 2, 3, 4]) {
    const b = document.createElement('button');
    b.textContent = nombres[k];
    b.addEventListener('click', () => aplicarVista(k));
    grupo.appendChild(b);
    botones[k] = b;
  }

  let arrastrando = false;
  slider.addEventListener('pointerdown', () => { arrastrando = true; });
  window.addEventListener('pointerup', () => { arrastrando = false; });
  slider.addEventListener('input', () => {
    ciclo.estado.hora = parseFloat(slider.value);
    ciclo.estado.horaFija = null;
    ciclo.aplicar();
  });
  btnPausa.addEventListener('click', () => {
    if (ciclo.estado.horaFija != null) ciclo.estado.horaFija = null;
    ciclo.estado.pausado = !ciclo.estado.pausado;
  });

  let vista = vistaInicial;
  function actualizarUI() {
    const h = ciclo.estado.hora;
    const hh = Math.floor(h);
    const mm = Math.floor((h - hh) * 60);
    horaTxt.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    if (!arrastrando) slider.value = String(h);
    btnPausa.textContent = ciclo.estado.pausado ? 'Reanudar' : 'Pausar';
    for (const k in botones) botones[k].classList.toggle('activo', Number(k) === vista);
  }
  function marcarVista(k) { vista = k; }
  return { actualizarUI, marcarVista };
}