// Dos juegos: leer notas en el pentagrama y adivinarlas de oído.
(function () {
  const caja = document.querySelector('.juego');
  const oido = caja.dataset.juego === 'oido';
  const D = window.Dibujos;
  const ver = caja.querySelector('.ver');
  const dice = caja.querySelector('[role=status]');
  const marcador = caja.querySelector('.marcador');
  const clave = `mejor-${caja.dataset.juego}`;
  const NIVELES = { 1: [60, 62, 64, 65, 67], 2: [60, 62, 64, 65, 67, 69, 71, 72], 3: oido ? [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71] : [57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81] };
  let nota = 0;
  let puntos = 0;
  let seguidas = 0;
  let fin = 0;
  let reloj;
  let espera = false;
  const nivel = () => NIVELES[caja.querySelector('#nivel').value];
  const mejor = () => { try { return +localStorage[clave] || 0; } catch { return 0; } };

  function cuenta() {
    const s = fin ? Math.max(0, Math.ceil((fin - Date.now()) / 1000)) : 60;
    marcador.innerHTML = oido ? `<b>${seguidas}</b> seguidas · récord ${mejor()}` : `<b>${puntos}</b> aciertos · ${s} s · récord ${mejor()}`;
    if (fin && !s) acaba();
  }
  function guarda(v) { if (v > mejor()) try { localStorage[clave] = v; } catch { /* sin memoria */ } }
  function acaba() {
    clearInterval(reloj);
    fin = 0;
    guarda(puntos);
    dice.textContent = `Tiempo: ${puntos} ${puntos === 1 ? 'nota' : 'notas'} en un minuto.`;
    caja.querySelector('[data-j=empezar]').hidden = false;
    nota = 0;
    ver.innerHTML = D.unaNota(0);
  }
  function suena() {
    const c = Sonido.despierta();
    Sonido.carga('piano').then(() => {
      Sonido.toca('piano', 60, { cuando: c.currentTime + 0.05 }).para(c.currentTime + 0.7);
      Sonido.toca('piano', nota, { cuando: c.currentTime + 0.95 });
    });
  }
  function otra() {
    const antes = nota;
    const l = nivel();
    do nota = l[Math.floor(Math.random() * l.length)]; while (nota === antes);
    espera = false;
    if (oido) suena();
    else ver.innerHTML = D.unaNota(nota);
  }
  function empieza() {
    puntos = 0;
    seguidas = 0;
    caja.querySelector('[data-j=empezar]').hidden = true;
    dice.textContent = oido ? 'Primero suena do. ¿Cuál es la segunda?' : '¿Qué nota es?';
    if (oido) caja.querySelector('[data-j=repite]').hidden = false;
    else { fin = Date.now() + 60000; reloj = setInterval(cuenta, 250); }
    otra();
    cuenta();
  }
  function responde(v, b) {
    if (!nota || espera) return;
    const si = nota % 12 === v;
    b?.classList.add(si ? 'si' : 'no');
    setTimeout(() => b?.classList.remove('si', 'no'), 350);
    if (si) { puntos++; seguidas++; dice.textContent = `Sí, ${D.nombre(nota)}.`; } else { seguidas = 0; dice.textContent = `No, era ${D.nombre(nota)}.`; }
    if (oido) { guarda(seguidas); espera = true; setTimeout(otra, si ? 900 : 1500); } else { Sonido.toca('piano', nota, { fuerza: 0.6 }); otra(); }
    cuenta();
  }
  caja.addEventListener('click', (e) => {
    const j = e.target.closest('[data-j]')?.dataset.j;
    if (j === 'empezar') empieza();
    if (j === 'repite' && nota) suena();
    const r = e.target.closest('[data-v]');
    if (r) responde(+r.dataset.v, r);
  });
  caja.querySelector('#nivel').addEventListener('change', () => { caja.querySelectorAll('[data-v].raro').forEach((b) => { b.hidden = caja.querySelector('#nivel').value !== '3'; }); if (nota) otra(); });
  Sonido.carga('piano');
  cuenta();
})();
