// Canciones guiadas: escuchar, o tocar mientras la web señala la nota que viene.
(function () {
  const C = window.CANCION; // { nombre, tempo, notas: [[nota|null, pulsos]], en: { piano, xilofono, flauta } }
  const D = window.Dibujos;
  const escena = document.querySelector('.escena');
  const hueco = document.querySelector('.sitio');
  const aviso = document.querySelector('.guia [role=status]');
  const oir = document.querySelector('[data-c=oir]');
  const lento = document.querySelector('#lento');
  const figuras = [...document.querySelectorAll('.partitura .fig')];
  const orden = C.notas.map((_, i) => i).filter((i) => C.notas[i][0] !== null);
  let cual = 'piano';
  let instr;
  let paso = 0;
  let fallos = 0;
  let relojes = [];

  const suma = () => C.en[cual];
  const di = (t) => { aviso.innerHTML = t; };

  function senala() {
    instr.querySelectorAll('.sigue').forEach((e) => e.classList.remove('sigue'));
    figuras.forEach((f) => f.classList.remove('ahora'));
    const i = orden[paso];
    if (i === undefined) return;
    figuras[i].classList.add('ahora');
    if (relojes.length) return;
    const n = C.notas[i][0] + suma();
    const el = Tocar.busca(instr, n);
    el.classList.add('sigue');
    const caja = el.closest('.teclas');
    if (caja && (el.offsetLeft < caja.scrollLeft || el.offsetLeft + el.offsetWidth > caja.scrollLeft + caja.clientWidth)) caja.scrollTo({ left: el.offsetLeft - caja.clientWidth / 2, behavior: 'smooth' });
    di(`Toca <b>${D.nombre(n)}</b>. Vas por la ${paso + 1} de ${orden.length}.`);
  }

  function pon(nombre) {
    calla();
    cual = nombre;
    const min = Math.min(...orden.map((i) => C.notas[i][0]));
    hueco.innerHTML = nombre === 'piano' ? D.piano({ desde: 48, hasta: 84 }) : nombre === 'flauta' ? D.flauta() : D.laminas();
    instr = hueco.firstElementChild;
    if (nombre === 'piano') instr.dataset.base = min < 60 ? 48 : 60;
    Tocar.prepara(instr);
    Tocar.elige(instr);
    document.querySelectorAll('[data-inst]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.inst === nombre));
    empieza();
  }
  function empieza() {
    paso = 0;
    fallos = 0;
    senala();
  }
  function calla() {
    relojes.forEach(clearTimeout);
    relojes = [];
    oir.textContent = 'Escuchar';
  }

  function escucha() {
    if (relojes.length) { calla(); empieza(); return; }
    Sonido.despierta();
    oir.textContent = 'Parar';
    relojes = [0];
    Sonido.carga(instr.dataset.sonido).then(() => {
      if (!relojes.length) return;
      const pulso = 60 / C.tempo / (lento.checked ? 0.6 : 1);
      let t = 0.1;
      di('Escucha y mira las teclas.');
      C.notas.forEach(([n, d], i) => {
        if (n !== null) relojes.push(setTimeout(() => { paso = orden.indexOf(i); senala(); Tocar.sola(instr, n + suma(), d * pulso * 0.92); }, t * 1000));
        t += d * pulso;
      });
      relojes.push(setTimeout(() => { calla(); empieza(); }, t * 1000 + 300));
    });
  }

  document.addEventListener('nota', (e) => {
    if (relojes.length || e.detail.instr !== instr) return;
    if (paso >= orden.length) return;
    if (e.detail.nota !== C.notas[orden[paso]][0] + suma()) { fallos++; return; }
    paso++;
    senala();
    if (paso === orden.length) {
      di(`<b>¡Canción terminada!</b> ${fallos ? `Has tocado ${fallos} ${fallos === 1 ? 'nota' : 'notas'} de más.` : 'Sin un solo fallo.'} <span class="tras"><a class="b" href="${escena.dataset.sigue}">Siguiente: ${escena.dataset.sigueNombre}</a> <button type="button" class="b hueca" data-c="otra">Otra vez</button></span>`);
      try { const h = new Set(JSON.parse(localStorage.canciones || '[]')); h.add(C.url); localStorage.canciones = JSON.stringify([...h]); } catch { /* sin memoria: no pasa nada */ }
    }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c],[data-inst]');
    if (!b) return;
    if (b.dataset.inst) pon(b.dataset.inst);
    if (b.dataset.c === 'oir') escucha();
    if (b.dataset.c === 'otra') { calla(); empieza(); }
    if (b.dataset.c === 'imprimir') print();
  });
  pon(C.en.xilofono !== undefined && matchMedia('(max-width:700px)').matches ? 'xilofono' : 'piano');
})();
