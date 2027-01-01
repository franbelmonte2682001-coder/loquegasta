// Solicitud de vacaciones que se rellena en la propia página. Nada de lo escrito se guarda ni se envía.
(function () {
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const FIJOS = ['01-01', '01-06', '05-01', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25'], DIA = 864e5;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = f => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(f || ''); return m && +m[1] > 2000 && +m[1] < 2100 ? Date.UTC(m[1], m[2] - 1, m[3]) / DIA : NaN; };
  // Viernes Santo: dos días antes del domingo de Pascua (cálculo gregoriano de siempre).
  function viernesSanto(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), t = h + l - 7 * m + 114;
    return Date.UTC(y, Math.floor(t / 31) - 1, t % 31 + 1) / DIA - 2;
  }
  // Laborables: de lunes a viernes, sin los festivos de toda España.
  const laborable = n => { const d = new Date(n * DIA), s = d.getUTCDay(); return s > 0 && s < 6 && !FIJOS.includes(d.toISOString().slice(5, 10)) && n !== viernesSanto(d.getUTCFullYear()); };
  const validos = ts => ts.map(([a, b]) => [num(a), num(b)]).filter(([a, b]) => b >= a && b - a < 366);
  function cuenta(ts, modo) { const s = new Set(); validos(ts).forEach(([a, b]) => { for (let n = a; n <= b; n++) if (modo !== 'laborables' || laborable(n)) s.add(n); }); return s.size; }
  function rango([a, b]) {
    const p = n => { const d = new Date(n * DIA); return [d.getUTCDate(), MES[d.getUTCMonth()], d.getUTCFullYear()]; }, [d1, m1, y1] = p(a), [d2, m2, y2] = p(b);
    return a === b ? `el ${d1} de ${m1} de ${y1}` : `del ${d1}${y1 !== y2 ? ` de ${m1} de ${y1}` : m1 !== m2 ? ` de ${m1}` : ''} al ${d2} de ${m2} de ${y2}`;
  }
  const dias = (n, modo) => n === 1 ? `Es 1 día ${modo === 'laborables' ? 'laborable' : 'natural'}` : `Son ${n} días ${modo}`;
  const junta = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
  const texto = d => { const v = validos(d.tramos), largo = v.some(([a, b]) => b > a); return `Hola. Quiero pedir vacaciones ${junta(v.map(rango))}${largo ? `, ${v.length > 1 ? 'con el primer y el último día incluidos' : 'los dos días incluidos'}` : ''}. ${dias(d.n, d.modo)}. ¿Me lo confirmas por escrito? Gracias.${d.nombre ? '\n' + d.nombre : ''}`; };
  function hoja(d) {
    const v = validos(d.tramos), hueco = '<span class="hueco-p"></span>', o = t => t ? esc(t) : hueco;
    return `<div class="sol"><h1>Solicitud de vacaciones</h1><p><b>Empresa:</b> ${o(d.empresa)}</p><p><b>Nombre:</b> ${o(d.nombre)}</p><p>Pido estas vacaciones, con el primer y el último día incluidos:</p>${v.length ? `<ul>${v.map(t => `<li>${rango(t).replace(/^./, c => c.toUpperCase())}</li>`).join('')}</ul><p>${dias(d.n, d.modo)}.</p>` : `<p>Del ${hueco} al ${hueco}</p><p>Son ${hueco} días</p>`}<div class="firma"><p>Fecha:</p><p>Firma:</p></div><h2>Respuesta de la empresa</h2><p>☐ De acuerdo con estas fechas</p><p>☐ Propone otras: ${hueco}</p><div class="firma"><p>Fecha:</p><p>Firma o sello:</p></div><p class="origen">Hecha en repartevacaciones.com. Dos copias: una para cada parte.</p></div>`;
  }
  if (typeof module !== 'undefined') { module.exports = { cuenta, rango, texto, hoja, viernesSanto, validos }; return; }

  const $ = s => document.querySelector(s), f = $('#sol'), nota = $('#sol-n'), caja = $('#tramos'), MAX = 3;
  const lee = () => ({ empresa: $('#empresa').value.trim(), nombre: $('#nombre').value.trim(), modo: $('#modo').value, n: +$('#cuantos').value || 0, tramos: [...caja.children].map(t => [...t.querySelectorAll('input')].map(i => i.value)) });
  function pinta(e) {
    const d = lee(), mal = d.tramos.some(([a, b]) => num(b) < num(a)), quien = e && e.target;
    caja.querySelectorAll('.tramo').forEach(t => { const [a, b] = t.querySelectorAll('input'); b.min = a.value; if (quien === a && a.value && !b.value) b.value = a.value; });
    // El número se puede corregir a mano: solo se vuelve a contar si cambian las fechas o el tipo de días.
    if (!quien || quien.id === 'modo' || caja.contains(quien)) $('#cuantos').value = cuenta(lee().tramos, d.modo) || '';
    nota.textContent = mal ? 'El último día es anterior al primero.' : d.modo === 'laborables' ? 'De lunes a viernes, sin los festivos de toda España. Si cae uno de tu comunidad o de tu municipio, cambia el número.' : '';
  }
  f.addEventListener('change', pinta); f.addEventListener('submit', e => e.preventDefault());
  $('#otro').addEventListener('click', () => {
    const t = caja.firstElementChild.cloneNode(true); t.querySelectorAll('input').forEach(i => { i.value = ''; i.removeAttribute('min'); });
    caja.append(t); $('#otro').hidden = caja.children.length >= MAX; t.querySelector('input').focus();
  });
  // Con el botón o con Ctrl+P sale la solicitud. El navegador propone el título como nombre del PDF.
  const titulo = document.title, prepara = () => { const d = lee(); document.body.classList.add('con-hoja'); $('#hoja').innerHTML = hoja(d); document.title = 'Solicitud de vacaciones' + (d.nombre ? ' de ' + d.nombre : ''); };
  addEventListener('beforeprint', prepara); addEventListener('afterprint', () => { document.title = titulo; }); $('#imprime-sol').addEventListener('click', () => { prepara(); print(); });
  $('#copia-sol').addEventListener('click', () => {
    const d = lee(), di = t => { nota.textContent = t; };
    if (!validos(d.tramos).length) { di('Pon antes el primer y el último día.'); caja.querySelector('input').focus(); return; }
    try { navigator.clipboard.writeText(texto(d)).then(() => di('Copiado. Pégalo en un correo o en WhatsApp.'), () => di('Tu navegador no deja copiar. Prueba a imprimirla.')); } catch (e) { di('Tu navegador no deja copiar. Prueba a imprimirla.'); }
  });
  // Ejemplos: el botón copia el texto que tiene al lado.
  document.querySelectorAll('[data-copia]').forEach(b => b.addEventListener('click', () => {
    const di = (t, ok) => { $('#copia-n').textContent = t; if (ok) { b.textContent = 'Copiado'; setTimeout(() => { b.textContent = 'Copiar'; }, 2000); } }, mal = () => di('Tu navegador no deja copiar. Marca el texto y cópialo a mano.');
    try { navigator.clipboard.writeText($('#' + b.dataset.copia).textContent).then(() => di('Copiado. Cambia los nombres y las fechas antes de enviarlo.', 1), mal); } catch (e) { mal(); }
  }));
  pinta();
})();
