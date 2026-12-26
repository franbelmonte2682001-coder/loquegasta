// Graba lo que se toca, lo repite, lo guarda en un archivo de sonido y lo comparte con un enlace.
(function () {
  const caja = document.querySelector('.grabadora');
  const instr = document.querySelector('.instr');
  if (!caja || !instr) return;
  const TOPE = 180; // segundos
  let notas = [];
  let abiertas = new Map();
  let grabando = 0;
  let sonando = [];
  const boton = (a) => caja.querySelector(`[data-g=${a}]`);
  const aviso = caja.querySelector('[role=status]');
  const di = (t) => { aviso.textContent = t; };

  function estado() {
    const hay = notas.length > 0 && !grabando;
    ['oir', 'guardar', 'enlace'].forEach((a) => { boton(a).hidden = !hay; });
    boton('grabar').textContent = grabando ? 'Parar' : 'Grabar';
    boton('grabar').classList.toggle('en', !!grabando);
    boton('oir').textContent = sonando.length ? 'Parar' : 'Oír lo grabado';
  }

  document.addEventListener('nota', (e) => {
    if (!grabando) return;
    const n = { t: (performance.now() - grabando) / 1000, n: e.detail.nota, d: 0.3 };
    if (n.t > TOPE) { para(); return; }
    notas.push(n);
    abiertas.set(e.detail.quien, n);
  });
  document.addEventListener('suelta', (e) => {
    const n = abiertas.get(e.detail.quien);
    if (n) n.d = Math.max(0.08, e.detail.dura / 1000);
    abiertas.delete(e.detail.quien);
  });

  function empieza() {
    calla();
    notas = [];
    abiertas = new Map();
    grabando = performance.now();
    di('Grabando. Toca lo que quieras.');
    estado();
  }
  function para() {
    grabando = 0;
    if (notas.length) {
      const t0 = notas[0].t;
      notas.forEach((n) => { n.t -= t0; });
      di(`${notas.length} ${notas.length === 1 ? 'nota grabada' : 'notas grabadas'}.`);
    } else di('No se ha tocado nada.');
    estado();
  }
  function calla() {
    sonando.forEach(clearTimeout);
    sonando = [];
  }
  function oye() {
    if (sonando.length) { calla(); estado(); return; }
    Sonido.despierta();
    Sonido.carga(instr.dataset.sonido).then(() => {
      sonando = notas.map((n) => setTimeout(() => Tocar.sola(instr, n.n, n.d), n.t * 1000));
      const fin = Math.max(...notas.map((n) => n.t + n.d));
      sonando.push(setTimeout(() => { sonando = []; estado(); }, fin * 1000 + 200));
      estado();
    });
  }

  // Tres números por nota (espera, nota, duración) en base 36
  const escribe = () => { let a = 0; return notas.map((n) => { const p = Math.round(n.t * 50); const s = [p - a, n.n, Math.max(1, Math.round(n.d * 50))]; a = p; return s.map((x) => x.toString(36)).join('.'); }).join('_'); };
  function lee(txt) {
    let a = 0;
    const r = txt.split('_').slice(0, 3000).map((s) => { const [w, n, d] = s.split('.').map((x) => parseInt(x, 36)); a += w; return { t: a / 50, n, d: d / 50 }; });
    return r.every((x) => x.t >= 0 && x.t <= TOPE && x.n > 20 && x.n < 110 && x.d > 0 && x.d < 60) ? r : [];
  }

  async function guarda() {
    di('Preparando el archivo…');
    await Sonido.carga(instr.dataset.sonido);
    const HZ = 44100;
    const fin = Math.max(...notas.map((n) => n.t + n.d)) + 2;
    const c = new OfflineAudioContext(1, Math.ceil(fin * HZ), HZ);
    const freno = c.createDynamicsCompressor();
    freno.connect(c.destination);
    const modo = instr.dataset.modo;
    notas.forEach((n) => {
      const v = Sonido.toca(instr.dataset.sonido, n.n, { cuando: n.t + 0.05, destino: freno, sostiene: modo === 'sostiene', corta: modo === 'corta', fuerza: 0.8 });
      if (modo !== 'suena') v.para(n.t + 0.05 + n.d);
    });
    const d = (await c.startRendering()).getChannelData(0);
    const b = new DataView(new ArrayBuffer(44 + d.length * 2));
    const pon = (p, s) => [...s].forEach((x, i) => b.setUint8(p + i, x.charCodeAt(0)));
    pon(0, 'RIFF'); b.setUint32(4, 36 + d.length * 2, true); pon(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, HZ, true); b.setUint32(28, HZ * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); pon(36, 'data'); b.setUint32(40, d.length * 2, true);
    d.forEach((x, i) => b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }));
    a.download = `mi-${instr.dataset.nombre || instr.dataset.sonido}.wav`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    di('Archivo guardado.');
  }

  async function enlace() {
    const url = `${location.href.split('#')[0]}#m=${escribe()}`;
    try {
      if (await Sonido.manda(url, 'Escucha lo que he tocado')) return;
      di('Enlace copiado. Quien lo abra oirá lo que has tocado.');
    } catch {
      history.replaceState(null, '', url);
      di('Copia la dirección de esta página: lleva tu grabación dentro.');
    }
  }

  caja.addEventListener('click', (e) => {
    const a = e.target.closest('[data-g]')?.dataset.g;
    if (a === 'grabar') grabando ? para() : empieza();
    if (a === 'oir') oye();
    if (a === 'guardar') guarda();
    if (a === 'enlace') enlace();
  });
  if (location.hash.startsWith('#m=')) {
    notas = lee(location.hash.slice(3));
    if (notas.length) di('Te han mandado una grabación. Pulsa «Oír lo grabado».');
  }
  estado();
  if (notas.length) boton('oir').classList.add('en');
})();
