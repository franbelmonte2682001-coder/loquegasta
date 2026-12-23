// Cálculos de Lo que gasta. Los usan el navegador y build.js: una sola fórmula para todo.
(function (g) {
  const SEM = 52 / 12, DIAS = 365 / 12, FG = 859.845;
  const M = {
    // potencia (W) x horas al día x días al mes x % del tiempo que calienta de verdad
    horas: v => v.w / 1000 * v.h * v.d * (v.f == null ? 100 : v.f) / 100,
    // potencia (W) x minutos x usos por semana
    usos: v => v.w / 1000 * v.min / 60 * v.n * SEM * (v.f == null ? 100 : v.f) / 100,
    ciclos: v => v.c * v.n * SEM,
    anual: v => v.a / 12,
    // frío o calor entregado / rendimiento
    clima: v => v.fg / FG * v.car / 100 / v.r * v.h * v.d,
    // 1,163 Wh por litro y grado + lo que se escapa del depósito
    agua: v => (v.l * v.dt * 1.163 / 1000 + v.p) * DIAS,
    coche: v => v.c * v.km / 100,
    // kilos de pellet: 4,8 kWh por kilo
    pellet: v => v.kw / (4.8 * v.ren / 100) * v.h * v.d
  };
  function calcula(modelo, v, precio) {
    const q = M[modelo](v);                       // kWh al mes (kg en pellet)
    const mes = modelo === 'pellet' ? q / 15 * v.saco : q * precio;
    const meses = v.m == null ? 12 : v.m;
    let uni = null;
    if (modelo === 'horas' || modelo === 'clima' || modelo === 'pellet') uni = [mes / (v.h * v.d), 'por hora'];
    if (modelo === 'usos') uni = [mes / (v.n * SEM), 'cada vez'];
    if (modelo === 'ciclos') uni = [v.c * precio, 'cada vez'];
    if (modelo === 'coche') uni = [v.c * precio, 'cada 100 km'];
    if (modelo === 'agua' || modelo === 'anual') uni = [mes / DIAS, 'al día'];
    return { q, mes, ano: mes * meses, uni: uni[0], por: uni[1], meses };
  }
  const nf = (d) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
  const n2 = nf(2), n1 = nf(1), n0 = nf(0);
  const corta = t => t.replace(/(,\d*?)0+$/, '$1').replace(/,$/, '');
  // por debajo de un euro se dice en céntimos; con un decimal si son menos de 10
  function eur(x) {
    if (!(x > 0)) return '0 €';
    const c = x * 100;
    if (c < 0.1) return 'menos de una décima de céntimo';
    if (c < 99.5) { const t = c < 9.95 ? corta(n1.format(c)) : n0.format(c); return t + (t === '1' ? ' céntimo' : ' céntimos') }
    return (x >= 100 ? n0.format(x) : corta(n2.format(x)).replace(/,(\d)$/, ',$10')) + ' €';
  }
  const num = x => corta((x >= 100 ? n0 : x >= 10 ? n1 : n2).format(x));
  const api = { calcula, eur, num, FG, SEM, DIAS };
  if (typeof module !== 'undefined') module.exports = api; else g.LQG = api;
})(this);
