// Afinador: escucha por el micrófono y busca la nota. El sonido no sale del aparato.
window.Afina = (function () {
  // Método YIN: compara la onda consigo misma desplazada hasta que casa
  function tono(x, hz) {
    const n = x.length >> 1;
    let fuerza = 0;
    for (let i = 0; i < x.length; i++) fuerza += x[i] * x[i];
    if (Math.sqrt(fuerza / x.length) < 0.004) return 0;
    const max = Math.min(n - 1, Math.floor(hz / 26));
    const min = Math.floor(hz / 1400);
    const d = new Float32Array(max + 2);
    let suma = 0;
    let hallado = 0;
    d[0] = 1;
    for (let t = 1; t <= max; t++) {
      let s = 0;
      for (let i = 0; i < n; i++) { const r = x[i] - x[i + t]; s += r * r; }
      suma += s;
      d[t] = suma ? (s * t) / suma : 1;
      if (t > min + 1 && d[t - 1] < 0.12 && d[t] >= d[t - 1]) { hallado = t - 1; break; }
    }
    if (!hallado) return 0;
    const [a, b, c] = [d[hallado - 1], d[hallado], d[hallado + 1]];
    const q = a - 2 * b + c;
    return hz / (hallado + (q ? (a - c) / (2 * q) : 0));
  }
  return { tono };
})();
(function () {
  const caja = document.querySelector('.afinador');
  if (!caja) return;
  const cuerdas = JSON.parse(caja.dataset.cuerdas); // vacío: vale cualquier nota
  const aguja = caja.querySelector('.aguja');
  const nota = caja.querySelector('.que-nota');
  const dice = caja.querySelector('[role=status]');
  const boton = caja.querySelector('[data-f=micro]');
  let flujo;
  let vueltas;
  let ultimas = [];
  let fija = null;
  let calla = 0;

  function lee(f) {
    if (!f) {
      if (++calla > 25) { caja.classList.remove('oye', 'bien'); dice.textContent = 'Toca una cuerda, solo una.'; ultimas = []; }
      return;
    }
    calla = 0;
    ultimas = [...ultimas, f].slice(-5);
    const m = [...ultimas].sort((a, b) => a - b)[ultimas.length >> 1];
    const midi = 69 + 12 * Math.log2(m / 440);
    const meta = fija ?? (cuerdas.length ? cuerdas.reduce((a, b) => (Math.abs(b - midi) < Math.abs(a - midi) ? b : a)) : Math.round(midi));
    const cent = Math.round((midi - meta) * 100);
    const bien = Math.abs(cent) <= 5;
    caja.classList.add('oye');
    caja.classList.toggle('bien', bien);
    nota.textContent = Dibujos.nombre(meta);
    aguja.style.setProperty('--a', `${Math.max(-50, Math.min(50, cent)) * 1.1}deg`);
    const verbo = cuerdas.length ? ['Aprieta la cuerda', 'Afloja la cuerda'] : ['Sube', 'Baja'];
    dice.textContent = bien ? 'Afinada.' : cent < 0 ? `${verbo[0]}: está baja.` : `${verbo[1]}: está alta.`;
    caja.querySelectorAll('[data-cuerda]').forEach((b) => b.classList.toggle('es', +b.dataset.cuerda === meta));
  }

  async function micro() {
    if (flujo) {
      flujo.getTracks().forEach((t) => t.stop());
      flujo = null;
      clearInterval(vueltas);
      boton.textContent = 'Encender el micrófono';
      caja.classList.remove('oye', 'bien');
      dice.textContent = 'Micrófono apagado.';
      return;
    }
    try {
      flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch {
      dice.textContent = 'No puedo usar el micrófono. Dale permiso en el navegador, o afina de oído con las notas de abajo.';
      return;
    }
    const ctx = Sonido.despierta();
    const an = ctx.createAnalyser();
    an.fftSize = 4096;
    ctx.createMediaStreamSource(flujo).connect(an);
    const x = new Float32Array(an.fftSize);
    boton.textContent = 'Apagar el micrófono';
    dice.textContent = 'Toca una cuerda, solo una.';
    vueltas = setInterval(() => { an.getFloatTimeDomainData(x); lee(Afina.tono(x, ctx.sampleRate)); }, 60);
  }

  caja.addEventListener('click', (e) => {
    if (e.target.closest('[data-f=micro]')) micro();
    const c = e.target.closest('[data-cuerda]');
    if (!c) return;
    const n = +c.dataset.cuerda;
    const misma = fija === n;
    fija = flujo && !misma ? n : null;
    caja.querySelectorAll('[data-cuerda]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.cuerda === fija));
    if (!flujo) { Sonido.toca(caja.dataset.sonido, n + (+caja.dataset.desplaza || 0)); dice.textContent = `Así suena ${Dibujos.nombre(n)}. Iguala tu cuerda.`; } else dice.textContent = fija ? `Afinando ${Dibujos.nombre(n)}.` : 'Toca una cuerda, solo una.';
  });
  Sonido.carga(caja.dataset.sonido);
})();
