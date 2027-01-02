// Cálculos de Lo que gasta. Los usan el navegador y build.js: una sola fórmula para todo.
(function (g) {
  const SEM = 52 / 12, DIAS = 365 / 12, FG = 859.845, GLP = 12.778;
  const M = {
    // potencia (W) x horas al día x días al mes x % del tiempo que calienta de verdad
    horas: v => v.w / 1000 * v.h * v.d * (v.f == null ? 100 : v.f) / 100,
    // potencia (W) x minutos x usos por semana
    usos: v => v.w / 1000 * v.min / 60 * v.n * SEM * (v.f == null ? 100 : v.f) / 100,
    ciclos: v => v.c * v.n * SEM,
    anual: v => v.a / 12,
    // frío o calor entregado / rendimiento
    clima: v => v.fg / FG * v.car / 100 / v.r * v.h * v.d,
    // calor de media (kW) / SCOP
    aero: v => v.kw / v.r * v.h * v.d,
    // 1,163 Wh por litro y grado + lo que se escapa del depósito
    agua: v => (v.l * v.dt * 1.163 / 1000 + v.p) * DIAS,
    coche: v => v.c * v.km / 100,
    // kilos de pellet: 4,8 kWh por kilo
    pellet: v => v.kw / (4.8 * v.ren / 100) * v.h * v.d,
    // kilos de butano: 12,778 kWh por kilo (Directiva 2012/27/UE, anexo IV)
    butano: v => v.kw / GLP * v.h * v.d,
    // kWh de gas natural y litros de gasoil (9,9 kWh por litro)
    gas: v => v.kw / (v.ren / 100) * v.h * v.d,
    gasoil: v => v.kw / (9.9 * v.ren / 100) * v.h * v.d,
    // litros de gasolina
    carburante: v => v.lt * v.km / 100,
    // luz de noche a otro precio (los acumuladores guardan un 15 % más de lo que se aprovecha) y kWh de gas para calentar agua
    // la vitro gasta más que la inducción con la misma olla (aprovecha el 65 %, no el 85 %); el gas, el 55 %; y una ducha
    vitro: v => M.horas(v) * .85 / .65,
    cocinagas: v => M.horas(v) * .85 / .55,
    ducha: v => v.lm * v.min * v.dt * 1.163 / 1000 * DIAS,
    noche: v => v.kw * 1.15 * v.h * v.d,
    aguagas: v => v.l * v.dt * 1.163 / 1000 / (v.ren / 100) * DIAS
  };
  function calcula(modelo, v, precio) {
    if (v.d === 30.4) v = { ...v, d: DIAS };        // en pantalla 30,4; en la cuenta, 365 / 12
    const q = M[modelo](v);                       // kWh al mes (kg en pellet)
    const mes = modelo === 'pellet' ? q / 15 * v.saco : modelo === 'butano' ? q / 12.5 * v.bot : modelo === 'noche' ? q * v.pn : ['gas', 'aguagas', 'cocinagas'].includes(modelo) ? q * v.pg : modelo === 'gasoil' ? q * v.po : modelo === 'carburante' ? q * v.pl : q * precio;
    const meses = v.m == null ? 12 : v.m;
    let uni = null;
    if (modelo === 'horas' || modelo === 'clima' || modelo === 'pellet' || modelo === 'butano' || modelo === 'gas' || modelo === 'gasoil') uni = [mes / (v.h * v.d), 'por hora'];
    if (modelo === 'usos') uni = [mes / (v.n * SEM), 'cada vez'];
    if (modelo === 'ciclos') uni = [v.c * precio, 'cada vez'];
    if (modelo === 'coche') uni = [v.c * precio, 'cada 100 km'];
    if (modelo === 'carburante') uni = [v.lt * v.pl, 'cada 100 km'];
    if (modelo === 'aero') uni = [mes / v.d, 'al día'];
    if (!uni) uni = [mes / DIAS, 'al día'];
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
  // precio de folleto: euros grandes y céntimos pequeños arriba
  const pre = x => x < .995 ? eur(x).replace(/ céntimos$/, ' <i>cts.</i>').replace(/ céntimo$/, ' <i>ct.</i>') : eur(x).replace(/,(\d+) €/, '<sup>,$1</sup> €');
  // Placas: c kWh al año, y kWh por kW de placas, t tejado (1 = sur), a parte que se aprovecha al momento. Lo que sobra se paga a exc, como mucho lo que se compra.
  function solar(v, p) {
    const n = Math.max(1, Math.ceil(v.c / (v.y * v.t * v.kwp) - .05)), prod = n * v.kwp * v.y * v.t, usa = Math.min(prod * v.a, v.c), coste = v.coste || Math.max(v.min, Math.round(n * v.kwp * v.kw / 100) * 100);
    const ahorro = usa * p + Math.min((prod - usa) * v.exc, (v.c - usa) * p);
    return { n, prod, coste, ahorro, anos: coste / ahorro };
  }
  const num = x => corta((x >= 100 ? n0 : x >= 10 ? n1 : n2).format(x));
  // € por cada kWh de calor que llega a la habitación. r: 1 = 100 %; en la bomba de calor, el SCOP
  const calor = { bomba: (p, r) => p / r, radiador: p => p, gas: (p, r) => p / r, gasoil: (p, r) => p / (9.9 * r), pellet: (p, r) => p / (15 * 4.8 * r), butano: (p, r) => p / (12.5 * GLP * r) };
  const UNI = { pellet: 'kg de pellet', butano: 'kg de butano', gas: 'kWh de gas', gasoil: 'litros de gasoil' };
  // Estación de energía: horas = Wh x 0,9 (lo que deja sacar) x 0,85 (lo que se pierde) / (vatios de los aparatos + 15 W de la propia estación)
  const horas = (wh, w) => wh * .9 * .85 / (w + 15);
  const dura = h => { const m = Math.round(h * 6) * 10; return h >= 48 ? n0.format(Math.round(h / 24)) + ' días' : m >= 300 ? n0.format(Math.round(h)) + ' h' : m < 60 ? Math.max(5, Math.round(h * 12) * 5) + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '') };
  // Casa de ejemplo: kWh de calor al día si la calefacción se apaga h horas (o se baja a min grados).
  // Fuera hace ext °C; pierde g kW por grado, guarda 3 kWh por grado y la calefacción da 5 kW como máximo.
  function casa(h, min, { t = 20, ext = 8, g = .1 } = {}) {
    let T = t, q = 0; const dt = 1 / 60;
    for (let d = 0; d < 20; d++) { q = 0; for (let k = 0; k < 1440; k++) { const meta = k * dt < h ? min : t, pierde = g * (T - ext), pide = Math.max(0, Math.min(5, (meta - T) * 3 / dt + pierde)); T += (pide - pierde) * dt / 3; q += pide * dt } }
    return q;
  }
  // Dos aparatos con los mismos datos: lo que ahorra al mes el más barato y el precio de la luz al que empatan (solo si uno no va a la luz)
  const deLuz = m => !['pellet', 'butano', 'gas', 'gasoil', 'carburante', 'noche', 'aguagas', 'cocinagas'].includes(m);
  function frente(ma, va, mb, vb, precio) {
    const a = calcula(ma, va, precio), b = calcula(mb, vb, precio), dif = Math.abs(a.mes - b.mes);
    const empate = deLuz(ma) === deLuz(mb) ? null : deLuz(ma) ? b.mes / a.q : a.mes / b.q;
    return { a: a.mes, b: b.mes, dif, gana: dif < .005 * Math.max(a.mes, b.mes) ? '' : a.mes < b.mes ? 'a' : 'b', empate };
  }
  const veredicto = (o, na, nb, v) => !o.gana ? 'Gastan lo mismo.' : v ? `${o.gana === 'a' ? v[1] : v[0]} ${eur(o.dif)} más.` : `Con ${o.gana === 'a' ? na : nb} ahorras ${eur(o.dif)} al mes.`;
  const empatan = o => o.empate && o.empate < 5 ? `Empatan con la luz a ${n2.format(o.empate)} € por kWh.` : '';
  // Apagar la luz o dejarla: el precio de la bombilla (e) se reparte entre los encendidos (c) y las horas (h) que aguanta.
  const bombilla = ({ w, e, c, h }, p) => { const enc = e / c, hora = w / 1000 * p + e / h; return { enc, hora, min: enc / hora * 60 } };
  const api = { solar, bombilla, casa, frente, veredicto, empatan, deLuz, horas, dura, calcula, calor, eur, num, pre, FG, GLP, SEM, DIAS, UNI };
  if (typeof module !== 'undefined') module.exports = api; else g.LQG = api;
})(this);
