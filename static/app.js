{
  const L = window.LQG, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem('lqg-' + k)) ?? d } catch { return d } };
  const guarda = (k, v) => { try { localStorage.setItem('lqg-' + k, JSON.stringify(v)) } catch {} };
  const lim = (x, a, b, d) => { x = parseFloat(String(x).replace(',', '.')); return isFinite(x) ? Math.min(b, Math.max(a, x)) : d };
  const q = new URLSearchParams(location.search);
  let precio = lim(q.get('p') ?? lee('precio', .2), .01, 2, .2);


  // Dice entre qué valores hay que escribir y avisa cuando se corrige uno.
  const avisa = (n, t) => {
    const c = n.closest('.campo'); let s = $('.aviso', c);
    if (!s) { if (!t) return; s = document.createElement('small'); s.className = 'aviso'; s.id = n.id + '-aviso'; s.setAttribute('role', 'status'); c.append(s); n.setAttribute('aria-describedby', s.id) }
    s.textContent = t; n.classList.toggle('mal', !!t);
  };
  const fuera = n => n.value !== '' && (+n.value < +n.min || +n.value > +n.max);

  // Mi lista: aparatos que la persona va sumando desde cualquier calculadora. Solo se guarda en su navegador.
  // q = kWh de luz al mes, que se cobran al precio de ahora; e = euros al mes de los que no van a la luz.
  const lista = () => { const l = lee('lista', []); return Array.isArray(l) ? l.filter(x => x && x.n && isFinite(x.q) && isFinite(x.e)) : [] };
  const costo = x => x.q * precio + x.e;
  function alListar() {
    const s = $('#lista'); if (!s) return;
    const l = lista(), kwh = l.reduce((t, x) => t + x.q, 0), tot = l.reduce((t, x) => t + costo(x), 0);
    $('#l-vacia').hidden = !!l.length; $('#l-llena').hidden = !l.length; if (!l.length) return;
    const fila = (tds, tag = 'td') => { const r = document.createElement('tr'); tds.forEach((x, i) => { const c = document.createElement(i ? 'td' : tag); if (i && i < 3) c.className = 'n'; c.append(x); r.append(c) }); return r };
    $('tbody', s).replaceChildren(...l.map(x => ({ x, c: costo(x) })).sort((a, b) => b.c - a.c).map(({ x, c }) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'quita'; b.textContent = 'Quitar'; b.setAttribute('aria-label', 'Quitar ' + x.n);
      b.addEventListener('click', () => { guarda('lista', lista().filter(y => y.n !== x.n)); alListar(); ($('.quita', s) || $('#sumar')).focus() });
      return fila([x.n, x.q ? L.num(x.q) : '–', L.eur(c), b]);
    }));
    $('tfoot', s).replaceChildren(fila(['Total', L.num(kwh), L.eur(tot), ''], 'th'));
    const fac = $('#l-kwh'), k = parseFloat(fac.value), d = k - kwh;
    $('#l-dif').textContent = !(k > 0) ? 'Así sabrás si se te escapa alguno.' : Math.abs(d) < k * .05 ? 'Cuadra: los tienes casi todos.' : d > 0 ? `Te faltan ${L.num(Math.round(d))} kWh por encontrar: ${L.eur(d * precio)} al mes.` : `Tu lista se pasa ${L.num(Math.round(-d))} kWh. Revisa las horas de los primeros.`;
  }
  if ($('#lista')) {
    const fac = $('#l-kwh'); fac.value = lee('factura', '');
    fac.addEventListener('input', () => { guarda('factura', fac.value); alListar() });
    $('#l-nada').addEventListener('click', () => { guarda('lista', []); alListar(); $('#sumar').focus() });
    alListar();
  }

  // Tablas de modelos: siguen al precio de la luz de cada uno.
  function enModelos() {
    if (!$('.modelos')) return;
    $('[data-luz]').textContent = (Math.round(precio * 1000) / 1000).toFixed(3).replace(/0$/, '').replace('.', ',') + ' €';
    $$('.modelos [data-kwh]').forEach(c => c.textContent = L.eur(c.dataset.kwh * precio).replace(/ céntimos?$/, ' cts.'));
  }
  enModelos();

  const f = $('#calc');
  if (f) {
    const mod = f.dataset.modelo, ids = $$('[data-c]', f).map(e => e.dataset.c), nums = {};
    ids.forEach(i => {
      const n = $('#n-' + i), r = $('#r-' + i); nums[i] = n;
      if (i === 'precio') n.value = precio; else if (q.has(i)) n.value = lim(q.get(i), +n.min, +n.max, n.value);
      r.value = n.value;
      r.addEventListener('input', () => { n.value = r.value; avisa(n, ''); pinta() });
      n.addEventListener('input', () => { r.value = n.value; avisa(n, fuera(n) ? `Pon un valor entre ${L.num(+n.min)} y ${L.num(+n.max)}.` : ''); pinta() });
      n.addEventListener('change', () => { const mal = fuera(n), alto = +n.value > +n.max; n.value = lim(n.value, +n.min, +n.max, n.defaultValue); r.value = n.value; avisa(n, mal ? `Lo dejamos en ${L.num(+n.value)}, el ${alto ? 'máximo' : 'mínimo'}.` : ''); n.classList.remove('mal'); pinta() });
    });
    function pinta() {
      const v = {}; ids.forEach(i => v[i] = lim(nums[i].value, +nums[i].min, +nums[i].max, +nums[i].defaultValue));
      if (v.precio && v.precio !== precio) { precio = v.precio; guarda('precio', precio); alListar(); enModelos() }
      const o = L.calcula(mod, v, precio);
      $('.tambor').textContent = L.eur(o.mes);
      $('#leido').textContent = L.eur(o.mes) + ' al mes';
      $('#o-uni').textContent = L.eur(o.uni); $('#o-ano').textContent = L.eur(o.ano);
      $('#o-q').textContent = L.num(o.q) + ' ' + (L.UNI[mod] || 'kWh') + ' al mes';
    }
    pinta();
    const pon = (i, x) => { nums[i].value = x; nums[i].dispatchEvent(new Event('input')); nums[i].dispatchEvent(new Event('change')) };
    const el = $('#elige');
    if (el) el.addEventListener('change', () => {
      const o = el.selectedOptions[0]; if (!o.dataset.d) return;
      const d = JSON.parse(o.dataset.d); for (const k in d) if (nums[k]) pon(k, d[k]);
      const a = document.createElement('a'); a.href = '../' + o.value; a.textContent = 'Ver su página';
      $('#elige-ver').replaceChildren('Son valores de ejemplo: cámbialos por los tuyos. ', a, '.');
    });
    // Desde la ficha de un aparato se llega con sus vatios ya puestos: /calculadora/#de-calefactor
    const deFicha = () => { const o = el && location.hash.startsWith('#de-') && [...el.options].find(o => o.value === `aparatos/${location.hash.slice(4)}/`); if (o) { el.value = o.value; el.dispatchEvent(new Event('change')) } };
    addEventListener('hashchange', deFicha); deFicha();
    const cg = $('#cgas');
    if (cg) {
      const g = k => { const i = $('#g-' + k); return lim(i.value, +i.min, +i.max, +i.defaultValue) }, kwh = () => (g('b') - g('a')) * g('f') / g('m') * 60;
      const p = () => {
        const x = kwh(), mal = !(x > 0) || x > 60;
        $('#g-res').textContent = !(x > 0) ? 'La segunda lectura tiene que ser mayor.' : mal ? 'Sale demasiado: repasa las lecturas.' : `Gasta ${L.eur(x * +nums.pg.value)} por hora.`;
        $('#g-kwh').textContent = mal ? '' : L.num(x) + ' kWh de gas cada hora'; $('#g-usa').disabled = mal;
      };
      cg.addEventListener('input', p); nums.pg.addEventListener('input', p); p();
      $('#g-usa').addEventListener('click', () => { pon('kw', +(kwh() * nums.ren.value / 100).toFixed(1)); f.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) });
    }
    const ca = $('#cambia');
    if (ca) {
      const v = k => { const i = $('#v-' + k); return lim(i.value, +i.min, +i.max, +i.defaultValue) };
      const p = () => {
        const a = v('a'), b = v('b'), e = v('e'), ah = (a - b) * precio, n = e / ah;
        $('#v-res').textContent = ah <= 0 ? 'El nuevo no gasta menos: no lo cambies por la luz.' : n > 15 ? 'Por la luz no compensa: más de 15 años.' : n < 1 ? 'Lo recuperas en menos de un año.' : `Tardas ${L.num(Math.round(n * 2) / 2)} ${n < 1.25 ? 'año' : 'años'} en recuperarlo.`;
        $('#v-det').textContent = `${ah > 0 ? `Ahorras ${L.eur(ah)} de luz al año. ` : ''}Si desenchufas el viejo y no compras otro, ahorras ${L.eur(a * precio)}.`;
      };
      ca.addEventListener('input', p); nums.precio.addEventListener('input', p); p();
    }
    const ci = $('#cinta');
    if (ci) {
      const km = $('#k-k'), d = () => { const [v, w] = $('#k-r').value.split(',').map(Number), k = lim(km.value, +km.min, +km.max, 5); return { k, w, min: k / v * 60 } };
      const p = () => { const { k, w, min } = d(); $('#k-res').textContent = `${L.num(k)} km cuestan ${L.eur(w / 1000 * min / 60 * precio)}.`; $('#k-min').textContent = `${L.num(Math.round(min))} minutos a ${L.num(w)} W` };
      ci.addEventListener('input', p); km.addEventListener('change', () => km.value = d().k); nums.precio.addEventListener('input', p); p();
      $('#k-usa').addEventListener('click', () => { const { w, min } = d(); pon('w', w); pon('min', Math.min(240, Math.round(min))); f.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) });
    }
    const cv = $('#conv');
    if (cv) {
      const [V, I, W] = ['v', 'a', 'w'].map(k => $('#c-' + k)), n = x => Math.max(0, parseFloat(x.value) || 0), r = x => +x.toFixed(2);
      [V, I].forEach(x => x.addEventListener('input', () => W.value = r(n(V) * n(I))));
      W.addEventListener('input', () => { if (n(V)) I.value = r(n(W) / n(V)) });
      $('#c-usa').addEventListener('click', () => { if (el && el.value) { el.value = ''; $('#elige-ver').textContent = ''; ['f', 'h', 'd', 'm'].forEach(k => pon(k, nums[k].defaultValue)) } pon('w', n(W)); f.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) });
    }
    $$('[data-usa]').forEach(b => b.addEventListener('click', () => {
      const d = JSON.parse(b.dataset.usa); for (const k in d) if (nums[k]) pon(k, d[k]);
      f.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
    const su = $('#sumar');
    if (su) su.addEventListener('click', () => {
      const v = {}; ids.forEach(i => v[i] = lim(nums[i].value, +nums[i].min, +nums[i].max, +nums[i].defaultValue));
      const o = L.calcula(mod, v, precio), luz = !['gas', 'gasoil', 'pellet', 'butano'].includes(mod);
      const n = su.dataset.n || (el && el.value ? el.selectedOptions[0].textContent : 'Aparato de ' + L.num(v.w) + ' W');
      const l = lista(), x = { n, q: luz ? o.q : 0, e: luz ? 0 : o.mes, m: o.meses }, i = l.findIndex(y => y.n === n);
      if (i < 0) l.push(x); else l[i] = x;
      guarda('lista', l); alListar();
      const t = l.reduce((s, y) => s + costo(y), 0), s = $('#sumado'), k = document.createElement('a');
      k.href = ($('#lista') ? '' : '../../calculadora/' + (location.protocol === 'file:' ? 'index.html' : '')) + '#lista'; k.textContent = 'Ver mi lista';
      s.replaceChildren(l.length > 1 ? `Llevas ${l.length} aparatos: ${L.eur(t)} al mes. ` : 'Apuntado. Ve a otro aparato y súmalo también. ', k); s.hidden = false;
    });
    // De los precios de la factura, sin impuestos, a uno solo con impuesto eléctrico e IVA.
    const fa = $('#fac');
    if (fa) {
      const ps = $$('[data-p]', fa), ks = $$('[data-k]', fa), bo = $('#fac-u'); let x = 0;
      const saca = () => {
        const f = ps.map((p, i) => [parseFloat(p.value) || 0, parseFloat(ks[i].value) || 0]).filter(r => r[0] > 0), k = f.reduce((t, r) => t + r[1], 0);
        const falta = f.length > 1 && f.some(r => !r[1]);
        x = !f.length || falta ? 0 : (f.length > 1 ? f.reduce((t, r) => t + r[0] * r[1], 0) / k : f[0][0]) * 1.0511269632 * 1.21;
        $('#fac-r').textContent = x ? x.toFixed(3).replace('.', ',') + ' €' : falta ? '… pon los kWh de cada precio' : '…'; bo.disabled = !x; bo.textContent = 'Usar este precio en toda la web';
      };
      fa.addEventListener('input', saca); saca();
      bo.addEventListener('click', () => { pon('precio', +x.toFixed(4)); bo.textContent = 'Hecho: ya lo usan todas las cuentas' });
    }
    $('#copia').addEventListener('click', async e => {
      const u = new URL(location.href); u.search = ''; ids.forEach(i => u.searchParams.set(i === 'precio' ? 'p' : i, nums[i].value));
      try { await navigator.clipboard.writeText(u.href); e.target.textContent = 'Enlace copiado' } catch { e.target.textContent = 'No se ha podido copiar' }
    });
  }

  // Buscador de la portada: el precio sale en la propia lista.
  const que = $('#que');
  if (que) {
    const D = JSON.parse($('#que-d').textContent), ul = $('#que-r'), no = $('#que-no');
    const n = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), limpia = s => ' ' + n(s).replace(/[^a-z0-9.]+/g, ' ').replace(/\bgastan?\b/g, ''), T = D.map(x => [limpia(x.n).trim(), limpia(x.n + ' ' + x.b)]);
    const fin = location.protocol === 'file:' ? 'index.html' : '';
    const p = () => {
      const t = n(que.value.trim()).split(/\s+/).filter(x => x && !['cuanto', 'gasta', 'consume', 'que', 'mas', 'menos', 'un', 'una', 'el', 'la', 'de', 'o', 'u', 'y', 'en'].includes(x)).map(x => x.length > 4 ? x.replace(/(es|s)$/, '') : x);
      const h = !t.length ? [] : D.map((x, i) => [x, t.every(k => T[i][1].includes(' ' + k)) ? (x.q || x.e ? 0 : 4) + (T[i][0].startsWith(t[0]) ? 0 : T[i][0].includes(t[0]) ? 1 : 2) : 99]).filter(x => x[1] < 99).sort((a, b) => a[1] - b[1]).slice(0, 7);
      ul.replaceChildren(...h.map(([x]) => { const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span'); a.href = x.r + fin; s.textContent = x.n; a.append(s); if (x.q || x.e) { const b = document.createElement('b'); b.textContent = L.eur(x.q ? x.q * precio : x.e) + ' al mes'; a.append(b) } li.append(a); return li }));
      ul.hidden = !h.length; no.hidden = !t.length || !!h.length;
    };
    que.addEventListener('input', p); p();
    que.addEventListener('keydown', e => { const a = $('a', ul); if (e.key === 'Enter' && a) location.href = a.href });
  }

  // Elige dos aparatos: cuál cuesta más al mes.
  const vs = $('#versus');
  if (vs) {
    const G = JSON.parse(vs.dataset.g), [a, b] = $$('select', vs), l = $('#vs-l'), raiz = l.href.replace(/(comparar\/[^/]+|aparatos\/[^/]+)\/(index\.html)?$/, ''), fin = /index\.html$/.test(l.href) ? 'index.html' : '';
    const p = () => {
      const [x, y] = [a, b].map(s => { const o = s.selectedOptions[0], d = o.dataset; return { s: s.value, el: d.el, r: d.r, v: d.q ? d.q * precio : +d.e } }), [c, m] = x.v >= y.v ? [x, y] : [y, x], g = G[[x.s, y.s].sort().join('|')];
      const pl = /^(las|los) /.test(c.el), igual = x.s === y.s;
      $('#vs-t').textContent = igual ? 'Elige dos distintos' : c.v < m.v * 1.05 ? 'Casi lo mismo' : `Gasta${pl ? 'n' : ''} más ${c.el}`;
      $('#vs-p').textContent = igual ? '' : `${L.eur(c.v)} al mes, frente a ${L.eur(m.v)}, con un uso normal.`;
      l.href = raiz + (g ? `comparar/${g[0]}/` : c.r) + fin; l.textContent = g ? 'Hacer la cuenta con mis horas' : 'Ver la cuenta'; l.parentNode.hidden = igual;
    };
    vs.addEventListener('change', p); p();
  }

  // Un enlace a algo plegado lo abre.
  const abre = () => { const e = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), d = e && (e.closest('details') || $('details', e)); if (d) { d.open = true; e.scrollIntoView() } };
  addEventListener('hashchange', abre); abre();

  // El precio de la luz se escribe una vez: la calculadora de dos y las barras se avisan.
  const alCambiar = [], ponPrecio = (x, yo) => { precio = x; guarda('precio', x); enModelos(); alCambiar.forEach(f => f(yo)) };
  const du = $('#duo');
  if (du) {
    const [na, nb, v] = JSON.parse(du.dataset.n), com = $$('.comun input', du), lados = $$('fieldset', du), pr = $('#d-precio');
    const lee1 = (l, i) => { l[i.dataset.k] = lim(i.value, +i.min, +i.max, +i.defaultValue); return l };
    const p = yo => {
      if (pr && yo !== pr) pr.value = precio;
      const c = com.reduce(lee1, {}), [a, b] = lados.map(f => ({ ...c, ...JSON.parse(f.dataset.x), ...$$('input', f).reduce(lee1, {}) }));
      const o = L.frente(lados[0].dataset.m, a, lados[1].dataset.m, b, precio);
      lados.forEach(f => { const s = $('output', f), l = f.dataset.l; s.textContent = L.eur(o[l]); s.className = o.gana && o.gana !== l ? 'b' : '' });
      $('#d-gana').textContent = L.veredicto(o, na, nb, v); $('#d-emp').textContent = L.empatan(o);
    };
    du.addEventListener('input', e => { const x = parseFloat(e.target.value); if (e.target === pr) { if (x >= .01 && x <= 2) ponPrecio(x, pr) } else p() });
    // Un plato de ejemplo pone sus minutos y su fuerza; si luego se cambian a mano, pasa a «Otra cosa».
    const pla = $('#d-plato');
    if (pla) {
      pla.addEventListener('change', () => { if (!pla.value) return; JSON.parse(pla.value).forEach(([m, f], i) => { $('[data-k=min]', lados[i]).value = m; $('[data-k=f]', lados[i]).value = f }); p() });
      lados.forEach(l => l.addEventListener('input', e => { if (e.target.dataset.k !== 'w') pla.value = '' }));
    }
    du.addEventListener('change', e => { const i = e.target; if (i === pla) return; if (i === pr) i.value = precio; else { i.value = lim(i.value, +i.min, +i.max, +i.defaultValue); p() } });
    alCambiar.push(p); p();
  }

  const ap = $('#apagar');
  if (ap) {
    const v = k => { const i = $('#e-' + k); return lim(i.value, +i.min, +i.max, +i.defaultValue) }, pr = $('#e-p'), PC = JSON.parse(ap.dataset.p);
    const p = yo => {
      if (yo !== pr) pr.value = precio;
      const t = v('t'), o = { t, ext: v('x'), g: +$('#e-g').value }, c = $('#e-c').value, h = v('h');
      const kwh = c === 'gas' ? L.calor.gas(PC.gas, .9) : c === 'gasoil' ? L.calor.gasoil(PC.gasoil, .85) : precio;
      const m = [L.casa(0, 0, o), L.casa(h, Math.min(t, v('b')), o), L.casa(h, 0, o)].map(x => x * 30 * kwh), min = Math.min(...m);
      $$('output', ap).forEach((e, i) => { e.textContent = L.eur(m[i]); e.className = m[i] > min + .005 ? 'b' : '' });
      $('#e-gana').textContent = `Si la apagas, ahorras ${L.eur(m[0] - m[2])} al mes.`;
      pr.closest('.cd').hidden = c !== 'radiador';
    };
    ap.addEventListener('input', e => { const x = parseFloat(pr.value); if (e.target === pr) { if (x >= .01 && x <= 2) ponPrecio(x, pr) } else p() });
    ap.addEventListener('change', e => { const i = e.target; if (i === pr) i.value = precio; else if (i.min) { i.value = lim(i.value, +i.min, +i.max, +i.defaultValue); p() } });
    alCambiar.push(p); p();
  }

  // Placas solares: el presupuesto se calcula solo hasta que se escribe uno.
  const so = $('#solar');
  if (so) {
    const B = JSON.parse(so.dataset.b), z = k => { const i = $('#s-' + k); return lim(i.value, +i.min, +i.max, +i.defaultValue) }, pr = $('#s-p'), pe = $('#s-e');
    let mio = false;
    const p = yo => {
      if (yo !== pr) pr.value = precio;
      const c = z('c') + $$('.mc-ap input:checked', so).reduce((t, i) => t + +i.value, 0), y = +$('#s-y').value, t = +$('#s-t').value;
      const o = L.solar({ c, y, t, a: +$('#s-a').value, ...B, exc: z('x'), ...(mio ? { coste: z('e') } : {}) }, precio);
      if (!mio && yo !== pe) pe.value = o.coste;
      $('#s-n').textContent = o.n + (o.n === 1 ? ' placa' : ' placas'); $('#s-m').textContent = `De 450 W. Ocupan unos ${o.n * 2} m² de tejado.`;
      $('#s-k').textContent = L.eur(o.coste); $('#s-h').textContent = L.eur(o.ahorro); $('#s-z').textContent = o.anos > 25 ? 'más de 25 años' : o.anos < 1.25 ? '1 año o menos' : L.num(Math.round(o.anos * 2) / 2) + ' años';
      $('#s-d').textContent = $('#s-y').selectedOptions[0].text; $$('#s-l [data-q]').forEach(d => d.textContent = L.num(Math.round(d.dataset.q / (y * t * B.kwp) * 10) / 10));
    };
    so.addEventListener('input', e => { const x = parseFloat(pr.value); if (e.target === pe) mio = pe.value !== ''; if (e.target === pr) { if (x >= .01 && x <= 2) ponPrecio(x, pr) } else p(e.target) });
    so.addEventListener('change', e => { const i = e.target; if (i === pr) i.value = precio; else if (i.type === 'number') { if (i !== pe || mio) i.value = lim(i.value, +i.min, +i.max, +i.defaultValue); p() } });
    alCambiar.push(p); p();
  }

  // ¿Apago la luz o la dejo? Al cambiar el tipo se ponen sus datos de ejemplo.
  const zl = $('#apaga-luz');
  if (zl) {
    const B = JSON.parse(zl.dataset.b), z = k => { const i = $('#z-' + k); return lim(i.value, +i.min, +i.max, +i.defaultValue) }, pr = $('#z-p'), ti = $('#z-t');
    const p = yo => {
      if (yo !== pr) pr.value = precio;
      const o = L.bombilla({ w: z('w'), e: z('e'), c: z('c'), h: z('h') }, precio), f = z('f'), si = f > o.min, a = 365 * z('v') * z('n') * (o.hora * f / 60 - o.enc);
      const m = o.min < 1 ? 'menos de 1 minuto' : L.num(Math.round(o.min * 2) / 2) + (Math.round(o.min * 2) === 2 ? ' minuto' : ' minutos');
      $('#z-que').textContent = si ? 'Apágala' : 'Déjala';
      $('#z-por b').textContent = m; $('#z-ano').textContent = L.eur(Math.abs(a));
    };
    const tipo = () => { ['w', 'e', 'c', 'h'].forEach((k, i) => $('#z-' + k).value = B[ti.value][i + 1]) };
    zl.addEventListener('input', e => { const x = parseFloat(pr.value); if (e.target === ti) { tipo(); p() } else if (e.target === pr) { if (x >= .01 && x <= 2) ponPrecio(x, pr) } else p() });
    zl.addEventListener('change', e => { const i = e.target; if (i === pr) i.value = precio; else if (i.min) { i.value = lim(i.value, +i.min, +i.max, +i.defaultValue); p() } });
    alCambiar.push(p); tipo(); p();
  }

  const ba = $('#barras');
  if (ba) {
    const v = JSON.parse(ba.dataset.v), pr = $('#b-precio'), filas = $$('.barra', ba);
    const p = yo => {
      if (pr && yo !== pr) pr.value = precio;
      const c = v.map(([k, fijo]) => k * precio + fijo), m = Math.max(...c);
      filas.forEach((r, i) => { const t = L.num(c[i] * 100); $('i', r).style.width = (c[i] / m * 100).toFixed(1) + '%'; $('b', r).textContent = c[i] < 1 ? t + (t === '1' ? ' ct.' : ' cts.') : L.eur(c[i]) });
      $('#b-nota').textContent = precio === .2 ? '' : 'Lo de arriba está calculado a 0,20 €.';
    };
    alCambiar.push(p); p();
    if (pr) pr.addEventListener('input', () => { const x = parseFloat(pr.value); if (x >= .01 && x <= 2) ponPrecio(x, pr) });
    if (pr) pr.addEventListener('change', () => pr.value = precio);
  }

  const fr = $('#frig');
  if (fr) {
    const p = () => {
      const v = i => lim($('#' + i).value, 0, 500, 0), m3 = v('f-m2') * v('f-alto');
      const fg = m3 * 40 * (1 + ($('#f-sol').checked ? .1 : 0) + ($('#f-atico').checked ? .15 : 0) + ($('#f-cocina').checked ? .1 : 0));
      $('#f-gasta').search = '?fg=' + Math.min(9000, Math.max(1000, Math.round(fg / 250) * 250));
      $('#o-fg').textContent = L.num(Math.round(fg / 50) * 50); $('#o-kw').textContent = L.num(fg / L.FG); $('#o-btu').textContent = L.num(Math.round(fg / L.FG * 3412.14 / 100) * 100);
    };
    fr.addEventListener('input', p); p();
    const cv = { fg: L.FG, kw: 1, btu: 3412.14 };
    Object.keys(cv).forEach(k => $('#c-' + k).addEventListener('input', e => { const kw = parseFloat(e.target.value) / cv[k]; if (isFinite(kw)) Object.keys(cv).forEach(j => { if (j !== k) $('#c-' + j).value = +(kw * cv[j]).toFixed(j === 'kw' ? 2 : 0) }) }));
  }

  // Qué gasta más en mi casa: se marca lo que hay y las barras se ordenan solas.
  const mc = $('#micasa');
  if (mc) {
    const D = JSON.parse($('#mc-d').textContent), ol = $('#mc-l'), ep = $('#mc-e'), pr = $('#mc-p'), cj = $$('.mc-ap input'), g = lee('casa', null);
    const mes = new Date().getMonth(), fila = {}, uso = Object.fromEntries(D.map(a => [a.s, a.x]));
    const raiz = $('a', ol).getAttribute('href').replace(/aparatos\/.*/, 'aparatos/'), idx = /index\.html$/.test($('a', ol).getAttribute('href')) ? 'index.html' : '';
    let mia = !!(g && Array.isArray(g.s));
    if (mia) { cj.forEach(c => c.checked = g.s.includes(c.value)); Object.keys(uso).forEach(k => { if (g.u && isFinite(g.u[k]) && g.u[k] !== null) uso[k] = +g.u[k] }) }
    ep.value = mes > 3 && mes < 9 ? 'v' : 'i'; pr.value = precio;
    const baja = t => t[0].toLowerCase() + t.slice(1);
    const hazFila = a => {
      const li = document.createElement('li'), n = document.createElement('a'), b = document.createElement('b'), u = document.createElement('span'), i = document.createElement('i');
      n.href = raiz + a.s + '/' + idx; n.textContent = a.n; u.className = 'uso';
      if (a.u) {
        const c = document.createElement('input'); Object.assign(c, { type: 'number', inputMode: 'decimal', min: 0, max: a.t, step: 'any', value: uso[a.s] }); c.setAttribute('aria-label', a.n + ': ' + a.u);
        c.addEventListener('input', () => { uso[a.s] = lim(c.value, 0, a.t, 0); mia = true; pinta(false) });
        c.addEventListener('change', () => { c.value = uso[a.s]; setTimeout(() => { const x = document.activeElement; pinta(true); if (ol.contains(x)) x.focus() }) });
        u.append(c, ' ' + a.u);
      } else u.textContent = 'día y noche';
      li.append(n, b, u, i); return { li, b, i };
    };
    // mueve: al escribir no se cambia el orden, para que la casilla no salte bajo el dedo; se ordena al terminar.
    function pinta(mueve) {
      const si = new Set(cj.filter(c => c.checked).map(c => c.value));
      const l = D.filter(a => si.has(a.s) && (!a.e || a.e === ep.value)).map(a => ({ a, q: a.f + a.k * (uso[a.s] || 0) })).sort((x, y) => y.q - x.q);
      const t = l.reduce((x, y) => x + y.q, 0), m = l.length ? l[0].q : 0;
      l.forEach(({ a, q }) => { const f = fila[a.s] ||= hazFila(a); f.b.textContent = L.eur(q * precio).replace('menos de una décima de céntimo', '0 cts.').replace(/ céntimos?$/, ' cts.'); f.i.style.width = (m ? q / m * 100 : 0).toFixed(1) + '%' });
      if (mueve) ol.replaceChildren(...l.map(x => fila[x.a.s].li));
      $('#mc-t').textContent = L.eur(t * precio); $('#mc-k').textContent = L.num(Math.round(t));
      const pct = n => Math.round(l.slice(0, n).reduce((x, y) => x + y.q, 0) / t * 100), casa = mia ? 'En tu casa' : 'En esta casa de ejemplo';
      $('#mc-f').textContent = !t ? 'Marca los aparatos que tienes y los ordenamos del que más gasta al que menos.' : l.length > 3 ? `${casa}, tres aparatos se llevan el ${pct(3)} % de la luz: ${baja(l[0].a.n)}, ${baja(l[1].a.n)} y ${baja(l[2].a.n)}.` : `Lo que más gasta: ${baja(l[0].a.n)}, el ${pct(1)} % de lo que has marcado.`;
      if (mia) guarda('casa', { s: [...si], u: Object.fromEntries(D.filter(a => a.u && uso[a.s] !== a.x).map(a => [a.s, uso[a.s]])) });
    }
    cj.forEach(c => c.addEventListener('change', () => { const a = D.find(y => y.s === c.value); mia = true; if (c.checked && a.e) ep.value = a.e; pinta(true) }));
    ep.addEventListener('change', () => pinta(true));
    pr.addEventListener('input', () => { precio = lim(pr.value, .01, 2, .2); guarda('precio', precio); pinta(false) });
    pr.addEventListener('change', () => { pr.value = precio });
    $('#mc-0').addEventListener('click', () => { mia = true; cj.forEach(c => c.checked = false); D.forEach(a => { uso[a.s] = a.x; delete fila[a.s] }); pinta(true); cj[0].focus() });
    pinta(true);
  }

  const po = $('#pot');
  if (po) {
    const p = () => {
      const t = $$('input[type=checkbox]:checked', po).reduce((a, x) => a + +x.value, 0) / 1000, c = +$('#p-con').value;
      $('#o-pot').textContent = L.num(t) + ' kW'; $('#o-jui').textContent = t > c ? 'Te pasas: es fácil que salte.' : t > c * .85 ? 'Vas muy justo.' : 'Cabe sin problema.';
      const b = $('#b-pot'); b.style.width = Math.min(100, t / c * 100) + '%'; b.style.background = t > c ? '#d0121b' : '';
    };
    po.addEventListener('change', p); p();
  }

  const ca = $('#cal');
  if (ca) {
    const p = () => {
      const kwh = lim($('#h-kwh').value, 1, 50000, 600), fs = $$('[data-e]', ca).map(r => {
        const [a, b] = $$('input', r), pr = lim(a.value, .001, 100, +a.defaultValue), re = b ? lim(b.value, +b.min, +b.max, +b.defaultValue) : 1;
        return [r.dataset.t, L.calor[r.dataset.e](pr, r.dataset.e === 'bomba' ? re : re / 100)];
      }).sort((x, y) => x[1] - y[1]), m = fs[fs.length - 1][1];
      $('#h-res').innerHTML = fs.map(([t, v], i) => `<div class="barra calor${i ? '' : ' yo'}"><span>${t}</span><i style="width:${(v / m * 100).toFixed(1)}%"></i><b>${L.eur(v * kwh)}</b></div>`).join('');
      $('#h-gana').textContent = `Con estos precios gana: ${fs[0][0].toLowerCase()}.`;
    };
    ca.addEventListener('input', p); p();
  }

  const bat = $('#bat');
  if (bat) {
    const M = JSON.parse(bat.dataset.m), cajas = $$('.pal', bat), otro = $('#e-otro'), est = lee('bat', null), kg = v => L.num(v) + ' kg';
    if (est) cajas.forEach(c => c.checked = est.includes(c.id));
    // [texto, valor, gana el mayor (1), el menor (-1) o ninguno (0)]
    const DATO = { h: (e, h) => [h == null ? (cajas.some(c => c.checked) || +otro.value ? 'No puede' : '–') : L.dura(h), h || 0, 1], wh: e => [L.num(e.wh) + ' Wh', e.wh, 1], w: e => [L.num(e.w) + ' W', e.w, 1], kg: e => [kg(e.kg), e.kg, -1], ci: e => [L.num(e.ci) + (e.cp ? ' (al ' + e.cp + ' %)' : ''), e.ci, 1], eu: e => [L.eur(e.wh / 1000 / .85 * precio), 0, 0] };
    const p = () => {
      let w = lim(otro.value, 0, 10000, 0), m = w;
      cajas.forEach(c => { c.closest('li').classList.toggle('on', c.checked); if (c.checked) { w += +c.dataset.w; m += +c.dataset.m } });
      const nev = $('#e-nevera').checked, h = Object.fromEntries(M.map(e => [e.s, !w || m > e.w ? null : L.horas(e.wh, w)])), tope = L.horas(M[M.length - 1].wh, w);
      $('#e-tit').textContent = w ? L.num(w) + ' W entre todo' : 'Marca algún aparato';
      $$('li', $('#e-lista')).forEach((li, i) => {
        const e = M[i], x = h[e.s], no = !!w && x == null;
        li.classList.toggle('no', no); $('i', li).style.width = x == null ? 0 : (x / tope * 100).toFixed(1) + '%';
        $('b', li).textContent = x == null ? (w ? 'No puede' : '') : L.dura(x);
        $('em', li).textContent = no ? `Pides ${L.num(m)} W de golpe` : nev && e.w < 600 ? 'Puede no arrancar la nevera' : '';
      });
      // La respuesta: la más ligera que puede con todo y llega a las horas pedidas.
      const pide = +$('#e-horas').value, cual = w ? M.filter(e => h[e.s] != null && h[e.s] >= pide && !(nev && e.w < 600)).sort((x, y) => x.kg - y.kg)[0] : 0;
      $('#e-pre').textContent = cual ? 'La más ligera que te vale' : w ? 'Con lo que has marcado' : 'Para empezar';
      $('#e-cual').textContent = cual ? cual.n : w ? 'Ninguna de las 10 llega' : 'Marca algún aparato';
      $('#e-dato').textContent = cual ? `Aguanta ${L.dura(h[cual.s])} y pesa ${kg(cual.kg)}.` : w ? 'Quita algún aparato o pide menos horas.' : '';
      const a = M.find(e => e.s === $('#e-a').value), b = M.find(e => e.s === $('#e-b').value);
      $$('tbody tr', $('#e-contra')).forEach(r => {
        const x = DATO[r.dataset.k](a, h[a.s]), y = DATO[r.dataset.k](b, h[b.s]), g = (x[1] - y[1]) * x[2];
        [[x, g > 0], [y, g < 0]].forEach(([d, gana], i) => { const c = r.cells[i + 1]; c.textContent = d[0]; c.classList.toggle('gana', gana) });
      });
    };
    bat.addEventListener('change', () => { guarda('bat', cajas.filter(c => c.checked).map(c => c.id)); p() });
    otro.addEventListener('input', p); $('#e-horas').addEventListener('change', p); $('#e-contra').addEventListener('change', p); p();
  }

  const b = $('#busca');
  if (b) b.addEventListener('input', () => {
    const n = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), t = n(b.value); let h = 0;
    $$('.lista li').forEach(l => { const ok = n(l.textContent + ' ' + (l.dataset.b || '')).includes(t); l.hidden = !ok; l.style.display = ok ? '' : 'none'; h += ok });
    $$('.grupo').forEach(g => g.hidden = !$$('li', g).some(l => !l.hidden)); $('#nada').hidden = h > 0;
  });

  // Quien nos lee desde América no paga en euros: se le ofrece la calculadora en su moneda.
  const mo = $('#moneda'), sitio = $('.duelo, .calc');
  if (mo && sitio && !$('#mon')) try {
    if (/^America\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) {
      const p = document.createElement('p'), a = document.createElement('a'); p.className = 'w sigue'; a.href = mo.href; a.textContent = '¿No pagas en euros? Haz la cuenta en tu moneda'; p.append(a); (sitio.closest('.cab') || sitio).after(p);
    }
  } catch {}
}
