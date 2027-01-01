// Reparto de quincenas por turnos que rotan. Lo usa la página (se puede tocar) y construir.js, que deja escrito el ejemplo.
(function () {
  const QUINCENAS = [['1–15', 'agosto'], ['16–31', 'agosto'], ['16–31', 'julio'], ['1–15', 'julio'], ['1–15', 'septiembre'], ['16–30', 'septiembre'], ['16–30', 'junio'], ['1–15', 'junio']];
  const COLORES = ['#ffd53d', '#6fd0bd', '#ff9466', '#8fbcff', '#bfe05a', '#b7a1f2', '#ffb43d', '#7fd67f', '#5fcdea', '#d6bd95'], ANIOS = [2027, 2028, 2029];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Cada año todos suben tantos puestos como personas caben en una quincena; los primeros pasan al final.
  const reparto = (ns, max) => ANIOS.map((_, k) => { const f = Array.from({ length: Math.ceil(ns.length / max) }, () => []); for (let p = 0; p < ns.length; p++) f[Math.floor(p / max)].push((p + k * max) % ns.length); return f; });
  const lee = t => t.split(/[,;\n]+/).map(x => x.trim().slice(0, 24)).filter(Boolean);
  function tabla(ns, max, liso) {
    const r = reparto(ns, max);
    return `<table class="turnos"><caption class="solo-voz">Quincena de cada persona en 2027, 2028 y 2029</caption><thead><tr><th scope="col">Quincena</th>${ANIOS.map(y => `<th scope="col">${y}</th>`).join('')}</tr></thead><tbody>${r[0].map((_, q) => `<tr><th scope="row">${QUINCENAS[q][0]} <span>${QUINCENAS[q][1]}</span></th>${r.map(a => `<td>${a[q].map(i => liso ? esc(ns[i]) : `<span class="pega" style="--c:${COLORES[i % COLORES.length]}">${esc(ns[i])}</span>`).join(liso ? ', ' : '')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  // La respuesta en una frase, con la misma cuenta que la tabla: una quincena por persona y agosto primero.
  const MES = ['junio', 'julio', 'agosto', 'septiembre'], lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
  function caben(n, max) {
    const hacen = Math.ceil(n / max), fuera = n - 2 * max, todo = QUINCENAS.length, di = (a, b) => `<b>${a}</b> ${b}`, faltan = x => x === 1 ? 'puede faltar 1' : `pueden faltar ${x}`;
    if (n < 2) return di('Escribe al menos dos nombres.', '');
    if (hacen > todo) return di(`Sois ${n} y de junio a septiembre caben ${todo * max}.`, Math.ceil(n / todo) > 6 ? 'Alguien tendrá que irse en otra época del año.' : `Para que todos tengáis una quincena, tienen que poder faltar ${Math.ceil(n / todo)} a la vez.`);
    if (hacen === 1) return di('En agosto cabéis todos.', `Sois ${n} y ${faltan(max)} a la vez: podéis iros todos la misma quincena, sin turnos.`);
    if (hacen === 2) return di('En agosto cabéis todos.', `Sois ${n} y ${faltan(max)} a la vez: os repartís entre las dos quincenas.`);
    const meses = MES.filter(m => QUINCENAS.slice(2, hacen).some(q => q[1] === m));
    return di(`Sois ${n} y en agosto caben ${2 * max}.`, `Con una quincena cada uno, ${fuera === 1 ? 'el otro se va' : `los otros ${fuera} se van`} en ${lista(meses)}. Para caber todos en agosto, tendrían que poder faltar ${Math.ceil(n / 2)} a la vez.`);
  }
  const repetidos = ns => { const k = ns.map(x => x.toLowerCase()); return ns.filter((x, i) => k.indexOf(k[i]) === i && k.lastIndexOf(k[i]) !== i); };
  const texto = (ns, max) => reparto(ns, max).map((a, k) => `Verano ${ANIOS[k]}\n` + a.map((f, q) => `${QUINCENAS[q].join(' ')}: ${f.map(i => ns[i]).join(', ')}`).join('\n')).join('\n\n');
  if (typeof module !== 'undefined') { module.exports = { reparto, tabla, lee, texto, caben, repetidos, QUINCENAS }; return; }

  const $ = s => document.querySelector(s), n = $('#nombres'), m = $('#tope'), caja = $('#turnos'), nota = $('#turnos-n'), botones = [$('#copiar'), $('#imprimir')];
  function pinta() {
    const ns = lee(n.value), max = +m.value, mal = ns.length < 2 || Math.ceil(ns.length / max) > QUINCENAS.length, dos = repetidos(ns);
    botones.forEach(b => { b.disabled = mal; });
    nota.textContent = dos.length ? `${lista(dos)} sale${dos.length > 1 ? 'n' : ''} más de una vez. Si son personas distintas, ponles el apellido.` : '';
    const frase = caben(ns.length, max); if ($('#caben').innerHTML !== frase) $('#caben').innerHTML = frase;
    caja.innerHTML = mal ? '' : tabla(ns, max);
  }
  n.addEventListener('input', pinta); m.addEventListener('change', pinta);
  $('#copiar').addEventListener('click', () => { const di = t => { nota.textContent = t; }; try { navigator.clipboard.writeText(texto(lee(n.value), +m.value)).then(() => di('Copiado. Pégalo en el grupo.'), () => di('Tu navegador no deja copiar. Prueba a imprimirlo.')); } catch (e) { di('Tu navegador no deja copiar. Prueba a imprimirlo.'); } });
  // Con el botón o con Ctrl+P sale la tabla. Si no hay tabla, se imprime la página.
  const prepara = () => { const hay = !botones[1].disabled; document.body.classList.toggle('con-hoja', hay); $('#hoja').innerHTML = hay ? '<h1>Turnos de verano</h1>' + tabla(lee(n.value), +m.value, true) : ''; };
  addEventListener('beforeprint', prepara); $('#imprimir').addEventListener('click', () => { prepara(); print(); });
  $('#turnos-f').addEventListener('submit', e => e.preventDefault()); pinta();
})();
