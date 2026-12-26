(function () {
  const A = Sonido.ajustes;
  const pon = (e) => {
    const t = e.target;
    if (t.name === 'onda') A.onda = t.value;
    if (t.id === 'brillo') A.brillo = 200 * 2 ** (t.value / 16);
    if (t.id === 'ataque') A.ataque = 0.005 + (t.value / 100) ** 2;
    if (t.id === 'caida') A.caida = 0.05 + (t.value / 100) ** 2 * 3;
    if (t.id === 'eco') Sonido.ponEco(t.value / 130);
  };
  document.querySelector('.botones-sinte').addEventListener('input', pon);
})();
