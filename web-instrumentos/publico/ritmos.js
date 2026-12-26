// Caja de ritmos: 16 casillas por compás, con ritmos preparados y enlace para compartir.
(function () {
  const PISTAS = [49, 46, 42, 39, 50, 45, 38, 36];
  const RITMOS = window.RITMOS;
  const tabla = document.querySelector('.pasos');
  const casillas = [...tabla.querySelectorAll('button[data-p]')];
  const tempo = document.querySelector('#tempo');
  const dice = document.querySelector('.ritmo [role=status]');
  const play = document.querySelector('[data-r=play]');
  let reloj;
  let siguiente;
  let i = 0;
  const instr = tabla;
  const en = (p, c) => casillas[p * 16 + c].getAttribute('aria-pressed') === 'true';
  const pon = (p, c, si) => casillas[p * 16 + c].setAttribute('aria-pressed', si);

  function marca(c) {
    casillas.forEach((b, k) => b.classList.toggle('va', k % 16 === c));
  }
  function late() {
    const ctx = Sonido.despierta();
    while (siguiente < ctx.currentTime + 0.12) {
      const c = i % 16;
      PISTAS.forEach((n, p) => { if (en(p, c)) Sonido.toca('bateria', n, { cuando: siguiente, fuerza: c % 4 ? 0.8 : 1 }); });
      setTimeout(marca, Math.max(0, (siguiente - ctx.currentTime) * 1000), c);
      siguiente += 60 / tempo.value / 4;
      i++;
    }
  }
  function para() {
    clearInterval(reloj);
    reloj = 0;
    play.textContent = 'Tocar';
    setTimeout(marca, 160, -1);
  }
  function arranca() {
    if (reloj) { para(); return; }
    const ctx = Sonido.despierta();
    play.textContent = 'Parar';
    reloj = -1;
    Sonido.carga('bateria').then(() => {
      if (reloj !== -1) return;
      i = 0;
      siguiente = ctx.currentTime + 0.06;
      reloj = setInterval(late, 25);
      late();
    });
  }
  function carga(filas, bpm) {
    filas.forEach((f, p) => [...f].forEach((x, c) => pon(p, c, x === 'x')));
    tempo.value = bpm;
    verTempo();
  }
  function verTempo() { document.querySelector('#bpm').textContent = tempo.value; }

  // Cada fila cabe en 16 bits: ocho números en base 36 y el tempo
  const escribe = () => [...PISTAS.map((_, p) => parseInt(Array.from({ length: 16 }, (_, c) => (en(p, c) ? 1 : 0)).join(''), 2)), +tempo.value].map((x) => x.toString(36)).join('.');
  function lee(t) {
    const v = t.split('.').map((x) => parseInt(x, 36));
    if (v.length !== 9 || v.some((x) => !(x >= 0 && x < 65536))) return false;
    carga(v.slice(0, 8).map((x) => x.toString(2).padStart(16, '0').replace(/1/g, 'x').replace(/0/g, '-')), Math.max(50, Math.min(200, v[8])));
    return true;
  }

  document.addEventListener('click', async (e) => {
    const c = e.target.closest('[data-p]');
    if (c) {
      const si = c.getAttribute('aria-pressed') !== 'true';
      c.setAttribute('aria-pressed', si);
      if (si && !reloj) Sonido.toca('bateria', PISTAS[c.dataset.p]);
    }
    const m = e.target.closest('[data-muestra]');
    if (m) Sonido.toca('bateria', +m.dataset.muestra);
    const ritmo = e.target.closest('[data-ritmo]');
    if (ritmo) {
      const r = RITMOS[ritmo.dataset.ritmo];
      carga(r.filas, r.bpm);
      document.querySelectorAll('[data-ritmo]').forEach((b) => b.setAttribute('aria-pressed', b === ritmo));
      if (!reloj) arranca();
    }
    const a = e.target.closest('[data-r]')?.dataset.r;
    if (a === 'play') arranca();
    if (a === 'borrar') { casillas.forEach((b) => b.setAttribute('aria-pressed', false)); document.querySelectorAll('[data-ritmo]').forEach((b) => b.setAttribute('aria-pressed', false)); }
    if (a === 'enlace') {
      const url = `${location.href.split('#')[0]}#r=${escribe()}`;
      try { if (await Sonido.manda(url, 'Mira qué ritmo')) return; dice.textContent = 'Enlace copiado. Quien lo abra verá tu ritmo.'; } catch { history.replaceState(null, '', url); dice.textContent = 'Copia la dirección de esta página: lleva tu ritmo dentro.'; }
    }
  });
  tempo.addEventListener('input', verTempo);
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.closest?.('button,a,input')) { e.preventDefault(); arranca(); }
  });
  Sonido.carga('bateria');
  if (!(location.hash.startsWith('#r=') && lee(location.hash.slice(3)))) carga(RITMOS[0].filas, RITMOS[0].bpm);
  instr.classList.add('listo');
})();
