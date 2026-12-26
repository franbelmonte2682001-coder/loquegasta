(function () {
  const caja = document.querySelector('.metronomo');
  const bpm = document.querySelector('#bpm');
  const ver = caja.querySelector('.numero');
  const palo = caja.querySelector('.palo');
  const luces = caja.querySelector('.luces');
  const play = caja.querySelector('[data-m=play]');
  const NOMBRES = [[60, 'Largo'], [76, 'Adagio'], [108, 'Andante'], [120, 'Moderato'], [156, 'Allegro'], [200, 'Presto'], [999, 'Prestissimo']];
  let reloj;
  let sig;
  let n = 0;
  let toques = [];
  const compas = () => +caja.querySelector('#compas').value;

  function pinta() {
    ver.textContent = bpm.value;
    caja.querySelector('.aire').textContent = NOMBRES.find(([m]) => bpm.value < m)[1];
    palo.style.setProperty('--peso', `${20 + (240 - bpm.value) * 0.55}px`);
    if (luces.children.length !== compas()) luces.innerHTML = '<i></i>'.repeat(compas());
  }
  function luz(k, dura) {
    [...luces.children].forEach((l, i) => l.classList.toggle('en', i === k % compas()));
    palo.style.transition = `transform ${dura}s cubic-bezier(.45,0,.55,1)`;
    palo.style.transform = `rotate(${k % 2 ? 24 : -24}deg)`;
  }
  function late() {
    const c = Sonido.despierta();
    while (sig < c.currentTime + 0.12) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.value = n % compas() === 0 && compas() > 1 ? 1600 : 1000;
      g.gain.setValueAtTime(0.9, sig);
      g.gain.exponentialRampToValueAtTime(0.001, sig + 0.05);
      o.connect(g).connect(c.destination);
      o.start(sig);
      o.stop(sig + 0.06);
      const d = 60 / bpm.value;
      setTimeout(luz, Math.max(0, (sig - c.currentTime) * 1000), n, d);
      sig += d;
      n++;
    }
  }
  function arranca() {
    if (reloj) { clearInterval(reloj); reloj = 0; play.textContent = 'Empezar'; setTimeout(() => { palo.style.transform = ''; luces.innerHTML = ''; pinta(); }, 150); return; }
    n = 0;
    sig = Sonido.despierta().currentTime + 0.06;
    reloj = setInterval(late, 25);
    play.textContent = 'Parar';
  }
  function cambia(v) { bpm.value = v; pinta(); }
  caja.addEventListener('click', (e) => {
    const a = e.target.closest('[data-m]')?.dataset.m;
    if (a === 'play') arranca();
    if (a === 'menos') cambia(+bpm.value - 1);
    if (a === 'mas') cambia(+bpm.value + 1);
    if (a === 'toca') {
      const t = performance.now();
      if (toques.length && t - toques[toques.length - 1] > 2000) toques = [];
      toques = [...toques, t].slice(-6);
      if (toques.length > 1) cambia(Math.round(60000 / ((t - toques[0]) / (toques.length - 1))));
    }
  });
  bpm.addEventListener('input', pinta);
  caja.querySelector('#compas').addEventListener('change', pinta);
  document.addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.target.closest?.('button,select')) { e.preventDefault(); arranca(); } });
  pinta();
})();
