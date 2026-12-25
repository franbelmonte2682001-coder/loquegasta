// Reparto de quincenas por turnos que rotan. Lo usa la página (se puede tocar) y construir.js, que deja escrito el ejemplo.
(function () {
  const QUINCENAS = [['1–15', 'agosto'], ['16–31', 'agosto'], ['16–31', 'julio'], ['1–15', 'julio'], ['1–15', 'septiembre'], ['16–30', 'septiembre'], ['16–30', 'junio'], ['1–15', 'junio']];
  const COLORES = ['#ffd53d', '#6fd0bd', '#ff9466', '#8fbcff', '#bfe05a', '#b7a1f2', '#ffb43d', '#7fd67f', '#5fcdea', '#d6bd95'], ANIOS = [2027, 2028, 2029];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Cada año todos suben tantos puestos como personas caben en una quincena; los primeros pasan al final.
  const reparto = (ns, max) => ANIOS.map((_, k) => { const f = Array.from({ length: Math.ceil(ns.length / max) }, () => []); for (let p = 0; p < ns.length; p++) f[Math.floor(p / max)].push((p + k * max) % ns.length); return f; });
  const lee = t => t.split(/[,;\n]+/).map(x => x.trim().slice(0, 24)).filter(Boolean).slice(0, 48);
  function tabla(ns, max, liso) {
    const r = reparto(ns, max);
    return `<table class="turnos"><caption class="solo-voz">Quincena de cada persona en 2027, 2028 y 2029</caption><thead><tr><th scope="col">Quincena</th>${ANIOS.map(y => `<th scope="col">${y}</th>`).join('')}</tr></thead><tbody>${r[0].map((_, q) => `<tr><th scope="row">${QUINCENAS[q][0]} <span>${QUINCENAS[q][1]}</span></th>${r.map(a => `<td>${a[q].map(i => liso ? esc(ns[i]) : `<span class="pega" style="--c:${COLORES[i % COLORES.length]}">${esc(ns[i])}</span>`).join(liso ? ', ' : '')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  const texto = (ns, max) => reparto(ns, max).map((a, k) => `Verano ${ANIOS[k]}\n` + a.map((f, q) => `${QUINCENAS[q].join(' ')}: ${f.map(i => ns[i]).join(', ')}`).join('\n')).join('\n\n');
  if (typeof module !== 'undefined') { module.exports = { reparto, tabla, lee, texto, QUINCENAS }; return; }

  const $ = s => document.querySelector(s), n = $('#nombres'), m = $('#tope'), caja = $('#turnos'), nota = $('#turnos-n'), botones = [$('#copiar'), $('#imprimir')];
  function pinta() {
    const ns = lee(n.value), max = +m.value, hacen = Math.ceil(ns.length / max), mal = ns.length < 2 ? 'Escribe al menos dos nombres.' : hacen > QUINCENAS.length ? `Con ${ns.length} personas de ${max} en ${max} no cabéis entre junio y septiembre. Sube el máximo.` : '';
    botones.forEach(b => { b.disabled = !!mal; });
    nota.textContent = mal || (hacen === 1 ? 'Cabéis todos en la misma quincena: no hace falta turno.' : ''); if (!mal) caja.innerHTML = tabla(ns, max);
  }
  n.addEventListener('input', pinta); m.addEventListener('change', pinta);
  $('#copiar').addEventListener('click', () => { const di = t => { nota.textContent = t; }; try { navigator.clipboard.writeText(texto(lee(n.value), +m.value)).then(() => di('Copiado. Pégalo en el grupo.'), () => di('Tu navegador no deja copiar. Prueba a imprimirlo.')); } catch (e) { di('Tu navegador no deja copiar. Prueba a imprimirlo.'); } });
  $('#imprimir').addEventListener('click', () => { $('#hoja').innerHTML = '<h1>Turnos de verano</h1>' + tabla(lee(n.value), +m.value, true); print(); });
  $('#turnos-f').addEventListener('submit', e => e.preventDefault()); pinta();
})();
