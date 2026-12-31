// Lo que no es la respuesta va plegado: el visitante ve la lista de títulos y abre el que le interesa. El texto sigue entero en la página.
// Se aplica a todo elemento con clase notas, tablas, dos o plega: cada h2 de dentro pasa a ser un desplegable.
const ABRE = /<(div|section|ul|ol|table|form|fieldset)\b[^>]*>/, TAG = /<(\/?)(div|section)\b[^>]*>/g;
// Fin de un elemento que empieza en i (div o section), contando los de dentro.
function fin(h, i) { TAG.lastIndex = i; let n = 0, m; while ((m = TAG.exec(h))) { n += m[1] ? -1 : 1; if (!n) return [m.index, TAG.lastIndex] } throw Error('Etiqueta sin cerrar') }
const VISTO = /^(Antes de encenderla|Si salta sin motivo|Para medios)/; // avisos de seguridad: siempre abiertos
function trozos(h) {
  const r = [], p = /<h2>([\s\S]*?)<\/h2>/g; let m;
  while ((m = p.exec(h))) {
    // hasta el siguiente h2 o hasta que se cierre la caja que lo contiene
    let i = p.lastIndex, sig = h.indexOf('<h2', i); if (sig < 0) sig = h.length;
    TAG.lastIndex = i; let n = 0, t, f = sig;
    while ((t = TAG.exec(h)) && t.index < sig) { n += t[1] ? -1 : 1; if (n < 0) { f = t.index; break } }
    r.push(`<details${VISTO.test(m[1]) ? ' open' : ''}><summary><h2>${m[1]}</h2></summary><div class="dentro">${h.slice(i, f)}</div></details>`);
  }
  return r.join('');
}
module.exports = h => {
  const p = /<(div|section) class="(?:w )?(?:notas|tablas|dos|plega)"( id="[^"]+")?>/; let m;
  while ((m = p.exec(h))) {
    const [a, b] = fin(h, m.index), d = trozos(h.slice(m.index + m[0].length, a));
    h = h.slice(0, m.index) + (m[1] === 'section' ? `<section class="w pl"${m[2] || ''}>${d}<!--pl--></section>` : `<div class="pl">${d}</div>`) + h.slice(b);
  }
  // Las listas seguidas se juntan en una.
  return h.replace(/<!--pl--><\/section>\s*<section class="w pl">/g, '').replace(/<!--pl-->/g, '');
};
