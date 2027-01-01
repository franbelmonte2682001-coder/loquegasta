// /que-gasta-mas-luz-en-casa/: cada aparato es una recta, kWh al mes = fijo + porUso * uso. El uso de partida es el de su ficha.
// e: 'i' solo en invierno, 'v' solo en verano, sin nada todo el año. k: cuántos hay (bombillas).
const COMUNES = ['nevera', 'lavadora', 'lavavajillas', 'horno', 'vitroceramica', 'microondas', 'television', 'router', 'bombilla-led', 'termo-electrico', 'radiador-de-aceite', 'aire-acondicionado'];
const MAS = ['secadora', 'congelador', 'placa-de-induccion', 'freidora-de-aire', 'hervidor', 'cafetera', 'plancha', 'secador-de-pelo', 'aspiradora', 'ordenador', 'ordenador-gaming', 'deshumidificador', 'bomba-de-calor', 'calefactor', 'emisor-termico', 'brasero-electrico', 'manta-electrica', 'toallero-electrico', 'aerotermia', 'ventilador', 'aire-acondicionado-portatil', 'coche-electrico', 'patinete-electrico'];
const EPOCA = { i: ['radiador-de-aceite', 'bomba-de-calor', 'calefactor', 'emisor-termico', 'brasero-electrico', 'manta-electrica', 'toallero-electrico', 'aerotermia'], v: ['aire-acondicionado', 'ventilador', 'aire-acondicionado-portatil'] };
const USO = { horas: ['h', 'horas al día', 24], clima: ['h', 'horas al día', 24], aero: ['h', 'horas al día', 24], usos: ['n', 'veces por semana', 50], ciclos: ['n', 'veces por semana', 50], agua: ['l', 'litros al día', 400], coche: ['km', 'km al mes', 6000] };
const BASE = ['nevera', 'lavadora', 'horno', 'vitroceramica', 'microondas', 'television', 'router', 'bombilla-led'];
const EJEMPLO = [...BASE, 'termo-electrico', 'radiador-de-aceite', 'aire-acondicionado'];
module.exports = (A, calcula) => {
  const una = s => {
    const a = A[s], u = USO[a.mod], k = s === 'bombilla-led' ? 8 : 1, q = d => calcula(a.mod, d, .2).q * k;
    const r = { s, n: k > 1 ? '8 bombillas LED' : s === 'bomba-de-calor' ? 'Aire en modo calor' : s === 'aire-acondicionado' ? 'Aire acondicionado' : a.n };
    if (s === 'nevera' || s === 'congelador' || s === 'router' || !u) return { ...r, f: +q(a.d).toFixed(4), k: 0 };
    const x = a.d[u[0]], f = q({ ...a.d, [u[0]]: 0 });
    return { ...r, f: +f.toFixed(4), k: +((q(a.d) - f) / x).toFixed(6), x, u: u[1], t: u[2], e: ['i', 'v'].find(e => EPOCA[e].includes(s)) };
  };
  const D = Object.fromEntries([...COMUNES, ...MAS].map(s => [s, una(s)]));
  const kwh = s => D[s].f + D[s].k * (D[s].x || 0);
  const orden = (l, e) => { const o = l.filter(s => !D[s].e || D[s].e === e).map(s => [s, kwh(s)]).sort((a, b) => b[1] - a[1]), t = o.reduce((x, y) => x + y[1], 0); return { o, t, tres: Math.round((o[0][1] + o[1][1] + o[2][1]) / t * 100) } };
  return { COMUNES, MAS, EJEMPLO, BASE, D, orden };
};
