// Convierte en instrumento todo lo que lleve la clase "instr": ratón, dedos y teclado del ordenador.
// data-modo: "corta" (calla al soltar), "suena" (se apaga sola) o "sostiene" (dura mientras se pulsa).
window.Tocar = (function () {
  const D = window.Dibujos;
  const activas = new Map(); // quién toca (dedo o tecla) → { el, voz, nota, t }
  const estado = { pedal: false, base: 60 };
  let actual; // instrumento que recibe el teclado del ordenador

  const avisa = (tipo, detalle) => document.dispatchEvent(new CustomEvent(tipo, { detail: detalle }));

  function busca(instr, nota) {
    return instr.querySelector(`[data-n="${nota}"]`);
  }

  function suena(instr, nota, opciones = {}) {
    const modo = instr.dataset.modo;
    return Sonido.toca(instr.dataset.sonido, nota, { sostiene: modo === 'sostiene', corta: modo === 'corta', ...opciones });
  }

  function pinta(instr, el, si) {
    el.classList.toggle('toca', si);
    if (instr.classList.contains('flauta')) {
      const a = si ? D.agujeros(+el.dataset.n) : [];
      instr.querySelectorAll('.h').forEach((h) => {
        h.classList.toggle('tapado', a[h.dataset.h] === 'tapado');
        h.classList.toggle('medio', a[h.dataset.h] === 'medio');
      });
    }
  }

  function empieza(quien, instr, el) {
    if (instr.classList.contains('flauta')) [...activas.keys()].forEach(termina); // una flauta da una nota cada vez
    if (instr.classList.contains('mastil')) activas.forEach((a, k) => { if (a.el.dataset.c === el.dataset.c) termina(k); });
    const nota = +el.dataset.n;
    if (Number.isNaN(nota)) return;
    const voz = suena(instr, nota);
    activas.set(quien, { instr, el, voz, nota, t: performance.now() });
    el.classList.remove('toca');
    void el.offsetWidth; // reinicia la animación
    pinta(instr, el, true);
    avisa('nota', { nota, sonido: instr.dataset.sonido, quien, instr });
  }

  function termina(quien) {
    const a = activas.get(quien);
    if (!a) return;
    activas.delete(quien);
    const modo = a.instr.dataset.modo;
    if (modo === 'sostiene' || (modo === 'corta' && !estado.pedal)) a.voz.para();
    else if (modo === 'corta') estado.sueltas = [...(estado.sueltas || []), a.voz];
    if (![...activas.values()].some((o) => o.el === a.el)) pinta(a.instr, a.el, false);
    avisa('suelta', { nota: a.nota, sonido: a.instr.dataset.sonido, quien, dura: performance.now() - a.t });
  }

  function pedal(si) {
    estado.pedal = si;
    if (!si) { (estado.sueltas || []).forEach((v) => v.para()); estado.sueltas = []; }
    document.querySelectorAll('[data-a=pedal]').forEach((b) => b.setAttribute('aria-pressed', si));
  }

  const editable = (e) => e.target.closest?.('input:not([type=checkbox]):not([type=range]),select,textarea');

  document.addEventListener('pointerdown', (e) => {
    const instr = e.target.closest('.instr');
    const el = e.target.closest('.instr [data-n]');
    if (!instr || e.button > 0) return;
    actual = instr;
    if (el) {
      if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
      empieza(`d${e.pointerId}`, instr, el);
    } else activas.set(`d${e.pointerId}`, { instr, vacio: true, el: instr, voz: { para() {} }, nota: 0, t: 0 });
    if (e.pointerType !== 'mouse') return;
    e.preventDefault();
  });
  document.addEventListener('pointermove', (e) => {
    const a = activas.get(`d${e.pointerId}`);
    if (!a) return;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.instr [data-n]');
    if (el === a.el || (a.vacio && !el)) return;
    if (a.vacio) activas.delete(`d${e.pointerId}`);
    else termina(`d${e.pointerId}`);
    if (el && a.instr.contains(el)) empieza(`d${e.pointerId}`, a.instr, el);
    else activas.set(`d${e.pointerId}`, { instr: a.instr, vacio: true, el: a.instr, voz: { para() {} }, nota: 0, t: 0 });
  });
  const suelta = (e) => {
    const k = `d${e.pointerId}`;
    if (activas.get(k)?.vacio) activas.delete(k);
    else termina(k);
  };
  document.addEventListener('pointerup', suelta);
  document.addEventListener('pointercancel', suelta);

  // Intro o espacio sobre una pieza enfocada con el tabulador
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || editable(e)) return;
    const foco = document.activeElement?.closest?.('.instr [data-n]');
    if (foco && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      if (!e.repeat) empieza(`k${e.code}`, foco.closest('.instr'), foco);
      return;
    }
    if (!actual?.isConnected) actual = document.querySelector('.instr');
    if (!actual) return;
    if (e.code === 'Space' && actual.classList.contains('piano') && !document.activeElement?.closest?.('button,a,input')) {
      e.preventDefault();
      pedal(true);
      return;
    }
    if (actual.classList.contains('piano') && (e.code === 'ArrowLeft' || e.code === 'ArrowRight') && !document.activeElement?.closest?.('input')) {
      e.preventDefault();
      mueve(actual, e.code === 'ArrowLeft' ? -12 : 12);
      return;
    }
    const el = actual.querySelector(`[data-k="${e.code}"]`);
    if (!el) return;
    e.preventDefault();
    if (!e.repeat) { termina(`k${e.code}`); empieza(`k${e.code}`, actual, el); }
  });
  document.addEventListener('keyup', (e) => {
    termina(`k${e.code}`);
    if (e.code === 'Space') pedal(false);
  });
  window.addEventListener('blur', () => { [...activas.keys()].forEach(termina); pedal(false); });
  document.addEventListener('contextmenu', (e) => { if (e.target.closest('.instr')) e.preventDefault(); });

  // Piano: qué octava se ve y qué teclas del ordenador tocan cada nota
  function mueve(piano, cuanto = 0, base = null) {
    const notas = [...piano.querySelectorAll('[data-n]')];
    const min = +notas[0].dataset.n;
    const max = +notas[notas.length - 1].dataset.n;
    let b = base ?? estado.base + cuanto;
    b = Math.max(min, Math.min(b, max - 12));
    estado.base = b;
    notas.forEach((t) => {
      const c = D.PIANO_TECLAS[t.dataset.n - b];
      if (c) t.dataset.k = c;
      else delete t.dataset.k;
      t.querySelector('kbd').textContent = c ? D.letra(c) : '';
    });
    const caja = piano.querySelector('.teclas');
    const el = busca(piano, b);
    if (caja.scrollWidth > caja.clientWidth) caja.scrollTo({ left: el.offsetLeft - 4, behavior: cuanto ? 'smooth' : 'auto' });
  }

  function prepara(instr) {
    if (instr.classList.contains('piano')) mueve(instr, 0, +(instr.dataset.base || 60));
    Sonido.carga(instr.dataset.sonido);
  }

  // Toca sola una nota y mueve la tecla: para reproducir canciones y grabaciones
  function sola(instr, nota, segundos, fuerza = 1) {
    const el = busca(instr, nota);
    const voz = suena(instr, nota, { fuerza });
    if (el) pinta(instr, el, true);
    return setTimeout(() => {
      if (instr.dataset.modo !== 'suena') voz.para();
      if (el) pinta(instr, el, false);
    }, segundos * 1000);
  }

  document.querySelectorAll('.instr').forEach(prepara);
  actual = document.querySelector('.instr');

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const piano = document.querySelector('.instr.piano');
    if (b.dataset.a === 'menos') mueve(piano, -12);
    if (b.dataset.a === 'mas') mueve(piano, 12);
    if (b.dataset.a === 'pedal') pedal(!estado.pedal);
    if (b.dataset.a === 'grande') {
      const caja = b.closest('.escena');
      if (document.fullscreenElement) document.exitFullscreen();
      else caja.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'volumen') Sonido.volumen(+e.target.value / 100);
    if (e.target.name === 'ver') document.querySelectorAll('.escena').forEach((s) => s.classList.toggle(`sin-${e.target.value}`, !e.target.checked));
  });

  return { prepara, sola, mueve, busca, pinta, estado, elige: (i) => { actual = i; } };
})();
