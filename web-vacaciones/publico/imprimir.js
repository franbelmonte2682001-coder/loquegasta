// Cuadrante en blanco para imprimir: el año por semanas, un mes por hoja o los días de cada uno. Lo usa la página y también construir.js y blancos.js.
(function () {
  const ANIO = 2027, MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], MAXIMO = 30;
  const ESPANA = { '01-01': 'Año Nuevo', '01-06': 'Reyes', '03-26': 'Viernes Santo', '05-01': 'Día del Trabajo', '10-12': 'Fiesta Nacional', '11-01': 'Todos los Santos', '12-06': 'Constitución', '12-08': 'Inmaculada', '12-25': 'Navidad' };
  const TODA = { titulo: 'Festivos de toda España', dias: ESPANA };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), mayus = s => s[0].toUpperCase() + s.slice(1);
  const fecha = (m, d) => new Date(Date.UTC(ANIO, m, d)), md = f => f.toISOString().slice(5, 10);
  const lee = t => t.split(/[,;\n]+/).map(x => x.trim().slice(0, 30)).filter(Boolean);
  const pie = t => `<p class="lam-pie"><span>${t}</span><b>repartevacaciones.com</b></p>`;
  const marco = (tit, l, tabla, abajo, alto) => `<div class="lamina" style="--alto:${alto}em"><p class="lam-cab"><b>${tit}</b><span>${esc(l.titulo)}</span></p>${tabla}${pie(abajo)}</div>`;
  const alto = (sitio, n) => Math.round(Math.min(7, sitio / n) * 100) / 100;

  function mes(ns, l, m) {
    const n = fecha(m + 1, 0).getUTCDate(), dias = [...Array(n)].map((_, i) => { const f = fecha(m, i + 1), s = f.getUTCDay(), t = l.dias[md(f)]; return { d: i + 1, s, t, c: t ? ' class="x"' : s % 6 ? '' : ' class="f"' }; }), fiestas = dias.filter(x => x.t);
    return marco(`${mayus(MES[m])} ${ANIO}`, l, `<table><colgroup><col class="lam-n">${'<col>'.repeat(n)}</colgroup><thead><tr><th>Nombre</th>${dias.map(x => `<th${x.c}><small>${'DLMXJVS'[x.s]}</small>${x.d}</th>`).join('')}</tr></thead><tbody>${ns.map(q => `<tr><td>${esc(q)}</td>${dias.map(x => `<td${x.c}></td>`).join('')}</tr>`).join('')}</tbody></table>`,
      fiestas.length ? fiestas.map(x => `<i>${x.d}</i> ${esc(x.t)}`).join(' &nbsp; ') : 'Este mes no hay festivos marcados.', alto(49, ns.length));
  }
  // Una columna por semana, de lunes a domingo. La primera empieza el 28 de diciembre: se pone el 1 de enero.
  const semanas = () => [...Array(53)].map((_, k) => { const a = new Date(Date.UTC(ANIO - 1, 11, 28 + 7 * k)), b = new Date(+a + 6 * 864e5); return [a < fecha(0, 1) ? fecha(0, 1) : a, b > fecha(11, 31) ? fecha(11, 31) : b]; });
  function anio(ns, l) {
    const w = semanas(), meses = MES.map((t, m) => [t, w.filter(([a]) => a.getUTCMonth() === m).length]), ini = w.map(([a], k) => !k || w[k - 1][0].getUTCMonth() !== a.getUTCMonth() ? ' class="i"' : '');
    const caen = ([a, b]) => Object.keys(l.dias).sort().filter(k => k >= md(a) && k <= md(b) && fecha(k.slice(0, 2) - 1, +k.slice(3)).getUTCDay()).map(k => +k.slice(3)).join('<br>');
    return marco(`Vacaciones ${ANIO}`, l, `<table class="lam-anio"><colgroup><col class="lam-n">${'<col>'.repeat(53)}</colgroup><thead><tr><td></td>${meses.map(([t, n]) => `<th class="i" colspan="${n}">${mayus(t)}</th>`).join('')}</tr><tr><th>Semana que empieza el</th>${w.map(([a], k) => `<th${ini[k]}>${a.getUTCDate()}</th>`).join('')}</tr><tr class="lam-fie"><th>Festivos</th>${w.map((s, k) => `<td${ini[k]}>${caen(s)}</td>`).join('')}</tr></thead><tbody>${ns.map(q => `<tr><td>${esc(q)}</td>${ini.map(c => `<td${c}></td>`).join('')}</tr>`).join('')}</tbody></table>`,
      Object.keys(l.dias).sort().map(k => `<i>${+k.slice(3)} ${MES[k.slice(0, 2) - 1].slice(0, 3)}</i> ${esc(l.dias[k])}`).join(' &nbsp; '), alto(43, ns.length));
  }
  const cuentas = (ns, l) => marco(`Días de cada uno, ${ANIO}`, { titulo: 'Pueden faltar a la vez: ______' }, `<table class="lam-cuentas"><colgroup><col class="lam-n"><col class="lam-c"><col><col><col><col class="lam-c"><col class="lam-c"></colgroup><thead><tr>${['Nombre', 'Le tocan', 'Primeras fechas', 'Segundas fechas', 'Terceras fechas', 'Gastados', 'Quedan'].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${ns.map(q => `<tr><td>${esc(q)}</td><td></td>${'<td>del <s></s> al</td>'.repeat(3)}<td></td><td></td></tr>`).join('')}</tbody></table>`, 'Al menos 30 días naturales al año cada uno. Mira tu convenio.', alto(49, ns.length));
  // Devuelve las hojas ya hechas. que: 'anio', 'meses', 'cuentas' o un mes del 0 al 11. Si no caben todos los nombres, sigue en otra hoja.
  function laminas(que, nombres, lineas, l) {
    const ns = [...nombres, ...Array(Math.max(0, lineas - nombres.length)).fill('')], grupos = []; for (let i = 0; i < ns.length; i += MAXIMO) grupos.push(ns.slice(i, i + MAXIMO));
    const una = q => grupos.map(g => q === 'anio' ? anio(g, l) : q === 'cuentas' ? cuentas(g, l) : mes(g, l, q));
    return que === 'meses' ? MES.flatMap((_, m) => una(m)) : una(que === 'anio' || que === 'cuentas' ? que : +que);
  }
  if (typeof module !== 'undefined') { module.exports = { laminas, lee, semanas, ESPANA, TODA, MES }; return; }

  const $ = s => document.querySelector(s), f = $('#cuadrante'), caja = $('#muestra'), nota = $('#imp-n'), inp = $('#lugar-i'), ul = $('#lugar-l');
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let lugar = TODA, hojas = [], n = 0, L = null, sug = [], act = -1;
  function pinta(e) {
    const que = $('#que').value; hojas = laminas(que, lee($('#quienes').value), +$('#lineas').value, lugar); if (!e || e.target.id === 'que' || n >= hojas.length) n = 0;
    caja.innerHTML = hojas[n]; $('#pasa').hidden = hojas.length < 2; $('#cual').textContent = `Hoja ${n + 1} de ${hojas.length}`;
    $('#imprime-c').textContent = hojas.length > 1 ? `Imprimir las ${hojas.length} hojas` : 'Imprimir o guardar en PDF';
  }
  const pasa = d => { n = (n + d + hojas.length) % hojas.length; caja.innerHTML = hojas[n]; $('#cual').textContent = `Hoja ${n + 1} de ${hojas.length}`; };
  $('#antes').addEventListener('click', () => pasa(-1)); $('#despues').addEventListener('click', () => pasa(1));

  async function carga() {
    if (L) return L; const r = await fetch('/lugares.json'); if (!r.ok) throw new Error(r.status);
    const l = (await r.json()).map(([t, c, id, p, d, otro]) => ({ t, c, id, p, d, b: norm(t), o: norm(otro || '') })), base = Object.fromEntries(l.filter(x => x.id).map(x => [x.id, x.d])); l.forEach(x => { if (x.p) x.de = base[x.p]; }); return L = l;
  }
  const cierra = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); sug = []; act = -1; };
  async function busca() {
    const q = norm(inp.value.trim()); if (!q && lugar !== TODA) { lugar = TODA; nota.textContent = ''; pinta({ target: inp }); } if (q.length < 2) return cierra();
    let l; try { l = await carga(); } catch (e) { nota.textContent = 'No se han podido cargar los municipios. Prueba otra vez.'; return; } if (norm(inp.value.trim()) !== q) return;
    const peso = x => x.b === q || x.o === q ? 0 : x.b.startsWith(q) || x.o.startsWith(q) ? 1 : 2; sug = l.filter(x => x.b.includes(q) || x.o.includes(q)).sort((a, b) => peso(a) - peso(b) || a.b.length - b.b.length).slice(0, 8); act = -1; ul.hidden = false; inp.setAttribute('aria-expanded', 'true');
    ul.innerHTML = sug.map((x, k) => `<li role="option" id="lu-${k}" data-k="${k}" aria-selected="false">${esc(x.t)} <small>${esc(x.c || 'toda la comunidad')}</small></li>`).join('') || '<li class="nota">No está en la lista. Escribe tu comunidad y marca las dos fiestas a mano.</li>';
  }
  function elige(x) {
    lugar = { titulo: `Festivos de ${x.t}${x.c ? `, ${x.c}` : ''}`, dias: { ...x.de, ...x.d } }; inp.value = x.t; cierra();
    nota.textContent = x.de ? 'Las dos fiestas locales ya están marcadas. Compruébalas con tu ayuntamiento antes de colgarlo.' : 'Faltan las dos fiestas de tu municipio. Escríbelo y salen también.'; pinta({ target: inp });
  }
  inp.addEventListener('input', busca); inp.addEventListener('blur', () => setTimeout(cierra, 150));
  ul.addEventListener('mousedown', e => e.preventDefault()); ul.addEventListener('click', e => { const o = e.target.closest('[data-k]'); if (o) elige(sug[+o.dataset.k]); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Escape') return cierra(); if (e.key === 'Enter') { e.preventDefault(); if (sug.length) elige(sug[Math.max(act, 0)]); return; } if (!sug.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + sug.length) % sug.length; [...ul.children].forEach((o, k) => o.setAttribute('aria-selected', k === act)); inp.setAttribute('aria-activedescendant', 'lu-' + act); ul.children[act].scrollIntoView({ block: 'nearest' });
  });
  ['quienes', 'lineas', 'que'].forEach(i => $('#' + i).addEventListener('input', pinta)); f.addEventListener('submit', e => e.preventDefault());
  // Vale igual el botón que el menú del navegador o Ctrl+P. El título es el nombre que se propone para el PDF.
  const titulo = document.title, prepara = () => { document.body.classList.add('con-hoja'); $('#hoja').className = 'laminas'; $('#hoja').innerHTML = hojas.join(''); document.title = `Cuadrante de vacaciones ${ANIO}${lugar === TODA ? '' : ', ' + inp.value}`; };
  addEventListener('beforeprint', prepara); addEventListener('afterprint', () => { document.title = titulo; }); $('#imprime-c').addEventListener('click', () => { prepara(); print(); });
  pinta();
})();
