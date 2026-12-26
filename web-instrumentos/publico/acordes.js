// Acordes: al tocar uno, suena; en el piano, además se ve en las teclas.
(function () {
  const piano = document.querySelector('.instr.piano');
  const dice = document.querySelector('.cual');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-suena]');
    if (!b) return;
    const notas = b.dataset.suena.split(',').map(Number);
    const sonido = b.dataset.con;
    const c = Sonido.despierta();
    document.querySelectorAll('[data-suena]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    if (piano) {
      piano.querySelectorAll('.sigue').forEach((x) => x.classList.remove('sigue'));
      notas.forEach((n) => Tocar.busca(piano, n).classList.add('sigue'));
      dice.textContent = `${b.dataset.nombre}: ${b.dataset.escritas}`;
    }
    Sonido.carga(sonido).then(() => notas.forEach((n, i) => { const v = Sonido.toca(sonido, n, { cuando: c.currentTime + 0.03 + i * (piano ? 0 : 0.03), fuerza: 0.7 }); if (piano) v.para(c.currentTime + 1.8); }));
  });
  if (!piano) Sonido.carga(document.querySelector('[data-suena]').dataset.con);
})();
