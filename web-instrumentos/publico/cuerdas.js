// Guitarra y ukelele: elegir un acorde y rasguear pasando el dedo por las cuerdas.
(function () {
  const { acordes, cuerdas, desplaza } = window.CUERDAS;
  const rasgueo = document.querySelector('.rasgueo');
  const mastil = document.querySelector('.mastil');
  const orden = rasgueo.dataset.orden.split(',').map(Number); // de arriba abajo en pantalla
  let cual;

  function elige(cifra) {
    cual = acordes.find((a) => a.cifra === cifra) || acordes[0];
    document.querySelectorAll('[data-acorde]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.acorde === cual.cifra));
    [...rasgueo.querySelectorAll('.hilo')].forEach((h, i) => {
      const t = cual.pos[orden[i]];
      h.classList.toggle('muda', t === null);
      if (t === null) h.removeAttribute('data-n');
      else h.dataset.n = cuerdas[orden[i]] + t + desplaza;
    });
    mastil.querySelectorAll('.pisa').forEach((x) => x.classList.remove('pisa'));
    mastil.querySelectorAll('.cuerda').forEach((f, i) => {
      const t = cual.pos[orden[i]];
      if (t !== null) f.querySelectorAll('button')[t]?.classList.add('pisa');
    });
    document.querySelector('.diagrama').innerHTML = `${Dibujos.diagrama(cual.pos, cual.nombre)}<b>${cual.nombre}</b> <span>${cual.cifra}</span>`;
  }
  function rasguea(arriba) {
    const hilos = [...rasgueo.querySelectorAll('.hilo[data-n]')].sort((a, b) => a.dataset.n - b.dataset.n);
    if (arriba) hilos.reverse();
    hilos.forEach((h, i) => setTimeout(() => {
      Tocar.sola(rasgueo, h.dataset.n, 0.5);
      document.dispatchEvent(new CustomEvent('nota', { detail: { nota: +h.dataset.n, quien: `r${i}`, instr: rasgueo } }));
    }, i * 24));
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-acorde]');
    if (a) { elige(a.dataset.acorde); Sonido.despierta(); rasguea(false); }
    const r = e.target.closest('[data-rasguea]');
    if (r) rasguea(r.dataset.rasguea === 'arriba');
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.repeat || e.target.closest?.('input')) return;
    const n = +e.key;
    const visibles = [...document.querySelectorAll('.acordes-rapidos [data-acorde]')];
    if (n >= 1 && n <= visibles.length) elige(visibles[n - 1].dataset.acorde);
    if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { e.preventDefault(); rasguea(e.code === 'ArrowUp'); }
  });
  elige(acordes[0].cifra);
})();
