// Motor de sonido: carga las grabaciones y toca notas.
window.Sonido = (function () {
  const DATOS = window.SONIDOS;
  const RUTA = new URL('sonido/', document.currentScript.src);
  const banco = {};
  const ajustes = { volumen: 0.8, onda: 'sawtooth', brillo: 2400, ataque: 0.01, caida: 0.3, eco: 0 };
  let ctx;
  let salida;
  let eco;

  function despierta() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      const freno = ctx.createDynamicsCompressor();
      salida = ctx.createGain();
      salida.gain.value = ajustes.volumen;
      salida.connect(freno).connect(ctx.destination);
      eco = ctx.createGain();
      eco.gain.value = 0;
      const retardo = ctx.createDelay(1);
      const vuelta = ctx.createGain();
      retardo.delayTime.value = 0.28;
      vuelta.gain.value = 0.4;
      eco.connect(retardo).connect(vuelta).connect(retardo);
      retardo.connect(salida);
    }
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  }

  // Cada navegador retrasa el mp3 un poco: el chasquido del segundo 0,1 dice cuánto.
  function retraso(buffer) {
    const d = buffer.getChannelData(0);
    let mejor = 0;
    let pico = 0;
    for (let i = 0; i < buffer.sampleRate * 0.35; i++) if (Math.abs(d[i]) > pico) { pico = Math.abs(d[i]); mejor = i; }
    return pico > 0.05 ? mejor / buffer.sampleRate - 0.1 : 0;
  }

  function carga(nombre) {
    if (!DATOS[nombre] || banco[nombre]) return banco[nombre]?.lista || Promise.resolve();
    const b = (banco[nombre] = { ...DATOS[nombre] });
    b.lista = fetch(new URL(`${nombre}.mp3`, RUTA))
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((a) => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100).decodeAudioData(a))
      .then((buffer) => { b.inicio = 0.5 + retraso(buffer); b.buffer = buffer; })
      .catch(() => { delete banco[nombre]; });
    return b.lista;
  }

  const hz = (n) => 440 * 2 ** ((n - 69) / 12);

  // Devuelve { para(segundos) }. destino permite guardar en un archivo con otro contexto.
  function toca(nombre, nota, { fuerza = 1, cuando = 0, destino = null, sostiene = false, corta = false } = {}) {
    const c = destino ? destino.context : despierta();
    const t = cuando || c.currentTime;
    const g = c.createGain();
    g.connect(destino || salida);
    const b = banco[nombre];
    let fuente;
    let cola = 0.12;
    if (b?.buffer) {
      let i = 0;
      b.notas.forEach((n, k) => { if (Math.abs(n - nota) < Math.abs(b.notas[i] - nota)) i = k; });
      if (nombre === 'bateria' && b.notas[i] !== nota) return { para() {} };
      const desde = b.inicio + i * b.hueco;
      fuente = c.createBufferSource();
      fuente.buffer = b.buffer;
      fuente.connect(g);
      fuente.playbackRate.value = 2 ** ((nota - b.notas[i]) / 12);
      g.gain.setValueAtTime(fuerza, t);
      if (b.bucle && sostiene) {
        fuente.loop = true;
        fuente.loopStart = desde + b.bucle[0];
        fuente.loopEnd = desde + b.bucle[1];
        fuente.start(t, desde);
      } else fuente.start(t, desde, b.hueco - 0.02);
    } else {
      // El sintetizador, y también lo que suena mientras se carga la grabación
      const sinte = nombre === 'sinte';
      if (nombre === 'bateria') return { para() {} };
      fuente = c.createOscillator();
      fuente.type = sinte ? ajustes.onda : 'triangle';
      fuente.frequency.value = hz(nota);
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = sinte ? ajustes.brillo : 3000;
      fuente.connect(f).connect(g);
      if (sinte && eco && !destino) g.connect(eco);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.35 * fuerza, t + (sinte ? ajustes.ataque : 0.008));
      if (!sinte && !sostiene) g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      fuente.start(t);
      if (!sostiene) fuente.stop(t + 1.5);
      cola = sinte ? ajustes.caida : 0.12;
    }
    let parado = false;
    const voz = {
      para(cuandoPara) {
        if (parado) return;
        parado = true;
        const p = Math.max(cuandoPara || c.currentTime, t + 0.03);
        const r = corta ? 0.09 : cola / 3;
        if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(p);
        g.gain.setTargetAtTime(0, p, r);
        fuente.stop(p + r * 7);
      },
    };
    return voz;
  }

  function volumen(v) {
    ajustes.volumen = v;
    if (salida) salida.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
  }
  function ponEco(v) {
    despierta();
    eco.gain.value = v;
  }
  // En el móvil abre «Compartir» (true); en el ordenador copia el enlace (false).
  async function manda(url, title) {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) {
      try { await navigator.share({ url, title }); return true; } catch (e) { if (e.name === 'AbortError') return true; }
    }
    await navigator.clipboard.writeText(url);
    return false;
  }
  return { manda, despierta, carga, toca, volumen, ponEco, ajustes, hz, listo: (n) => !!banco[n]?.buffer };
})();
