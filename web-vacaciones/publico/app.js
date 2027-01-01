'use strict';
{
// ---------- ajustes que pone construir.js en cada página ----------
// vista: portada, jefe, persona o lectura · pago: si ya se cobra a los equipos grandes
const CONF = JSON.parse(document.getElementById('conf').textContent);

// ---------- fechas: cada día es un número, 0 = 1 de enero ----------
const ANIOS = [2027, 2028], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], SEMANA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const COLORES = ['#ffd53d', '#6fd0bd', '#ff9466', '#8fbcff', '#bfe05a', '#b7a1f2', '#ffb43d', '#7fd67f', '#5fcdea', '#d6bd95'];
const dos = n => String(n).padStart(2, '0');
const CAL = {};
function cal(y) {
  if (CAL[y]) return CAL[y];
  const n = y % 4 ? 365 : 366;
  const D = Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(y, 0, 1 + i));
    return { i, m: d.getUTCMonth(), d: d.getUTCDate(), w: (d.getUTCDay() + 6) % 7, md: dos(d.getUTCMonth() + 1) + '-' + dos(d.getUTCDate()) };
  });
  return CAL[y] = { D, n, num: Object.fromEntries(D.map(x => [x.md, x.i])) };
}
let ANIO, DIAS, NUM, TOPE;
function ponAnio(y) { ANIO = y; const c = cal(y); DIAS = c.D; NUM = c.num; TOPE = c.n; }
ponAnio(ANIOS[0]);
// Festivos iguales en toda España, para el año del que aún no hay calendario oficial. Viernes Santo sale del cálculo de la Pascua.
function nacionales(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const v = new Date(Date.UTC(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, (h + l - 7 * m + 114) % 31 + 1 - 2));
  return { '01-01': 'Año Nuevo', '01-06': 'Epifanía del Señor', [dos(v.getUTCMonth() + 1) + '-' + dos(v.getUTCDate())]: 'Viernes Santo', '05-01': 'Fiesta del Trabajo', '08-15': 'Asunción de la Virgen', '10-12': 'Fiesta Nacional de España', '11-01': 'Todos los Santos', '12-06': 'Día de la Constitución Española', '12-08': 'Inmaculada Concepción', '12-25': 'Natividad del Señor' };
}
const delMes = m => DIAS.filter(x => x.m === m);
const rango = (a, b) => {
  const x = DIAS[a], y = DIAS[b];
  if (a === b) return `el ${x.d} de ${MESES[x.m]}`;
  return x.m === y.m ? `del ${x.d} al ${y.d} de ${MESES[x.m]}` : `del ${x.d} de ${MESES[x.m]} al ${y.d} de ${MESES[y.m]}`;
};
const mayus = s => s[0].toUpperCase() + s.slice(1);
const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const y = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + (/^h?i(?!e)/.test(norm(xs[xs.length - 1])) ? ' e ' : ' y ') + xs[xs.length - 1];
// Hoy, como número de día del año que se mira: -1 si aún no ha llegado y TOPE si ya pasó.
const hoy = () => { const h = new Date(), a = h.getFullYear(); return a < ANIO ? -1 : a > ANIO ? TOPE : NUM[dos(h.getMonth() + 1) + '-' + dos(h.getDate())]; };
const mesInicial = () => Math.max(7, (DIAS[hoy()] || { m: 0 }).m);
const sello10 = () => { const h = new Date(); return `${h.getFullYear()}-${dos(h.getMonth() + 1)}-${dos(h.getDate())}`; };
const diaDe = f => `${+f.slice(8)} de ${MESES[f.slice(5, 7) - 1]}`;

// ---------- utilidades ----------
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const nuevoId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => (b % 36).toString(36)).join('');
const LLAVE = 'vacaciones-equipo';
const tienda = (d => ({
  lee(k) { try { return JSON.parse(d.getItem(LLAVE + k)); } catch { return null; } },
  pon(k, v) { try { d.setItem(LLAVE + k, JSON.stringify(v)); return true; } catch { return false; } },
  quita(k) { try { d.removeItem(LLAVE + k); } catch { /* nada que quitar */ } },
}))((() => { try { return localStorage; } catch { return null; } })());

// ---------- calendario ----------
// S: { v, y: año, id, n: empresa, lugar, f: {fecha: festivo}, w: días que se abre (0 = lunes), c: 'l' laborables | 'n' naturales, max, t: personas, p: periodos, r: cambios hechos, nuevo: aún se está preparando, ej: ejemplo }
// periodo.g: lo pidió por el enlace del grupo, donde cada uno dice quién es
// persona: { i, n, d: días al año, l: días de la semana que libra además de los que se cierra, av: respuesta sin mandar, no: periodos rechazados, mv: día en que se le mandó el enlace, re: día en que contestó }   periodo: { i, q: persona, a, b, s: 'ok' | 'pide' }
let S = null, mes = 7, vista = CONF.vista, E = null, LUGARES = null, deshacer = null, arriba = null;
const FEST_ZARAGOZA = { '01-01': 'Año Nuevo', '01-06': 'Epifanía del Señor', '01-29': 'Fiesta local', '03-05': 'Fiesta local', '03-25': 'Jueves Santo', '03-26': 'Viernes Santo', '04-23': 'San Jorge / Día de Aragón', '05-01': 'Fiesta del Trabajo', '08-16': 'Lunes siguiente a la Asunción de la Virgen', '10-12': 'Fiesta Nacional de España', '11-01': 'Todos los Santos', '12-06': 'Día de la Constitución Española', '12-08': 'Inmaculada Concepción', '12-25': 'Natividad del Señor' };
const ejemplo = () => {
  const p = (q, a, b, s) => ({ i: nuevoId(), q, a: NUM[a], b: NUM[b], s: s || 'ok' });
  return { v: 1, y: 2027, id: nuevoId(), n: 'Ferretería La Plaza', lugar: 'Zaragoza (Aragón)', f: FEST_ZARAGOZA, w: [0, 1, 2, 3, 4], c: 'l', max: 2, ej: 1,
    t: [['ana', 'Ana'], ['luis', 'Luis'], ['marta', 'Marta'], ['omar', 'Omar'], ['ines', 'Inés']].map(([i, n]) => ({ i, n, d: 22 })),
    p: [p('ana', '08-02', '08-13'), p('luis', '08-09', '08-20'), p('omar', '08-23', '08-31'), p('omar', '03-22', '03-24'), p('ines', '07-05', '07-16'), p('luis', '12-27', '12-31'), p('marta', '08-11', '08-20', 'pide')] };
};
const vacio = y => ({ v: 1, y: y || 2027, id: nuevoId(), n: '', lugar: '', f: nacionales(y || 2027), w: [0, 1, 2, 3, 4], c: 'l', max: 1, t: [], p: [], nuevo: 1 });

const abierto = (s, i) => s.w.includes(DIAS[i].w) && !s.f[DIAS[i].md];
// Lo que libra una persona de los días que se abre. Si no le quedara ninguno de trabajo, no se tiene en cuenta.
const libra = (s, t) => { const l = (t && t.l || []).filter(w => s.w.includes(w)); return l.length < s.w.length ? l : []; };
const suLibre = (s, q) => libra(s, s.t.find(t => t.i === q));
const losDias = l => 'los ' + y(l.map(w => SEMANA[w] + (w > 4 ? 's' : '')));
// En laborables no gastan ni los festivos, ni los días de cierre, ni los que libra (l). En naturales gastan todos.
const cuenta = (s, a, b, l = []) => { let n = 0; for (let i = a; i <= b; i++) if (s.c === 'n' || abierto(s, i) && !l.includes(DIAS[i].w)) n++; return n; };
const cuentaDe = (s, p) => cuenta(s, p.a, p.b, suLibre(s, p.q));
const tramo = p => Array.from({ length: p.b - p.a + 1 }, (_, k) => p.a + k);
const deVacaciones = (s, i) => [...new Set(s.p.filter(p => p.s === 'ok' && p.a <= i && i <= p.b).map(p => p.q))].sort();
// Falta quien ese día tendría que trabajar: a quien le toca librar no se le cuenta.
const quienFalta = (s, i) => deVacaciones(s, i).filter(q => !suLibre(s, q).includes(DIAS[i].w));
const faltan = (s, i) => quienFalta(s, i).length;
// Lo mínimo por ley son 30 días naturales; en laborables depende de cuántos días a la semana trabaja cada uno.
const semanaDe = (s, t) => s.w.length - libra(s, t).length;
const minimo = (s, t) => s.c === 'n' ? 30 : Math.ceil(semanaDe(s, t) * 30 / 7);
const textoMinimo = (s, t) => `El mínimo legal por año completo son 30 días naturales${s.c === 'n' ? '' : `, unos ${minimo(s, t)} laborables si se ${semanaDe(s, t) === 1 ? 'trabaja un día' : `trabajan ${semanaDe(s, t)} días`} a la semana`}.`;
const gastados = (s, q) => s.p.filter(p => p.q === q && p.s === 'ok').reduce((n, p) => n + cuentaDe(s, p), 0);
const color = q => COLORES[Math.max(0, S.t.findIndex(t => t.i === q)) % COLORES.length];
const nombre = q => (S.t.find(t => t.i === q) || { n: '' }).n;
// días abiertos en los que falta más gente de la permitida, agrupados mientras estén de vacaciones los mismos
function choques(s) {
  const g = []; let u = null;
  for (let i = 0; i < TOPE; i++) {
    if (!abierto(s, i)) continue;
    const k = deVacaciones(s, i).join(), q = quienFalta(s, i);
    if (u && u.k !== k) u = null;
    if (q.length <= s.max) continue;
    if (!u) g.push(u = { k, a: i, b: i, q }); else { u.b = i; if (q.length > u.q.length) u.q = q; }
  }
  return g;
}

// Qué pasa si esta persona se va esos días: con quién coincide y el primer tramo en que faltaría demasiada gente.
function efecto(q, a, b) {
  const con = new Set(), l = suLibre(S, q); let mal = null, fin = false, van = '';
  for (let i = a; i <= b; i++) {
    if (!abierto(S, i) || l.includes(DIAS[i].w)) continue;
    const k = deVacaciones(S, i).filter(x => x !== q).join(), otros = quienFalta(S, i).filter(x => x !== q); otros.forEach(x => con.add(x));
    if (mal && k !== van) fin = true;
    if (fin || otros.length + 1 <= S.max) continue;
    if (!mal) { mal = { a: i, b: i, q: [...otros, q] }; van = k; } else { mal.b = i; if (otros.length >= mal.q.length) mal.q = [...otros, q]; }
  }
  return { con: [...con], mal };
}
const gente = q => q.length > 4 ? `${q.length} personas` : y(q.map(nombre));
// Quién más libra alguno de esos días. No cuenta como falta, pero conviene saberlo antes de decidir.
function libranEsos(q, a, b, menos) {
  const ds = tramo({ a, b }).filter(i => abierto(S, i) && !suLibre(S, q).includes(DIAS[i].w)).map(i => DIAS[i].w);
  const r = S.t.filter(t => t.i !== q && !menos.includes(t.i)).map(t => [t.n, libra(S, t).filter(w => ds.includes(w))]).filter(([, l]) => l.length);
  return r.length > 2 ? `${r.length} personas` : r.map(([n, l]) => `${n}, ${losDias(l)}`).join('; ');
}
const textoMal = m => `${rango(m.a, m.b)} faltarán ${m.q.length}${m.q.length > 1 && m.q.length < 5 ? ': ' + y(m.q.map(nombre)) : ''}. El máximo es ${S.max}.`;

// ---------- guardar en este navegador ----------
const JUEGO = CONF.vista === 'portada'; // el ejemplo de la portada se puede tocar, pero no se guarda ni pisa el calendario propio
const guarda = () => JUEGO || tienda.pon('-' + S.y, S) && tienda.pon('-anio', S.y);
const lee = y => limpia(tienda.lee('-' + (y || tienda.lee('-anio') || 2027)));
function ponS(n) { S = n; ponAnio(n.y); }
// Cada respuesta de WhatsApp se abre en otra pestaña. Al volver a esta se recoge lo guardado allí, para no pisarlo.
function alDia() { if (JUEGO || vista !== 'jefe') return; const n = lee(S.y); if (n && JSON.stringify(n) !== JSON.stringify(limpia(S))) { ponS(n); pinta(); } }
function cambia(texto, f, montar) {
  if (!S.ej && !puede(S.t.length) && !(montar && preparando())) { pinta(); return ventanaPago(); }
  const antes = JSON.stringify(S); f(); if (!JUEGO) delete S.ej; S.r = (S.r || 0) + 1;
  if (!JUEGO && !tienda.lee('-prueba')) tienda.pon('-prueba', Date.now()); // desde cuándo la usa; se apunta también en la apertura
  const ok = guarda(); pinta();
  if (!ok) avisa('Este navegador no deja guardar. Guarda una copia antes de cerrar.');
  else if (texto) avisa(texto, () => { ponS(JSON.parse(antes)); guarda(); pinta(); });
}
// Cambios hechos desde la última copia. Safari, y cualquier navegador de iPhone, borra lo guardado por una web que no se abre en 7 días de uso.
const APPLE = /iphone|ipad|ipod/i.test(navigator.userAgent) || /safari/i.test(navigator.userAgent) && !/chrom|android|firefox/i.test(navigator.userAgent);
const sinCopia = () => S.t.length && !S.ej ? (S.r || 0) - (tienda.lee('-copia-' + S.id + '-' + S.y) || 0) : 0;
const copiaHecha = () => { tienda.pon('-copia-' + S.id + '-' + S.y, S.r || 0); pinta(); };
let reloj;
function avisa(texto, atras) {
  if (JUEGO && atras) return;
  const a = $('#aviso'); deshacer = atras || null; clearTimeout(reloj);
  a.innerHTML = `<span>${esc(texto)}</span>${atras ? '<button data-h="deshacer">Deshacer</button>' : ''}`; a.hidden = false;
  reloj = setTimeout(() => { a.hidden = true; }, atras ? 9000 : 5000);
}

// ---------- lo que llega en un enlace se comprueba entero antes de usarlo ----------
const txt = (s, n) => typeof s === 'string' ? s.trim().slice(0, n) : '';
const ent = (n, a, b, x) => Number.isInteger(n) && n >= a && n <= b ? n : x;
const limpiaId = s => typeof s === 'string' && /^[a-z0-9]{1,12}$/.test(s) ? s : null;
const limpiaDias = l => [...new Set(Array.isArray(l) ? l : [])].filter(x => ent(x, 0, 6, -1) >= 0).sort();
const conLibres = l => l && l.length ? { l } : {};
const limpiaFest = f => Object.fromEntries(Object.entries(f && typeof f === 'object' ? f : {}).filter(([d]) => /^\d\d-\d\d$/.test(d) && d in cal(2028).num).slice(0, 40).map(([d, n]) => [d, txt(n, 80) || 'Festivo']));
const esDia = s => typeof s === 'string' && /^20\d\d-(0[1-9]|1[0-2])-[0-3]\d$/.test(s);
const limpiaAnio = y => ANIOS.includes(y) ? y : 2027;
const limpiaReglas = o => ({ y: limpiaAnio(o.y), n: txt(o.n, 60), f: limpiaFest(o.f), w: limpiaDias(o.w), c: o.c === 'n' ? 'n' : 'l', max: ent(o.max, 1, 99, 1) });
const limpiaPares = (ps, y) => (Array.isArray(ps) ? ps : []).slice(0, 60).filter(p => Array.isArray(p) && ent(p[0], 0, cal(y).n - 1, -1) >= 0 && ent(p[1], p[0], cal(y).n - 1, -1) >= 0).map(p => [p[0], p[1]]);
function limpia(o) {
  const id = o && limpiaId(o.id); if (!id) return null;
  const t = (Array.isArray(o.t) ? o.t : []).slice(0, 60).filter(x => x && limpiaId(x.i)).map(x => ({ i: x.i, n: txt(x.n, 40) || 'Sin nombre', d: ent(x.d, 0, 366, 22), ...conLibres(limpiaDias(x.l)), ...(txt(x.av, 300) ? { av: txt(x.av, 300) } : {}), ...(limpiaPares(x.no, limpiaAnio(o.y)).length ? { no: limpiaPares(x.no, limpiaAnio(o.y)) } : {}), ...(esDia(x.mv) ? { mv: x.mv } : {}), ...(esDia(x.re) ? { re: x.re } : {}) }));
  const hay = new Set(t.map(x => x.i));
  const p = (Array.isArray(o.p) ? o.p : []).slice(0, 1500).filter(x => x && hay.has(x.q) && limpiaPares([[x.a, x.b]], limpiaAnio(o.y)).length).map(x => ({ i: limpiaId(x.i) || nuevoId(), q: x.q, a: x.a, b: x.b, s: x.s === 'pide' ? 'pide' : 'ok', ...(x.g && x.s === 'pide' ? { g: 1 } : {}) }));
  return { v: 1, id, lugar: txt(o.lugar, 90), ...limpiaReglas(o), t, p, r: ent(o.r, 0, 1e9, 0), ...(o.nuevo ? { nuevo: 1 } : {}), ...(esDia(o.h) ? { h: o.h } : {}), ...(o.ej ? { ej: 1 } : {}) };
}

// ---------- enlaces: los datos van comprimidos detrás de # y no llegan a ningún servidor ----------
const pasa = async (bytes, flujo) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(flujo)).arrayBuffer());
// En navegadores antiguos sin compresor se manda igual, solo que el enlace sale más largo.
function sinComprimir(b) {
  const t = [];
  for (let i = 0; i < b.length || !i; i += 65535) { const p = b.subarray(i, i + 65535), n = p.length; t.push(i + 65535 >= b.length ? 1 : 0, n & 255, n >> 8, ~n & 255, (~n >> 8) & 255, ...p); }
  return new Uint8Array(t);
}
function descomprime(src) {
  let pos = 0, buf = 0, nb = 0; const out = [];
  const bits = n => { while (nb < n) { if (pos >= src.length) throw new Error('corto'); buf |= src[pos++] << nb; nb += 8; } const v = buf & ((1 << n) - 1); buf >>>= n; nb -= n; return v; };
  const arbol = ls => { const c = new Array(16).fill(0), o = [0, 0], s = []; ls.forEach(l => { c[l]++; }); c[0] = 0; for (let i = 1; i < 15; i++) o[i + 1] = o[i] + c[i]; ls.forEach((l, i) => { if (l) s[o[l]++] = i; }); return { c, s }; };
  const lee1 = a => { let co = 0, f = 0, ix = 0; for (let l = 1; l < 16; l++) { co |= bits(1); const n = a.c[l]; if (co - n < f) return a.s[ix + co - f]; ix += n; f = (f + n) << 1; co <<= 1; } throw new Error('mal'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = DB.map((_, i) => i < 4 ? 0 : (i >> 1) - 1);
  for (let fin = 0; !fin;) {
    fin = bits(1); const tipo = bits(2);
    if (tipo === 0) { buf = 0; nb = 0; const n = src[pos] | src[pos + 1] << 8; pos += 4; if (pos + n > src.length) throw new Error('corto'); for (let i = 0; i < n; i++) out.push(src[pos++]); continue; }
    if (tipo === 3) throw new Error('mal');
    let L, D;
    if (tipo === 1) { L = arbol(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = arbol(new Array(30).fill(5)); } else {
      const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = new Array(19).fill(0), ls = [];
      [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15].slice(0, nc).forEach(i => { cl[i] = bits(3); });
      const C = arbol(cl);
      while (ls.length < nl + nd) { const x = lee1(C); if (x < 16) ls.push(x); else { const v = x === 16 ? ls[ls.length - 1] : 0; for (let n = x === 16 ? 3 + bits(2) : x === 17 ? 3 + bits(3) : 11 + bits(7); n--;) ls.push(v); } }
      L = arbol(ls.slice(0, nl)); D = arbol(ls.slice(nl, nl + nd));
    }
    for (;;) {
      const x = lee1(L); if (x === 256) break;
      if (x < 256) out.push(x); else { const n = LB[x - 257] + bits(LX[x - 257]), k = lee1(D), d = DB[k] + bits(DX[k]); if (d > out.length) throw new Error('mal'); for (let i = 0; i < n; i++) out.push(out[out.length - d]); }
      if (out.length > 1e6) throw new Error('largo');
    }
  }
  return new Uint8Array(out);
}
async function empaqueta(tipo, o) {
  const b = new TextEncoder().encode(JSON.stringify(o)), z = window.CompressionStream ? await pasa(b, new CompressionStream('deflate-raw')).catch(() => sinComprimir(b)) : sinComprimir(b);
  let s = ''; z.forEach(x => { s += String.fromCharCode(x); });
  return tipo + '.' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function desempaqueta(s) {
  const [tipo, cuerpo] = String(s).split('.');
  if (!/^[egrjc]$/.test(tipo) || !cuerpo || s.length > 60000) return null;
  try {
    const z = Uint8Array.from(atob(cuerpo.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    return { tipo, o: JSON.parse(new TextDecoder().decode(descomprime(z))) };
  } catch { return null; }
}
const direccion = s => location.origin + '/abrir#' + s;
// Solo cuántos faltan cada día, sin decir quién.
const ocupados = menos => { const oc = {}; for (let i = 0; i < TOPE; i++) { const n = quienFalta(S, i).filter(q => q !== menos).length; if (n) oc[i] = n; } return oc; };
const reglas = () => ({ y: S.y, id: S.id, n: S.n, f: S.f, w: S.w, c: S.c, max: S.max });
const suyos = (t, e) => S.p.filter(p => p.q === t.i && p.s === e).map(p => [p.a, p.b]);
const paraPersona = t => ({ ...reglas(), q: t.i, qn: t.n, d: t.d, ...conLibres(t.l), oc: ocupados(t.i), mio: suyos(t, 'ok'), pide: suyos(t, 'pide'), ...(t.no ? { no: t.no } : {}) });
// El enlace del grupo lo abren todos: lleva los nombres y qué días libra cada uno, para que le salga bien la cuenta, pero no los días que le tocan a cada uno si son distintos o si ya hay vacaciones dadas.
const paraGrupo = () => ({ ...reglas(), oc: ocupados(), t: S.t.map(t => ({ i: t.i, n: t.n, ...conLibres(t.l) })), ...(!S.p.some(p => p.s === 'ok') && S.t.every(t => t.d === S.t[0].d) ? { d: S.t[0].d } : {}) });

const ROTO = 'Ese enlace está incompleto. Pide que te lo manden otra vez.';
function malo(t) { if ($('#app').querySelector('section')) avisa(t); else $('#app').innerHTML = `<section class="hoja-s"><h2>No se puede abrir</h2><p>${esc(t)}</p></section>`; }
async function abre(s) {
  const r = await desempaqueta(s);
  if (!r || !r.o || typeof r.o !== 'object') return malo(ROTO);
  const o = r.o;
  if (r.tipo === 'e' || r.tipo === 'g') {
    const id = limpiaId(o.id), q = limpiaId(o.q), g = r.tipo === 'g' ? (Array.isArray(o.t) ? o.t : []).slice(0, 60).filter(x => x && limpiaId(x.i)).map(x => ({ i: x.i, n: txt(x.n, 40) || 'Sin nombre', l: limpiaDias(x.l) })) : null;
    if (!id || (g ? !g.length : !q)) return malo(ROTO);
    const an = limpiaAnio(o.y), oc = Object.fromEntries(Object.entries(o.oc || {}).filter(([i, n]) => /^\d{1,3}$/.test(i) && +i < 366 && ent(n, 1, 99, 0)));
    E = { id, q, qn: txt(o.qn, 40), g, l: limpiaDias(o.l), d: ent(o.d, 0, 366, g ? null : 22), ...limpiaReglas(o), oc, mio: limpiaPares(o.mio, an), pide: limpiaPares(o.pide, an), no: limpiaPares(o.no, an), suyo: limpiaPares(o.pide, an), ini: null };
    ponAnio(E.y); mes = mesInicial(); vista = 'persona';
    if (!g) recuerda(); else { const yo = g.find(x => x.i === tienda.lee('-soy-' + id)); if (yo) soy(yo); }
  } else if (r.tipo === 'r') recibe(o, s);
  else {
    const n = limpia(o); if (!n) return malo(ROTO);
    if (r.tipo === 'c') { ponS(n); vista = 'lectura'; mes = mesInicial(); }
    else {
      const hay = lee(n.y);
      if (hay && hay.t.length && !hay.ej && JSON.stringify(hay) !== JSON.stringify(n)) { vista = 'jefe'; ponS(hay); pinta(); return dialogo('Ya tienes un calendario aquí', `<p>En este navegador ya hay uno de ${n.y}${hay.n ? `, el de <b>${esc(hay.n)}</b>` : ''}. Si abres el del enlace, lo sustituye.</p><div class="pies"><button class="fuerte" data-h="sustituye">Abrir el del enlace</button><button data-h="cierra">Quedarme con el mío</button></div>`, { sustituye() { ponS(n); guarda(); copiaHecha(); cierra(); traeClave(o); } }); }
      ponS(n); guarda(); vista = 'jefe'; copiaHecha(); traeClave(o);
    }
  }
  pinta(); scrollTo(0, 0);
}
// Lo que marcó y no llegó a mandar, o aún no le han contestado, sigue ahí si vuelve a abrir el enlace. Lo rechazado, no.
const cajon = k => `-${k}-${E.id}${E.q}${E.y}`;
function recuerda() {
  limpiaPares(tienda.lee(cajon('pido')), E.y).forEach(p => { if (!E.no.some(x => x[0] === p[0] && x[1] === p[1]) && ![...E.mio, ...E.pide].some(x => cruza(x, p))) E.pide.push(p); });
  tienda.pon(cajon('mando'), mandado()); guardaPido(); // lo ya contestado se olvida, para que no vuelva a salir
}
function soy(t) { E.q = t.i; E.qn = t.n; E.l = t.l; E.pide = []; E.ini = null; recuerda(); }
function recibe(o, s) {
  vista = 'jefe'; const suyo = lee(limpiaAnio(o.y)); if (suyo) ponS(suyo);
  const t = S && S.id === limpiaId(o.id) && S.t.find(x => x.i === o.q);
  if (!t) return dialogo('Abre esta respuesta donde hiciste el calendario', '<p>El calendario no está en este navegador. Cópiala, abre el tuyo donde lo creaste y pégala en la pestaña Equipo. Si lo has perdido, abre antes tu copia.</p><div class="pies"><button class="fuerte" data-h="copiar">Copiar la respuesta</button><button data-h="cierra">Cerrar</button></div>', { copiar() { cierra(); alPortapapeles(direccion(s), 'Respuesta copiada.'); } });
  const nuevos = limpiaPares(o.p, S.y);
  S.p = S.p.filter(p => !(p.q === t.i && p.s === 'pide'));
  const ya = i => S.p.some(p => p.q === t.i && p.a <= i && i <= p.b);
  const val = nuevos.filter(([a, b]) => !ya(a) && !ya(b));
  val.forEach(([a, b]) => S.p.push({ i: nuevoId(), q: t.i, a, b, s: 'pide', ...(o.g ? { g: 1 } : {}) }));
  t.re = sello10(); delete t.no; delete S.nuevo; arriba = t.i;
  if (val.length) { mes = DIAS[val[0][0]].m; S.r = (S.r || 0) + 1; }
  if (location.hash) history.replaceState(null, '', location.pathname);
  guarda(); avisa(val.length ? `${t.n} pide ${y(val.map(([a, b]) => rango(a, b)))}.` : `${t.n} no pide días nuevos.`);
}
async function alPortapapeles(t, bien) { try { await navigator.clipboard.writeText(t); avisa(bien); return true; } catch { avisa('Este navegador no deja copiar.'); return false; } }

function baja(nombreArchivo, texto, tipo) {
  const a = document.createElement('a'), u = URL.createObjectURL(new Blob([texto], { type: tipo }));
  a.href = u; a.download = nombreArchivo; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  return true;
}
const hoja = () => `<h1>Vacaciones ${S.y}${S.n ? ' · ' + esc(S.n) : ''}</h1><table><thead><tr><th>Persona</th><th>Días de vacaciones</th><th>Total</th><th>Fecha y firma</th></tr></thead><tbody>${S.t.map(t => `<tr><td>${esc(t.n)}</td><td>${S.p.filter(p => p.q === t.i && p.s === 'ok').sort((a, b) => a.a - b.a).map(p => mayus(rango(p.a, p.b))).join('<br>') || 'Sin elegir'}</td><td>${gastados(S, t.i)} de ${t.d}</td><td></td></tr>`).join('')}</tbody></table><p>Días contados como ${S.c === 'n' ? 'naturales' : 'laborables'}. Hoja preparada el ${new Date().toLocaleDateString('es-ES')}.</p>`;

// ---------- pago ----------
// Los equipos de menos de CONF.desde personas prueban CONF.meses meses; los demás pagan para empezar a repartir.
// Preparar el equipo es gratis para todos: se pide pagar al mandar enlaces o apuntar vacaciones, cuando ya se ve para qué sirve.
// Quien ya tenía calendario antes de CONF.cobraDesde (fase de apertura) tiene los mismos meses desde ese día, sea cual sea su tamaño.
// Sin pagar se puede ver, copiar, imprimir y descargar todo; lo que no se puede es cambiarlo. Nunca se borra nada.
async function compruebaClave(k) {
  const r = await fetch(CONF.cobro.api + 'validate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: k, organization_id: CONF.cobro.org, benefit_id: CONF.cobro.benefit }) });
  // Solo se da por mala si Polar dice que esa clave no existe o ya no vale. Cualquier otro fallo es pasajero y no quita nada a quien ha pagado.
  if (r.status === 404 && (await r.json().catch(() => ({}))).error === 'ResourceNotFound') return { ok: false, k, visto: Date.now() };
  if (!r.ok) throw new Error(r.status);
  return { ok: (await r.json()).status === 'granted', k, visto: Date.now() };
}
const clave = () => CONF.pago ? tienda.lee('-clave') : null;
const pagado = () => { if (!CONF.pago) return true; const l = clave(); return !!(l && l.ok && Date.now() - l.visto < 30 * 864e5); };
const finPrueba = () => {
  let desde = tienda.lee('-prueba'); if (typeof desde !== 'number') { desde = Date.now(); tienda.pon('-prueba', desde); }
  const f = new Date(Math.max(desde, Date.parse(CONF.cobraDesde))); f.setMonth(f.getMonth() + CONF.meses); return f;
};
const deApertura = () => finPrueba() && tienda.lee('-prueba') < Date.parse(CONF.cobraDesde);
const puede = n => !CONF.pago || pagado() || (Date.now() < finPrueba() && (n < CONF.desde || deApertura()));
const preparando = () => !S.p.length;
const fechaLarga = f => f.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
function estadoPago() {
  if (!CONF.pago || S.ej || pagado() || !S.t.length) return '';
  const l = clave();
  const t = l && !l.ok ? '<b>Tu suscripción ya no está activa.</b> El calendario sigue aquí para verlo, imprimirlo y guardarlo.'
    : puede(S.t.length) ? `Prueba gratis hasta el <b>${fechaLarga(finPrueba())}</b>. No se cobra nada solo.`
    : S.t.length >= CONF.desde && preparando() ? '<b>Prepara tu equipo con calma.</b> Se paga al mandar los enlaces.'
    : Date.now() >= finPrueba() ? '<b>La prueba ha terminado.</b> Tu calendario sigue aquí para verlo, imprimirlo y guardarlo.'
    : `<b>La prueba es para equipos de menos de ${CONF.desde}.</b>`;
  return `<section class="cobro"><p>${t}</p><button data-h="paga">Pagar ${CONF.precio} € al año</button></section>`;
}
const pieCompra = () => !CONF.pago || !pagado() ? '' : `<p>Pagado. <a href="${esc(CONF.cobro.portal)}" target="_blank" rel="noopener">Factura, tarjeta o cancelar</a></p>`;
async function usaClave(k, n) {
  if (!k) return; n.textContent = 'Comprobando…';
  try { const r = await compruebaClave(k); if (!r.ok) { n.textContent = 'Ese código no vale o ya no está activo.'; return; } tienda.pon('-clave', r); cierra(); avisa('Todo listo. Ya puedes seguir.'); pinta(); } catch { n.textContent = 'No se ha podido comprobar. Prueba dentro de un momento.'; }
}
function ventanaPago() {
  dialogo(`${CONF.precio} € al año para todo el equipo`, `<p>IVA incluido. Se renueva cada año y lo cancelas cuando quieras.</p><div class="pies"><a class="boton fuerte" href="${esc(CONF.cobro.enlace)}">Pagar ${CONF.precio} €</a><button data-h="cierra">Ahora no</button></div><p class="nota">Cobra Polar, que te manda la factura. Al terminar vuelves aquí.</p><details><summary>Ya he pagado</summary><label>Tu código<input id="clave" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="80" aria-describedby="clave-n"></label><p id="clave-n" class="nota" role="status">Está en tu compra: abre el enlace del correo de Polar.</p><div class="pies"><button data-h="usar">Usar código</button></div></details>`, {
    usar() { return usaClave($('#clave').value.trim(), $('#clave-n')); },
  });
}
// Al pasar el calendario a otro dispositivo, o guardar una copia, va también la clave: así no hay que volver a escribirla.
const conClave = () => pagado() && clave() ? { ...S, k: clave().k } : S;
function traeClave(o) {
  if (!CONF.pago || pagado() || !o || typeof o.k !== 'string' || !o.k || o.k.length > 80) return;
  compruebaClave(o.k).then(r => { if (r.ok) { tienda.pon('-clave', r); pinta(); } }).catch(() => {});
}

// ---------- el cuadrante de pared ----------
const claseDia = (x, l = []) => S.f[x.md] ? 'fiesta' : S.w.includes(x.w) && !l.includes(x.w) ? '' : 'cierra';
// El año entero, como el cuadrante de papel: un renglón por mes, alineado por día de la semana. Cada renglón abre su mes.
// quieto: no se puede tocar · todo: enseña todos los nombres aunque el mes esté lleno (para imprimir)
function pared({ lectura, quieto, todo } = {}) {
  const ch = choques(S), h = hoy(), carriles = [], filas = MESES.map((m, k) => {
    const ds = delMes(k), ini = ds[0].w, fin = ds.length, libres = [];
    const ps = S.p.filter(p => DIAS[p.a].m <= k && DIAS[p.b].m >= k && !((lectura || todo) && p.s === 'pide')).sort((a, b) => a.a - b.a);
    const pegas = ps.map(p => {
      const a = DIAS[p.a].m < k ? 1 : DIAS[p.a].d, b = DIAS[p.b].m > k ? fin : DIAS[p.b].d;
      let f = libres.findIndex(x => x < a); if (f < 0) f = libres.length; libres[f] = b;
      return `<span class="pega${p.s === 'pide' ? ' pide' : ''}${b - a < 6 ? ' corta' : ''}" style="grid-area:${f + 1}/${a + ini}/${f + 2}/${b + ini + 1};--c:${color(p.q)}">${esc(b - a > 1 ? nombre(p.q) : todo ? nombre(p.q).slice(0, b > a ? 5 : 1) : '')}</span>`;
    }).join('');
    carriles[k] = libres.length;
    // Con más de cinco cintas a la vez no se lee nada: se cuenta cuántos faltan cada día.
    const muchos = libres.length > 5 && !todo, montones = !muchos ? '' : ds.map(x => { const n = abierto(S, x.i) ? faltan(S, x.i) : 0; return n ? `<i class="${n > S.max ? 'mal' : ''}" style="grid-column:${x.d + ini};--h:${Math.min(1, n / S.max)}">${n}</i>` : ''; }).join('');
    const mal = !todo && ch.some(c => DIAS[c.a].m <= k && DIAS[c.b].m >= k), q = [...new Set(ps.filter(p => p.s === 'ok').map(p => p.q))].map(nombre);
    const et = quieto ? 'div' : 'button';
    return `<${et} class="renglon${mal ? ' mal' : ''}${muchos ? ' muchos' : ''}"${quieto ? '' : ` data-h="mes" data-m="${k}" aria-pressed="${k === mes}"`}><span class="cual">${mayus(m).slice(0, 3)}<span aria-hidden="true">${m.slice(3)}</span></span><span class="solo-voz">${m}${q.length ? ': ' + esc(y(q)) : ', nadie de vacaciones'}${mal ? '. Falta demasiada gente' : ''}</span><span class="cuerpo" aria-hidden="true"><span class="dias">${ds.map(x => `<i class="${claseDia(x)}${x.i === h ? ' hoy' : ''}"${x.d === 1 ? ` style="grid-column:${ini + 1}"` : ''}>${x.d}</i>`).join('')}</span><span class="${muchos ? 'montones' : 'pegas'}">${muchos ? montones : pegas}</span></span></${et}>`;
  }).join('');
  // Al imprimir, los meses tranquilos se reparten el alto que dejan libre los llenos, para que el año ocupe una hoja.
  const llenos = carriles.filter(n => n > 1), alto = Math.max(22, Math.min(47, (610 - llenos.reduce((t, n) => t + n * 21 + 8, 0)) / (12 - llenos.length)));
  return `<div class="hoja-p pared"${todo ? ` style="--alto:${Math.floor(alto)}px"` : ''}><div class="letras" aria-hidden="true"><b>${ANIO}</b><span>${Array.from({ length: 37 }, (_, i) => `<i>${LETRAS[i % 7]}</i>`).join('')}</span></div>${filas}</div>`;
}
const pasaMes = () => `<div class="mescab"><button id="mes-antes" data-h="mes" data-paso="-1" aria-label="Mes anterior" ${mes ? '' : 'disabled'}>←</button><h2>${mayus(MESES[mes])} de ${ANIO}</h2><button id="mes-despues" data-h="mes" data-paso="1" aria-label="Mes siguiente" ${mes < 11 ? '' : 'disabled'}>→</button></div>`;
const notaFestivos = (ds, f) => { const fs = ds.filter(x => f[x.md]); return fs.length ? `Festivos: ${fs.map(x => `${x.d}, ${esc(f[x.md])}`).join('; ')}.` : ''; };
// El mes abierto: una fila por persona.
function tablero(lectura) {
  const ds = delMes(mes), n = ds.length, h = hoy(), cl = x => claseDia(x) + (x.i === h ? ' hoy' : '');
  const cab = ds.map(x => `<div class="dia ${cl(x)}" style="grid-column:${x.d + 1}"${S.f[x.md] ? ` title="${esc(S.f[x.md])}"` : ''}>${LETRAS[x.w]}<b>${x.d}</b></div>`).join('');
  const total = ds.map(x => { const k = abierto(S, x.i) ? faltan(S, x.i) : 0; return `<div class="dia ${k > S.max ? 'lleno' : claseDia(x)}" style="grid-column:${x.d + 1}">${k || ''}</div>`; }).join('');
  const filas = S.t.map(t => {
    const quedan = t.d - gastados(S, t.i), l = libra(S, t);
    const huecos = ds.map(x => lectura ? `<div class="dia ${claseDia(x, l)}" style="grid-column:${x.d + 1}"></div>` : `<button class="hueco ${claseDia(x, l)}" tabindex="-1" style="grid-column:${x.d + 1}" data-h="nuevo" data-q="${t.i}" data-a="${x.i}" aria-label="${esc(t.n)}: añadir desde el ${x.d} de ${MESES[mes]}"></button>`).join('');
    const bs = S.p.filter(p => p.q === t.i && DIAS[p.a].m <= mes && DIAS[p.b].m >= mes && !(lectura && p.s === 'pide')).map(p => {
      const a = DIAS[p.a].m < mes ? 1 : DIAS[p.a].d, b = DIAS[p.b].m > mes ? n : DIAS[p.b].d, largo = b - a;
      const dentro = (p.s === 'pide' && largo > 2 ? 'Pide ' : '') + (largo > 1 ? cuantos(cuentaDe(S, p), 'día', 'días') : '');
      return `<button class="toalla ${p.s === 'pide' ? 'pide' : ''}" style="grid-column:${a + 1}/${b + 2};--c:${color(t.i)}" ${lectura ? 'disabled' : `data-h="edita" data-p="${p.i}"`} aria-label="${dentro ? dentro + ': ' : ''}${esc(t.n)}, ${rango(p.a, p.b)}${p.s === 'pide' ? ', sin aceptar' : ''}">${dentro}</button>`;
    }).join('');
    return `<div class="fila" style="--n:${n}"><div class="nom">${esc(t.n)}${lectura ? '' : `<small${quedan < 0 ? ' class="mal-t"' : ''}>${quedan < 0 ? `se pasa ${-quedan}` : `quedan ${quedan}`}</small>`}</div>${huecos}${bs}</div>`;
  }).join('');
  return `<section aria-label="Mes">
    <div class="titmes">${pasaMes()}${lectura ? '' : '<button data-h="apunta">Apuntar vacaciones</button>'}</div>
    <div class="tablero scroll${S.t.length > 10 ? ' apretado' : ''}" tabindex="0" role="group" aria-label="Días de ${MESES[mes]}, se desliza hacia los lados"><div class="fila" style="--n:${n}"><div class="nom">${esc(S.n || 'Tu equipo')}</div>${cab}</div><div class="fila total" style="--n:${n}"><div class="nom">Faltan<small>máximo ${S.max}</small></div>${total}</div>${filas}</div>
    <p class="nota" style="margin-top:8px">${notaFestivos(ds, S.f)}</p>
  </section>`;
}

// ---------- pantallas del responsable ----------
const PEST = [['calendario', 'Calendario'], ['equipo', 'Equipo'], ['ajustes', 'Ajustes']];
const pest = () => (PEST.find(([k]) => '#' + k === location.hash) || PEST[0])[0];
const pestanas = () => { const n = S.p.filter(p => p.s === 'pide').length; return `<nav class="pestanas" aria-label="Secciones">${PEST.map(([k, t]) => `<a href="#${k}"${pest() === k ? ' aria-current="page"' : ''}>${t}${k === 'calendario' && n ? ` <b>${n}<span class="solo-voz"> por decidir</span></b>` : ''}</a>`).join('')}</nav>`; };
const cinta = t => `<span class="pega" style="--c:${color(t.i)}">${esc(t.n)}</span>`;

// Una petición, como la papeleta rosa de papel. Con sello cuando ya está contestada.
function papel(p, pega, { mas = '', sello = '', ojo = '' } = {}) {
  return `<div class="papel"><h2>Papeleta de vacaciones</h2><dl><dt>Nombre</dt><dd>${esc(nombre(p.q))}</dd><dt>Días</dt><dd>${rango(p.a, p.b).replace(/^(el|del) /, '')}</dd>${mas}</dl>${pega ? `<p class="mal-t">${pega}</p>` : ''}${ojo ? `<p class="ojo">${ojo}</p>` : ''}${sello ? `<p class="sello ${sello}" role="status">${sello === 'si' ? 'Concedidas' : 'Denegadas'}</p><div class="pies"><button class="liso" data-h="otra">Probar otra vez</button></div>` : `<div class="pies"><button class="${JUEGO ? '' : 'fuerte'}" id="pila-si" data-h="acepta" data-p="${p.i}">Aceptar</button><button id="pila-no" data-h="rechaza" data-p="${p.i}">Rechazar</button></div>`}</div>`;
}
let sello = '', suya = null;
function portada() {
  const p = S.p.find(x => x.s === 'pide') || suya; suya = p;
  const { mal } = efecto(p.q, p.a, p.b), f = choques(S)[0];
  const q = sello === 'si' && f ? `${mayus(textoMal(f).replace('faltarán', 'faltan'))}` : sello || !mal ? '' : `Si aceptas, ${textoMal(mal)}`;
  return `<div class="muro"><div>${pared({ quieto: true })}<p class="clave">En rosa, los festivos. A rayas, lo que falta por contestar.</p></div><div class="lado">${papel(p, q, { sello })}</div></div>
  <section class="precio"><p class="grande">${CONF.pago ? '' : 'Ahora es gratis. Más adelante, '}<b>${CONF.precio} € al año</b> para todo el equipo.</p><p>Si sois menos de ${CONF.desde}, ${CONF.pago ? '' : 'tendréis '}${CONF.meses} meses de prueba sin tarjeta.${CONF.pago ? '' : ' Lo avisaremos aquí antes de cobrar nada.'}</p></section>
  <p class="sigue"><a href="/cuadrante-vacaciones-2027-excel">Plantilla de vacaciones 2027 en Excel y PDF, gratis</a><a href="/cuadrante-vacaciones-para-imprimir">Cuadrante de vacaciones para imprimir</a><a href="/repartir-vacaciones-agosto">Cómo repartir agosto por turnos</a><a href="/solicitud-de-vacaciones">Solicitud de vacaciones para rellenar</a></p>`;
}
// Las dos formas de pedir los días. Con el enlace propio nadie puede pedir por otro sin querer; con el del grupo cada uno dice quién es.
const porPedir = () => S.t.filter(t => !t.mv && !t.re && !t.av).map(t => t.i);
// Cuando ya se ha mandado a todos, se puede volver a mandar a cada uno.
const aQuienes = () => { const l = porPedir(); return l.length ? l : S.t.filter(t => !t.av).map(t => t.i); };
const dosFormas = () => { const n = porPedir().length; return `<div class="formas">${aQuienes().length ? `<div><button class="${n ? 'fuerte' : ''}" data-h="cadauno">${!n || n === S.t.length ? 'Un enlace a cada uno' : `Mandar a ${n === 1 ? 'quien falta' : `los ${n} que faltan`}`}</button><p><b>Recomendado.</b> Cada uno solo puede pedir lo suyo.</p></div>` : ''}${S.t.length > 1 ? `<div><button data-h="grupo">Un enlace para el grupo</button><p>Más rápido. Cada uno toca su nombre, así que mira quién te escribe antes de aceptar.</p></div>` : ''}</div>`; };
// Lo que el responsable tiene que hacer ahora, junto al calendario: decidir, avisar o deshacer un choque.
function pila() {
  const pide = S.p.filter(p => p.s === 'pide').sort((a, b) => a.a - b.a), primera = p => p.i === arriba || p.q === arriba;
  pide.sort((a, b) => primera(b) - primera(a));
  const avisar = S.t.filter(t => t.av), ch = choques(S); let h = '';
  if (pide.length) {
    const [p, ...resto] = pide, { con, mal } = efecto(p.q, p.a, p.b), n = cuentaDe(S, p), tb = libranEsos(p.q, p.a, p.b, con), quedan = S.t.find(t => t.i === p.q).d - gastados(S, p.q) - n;
    h += papel(p, [mal ? `Si aceptas, ${textoMal(mal)}` : '', quedan < 0 ? `Se pasa ${cuantos(-quedan, 'día', 'días')} de los que le tocan.` : ''].filter(Boolean).join(' '), { mas: `<dt>Son</dt><dd>${cuantos(n, 'día', 'días')}</dd>${quedan < 0 ? '' : `<dt>Le quedan</dt><dd>${quedan}</dd>`}${con.length && !mal ? `<dt>Coincide con</dt><dd>${esc(gente(con))}</dd>` : ''}${tb ? `<dt>Libra${/personas$/.test(tb) || tb.includes(';') ? 'n' : ''}</dt><dd>${esc(tb)}</dd>` : ''}`, ojo: p.g ? `Vino por el enlace del grupo. Comprueba que te ha escrito ${esc(nombre(p.q))}.` : '' });
    if (resto.length) h += `<div class="debajo"><p>${resto.length === 1 ? 'Queda otra' : `Quedan otras ${resto.length}`}</p>${resto.slice(0, 5).map(x => `<button data-h="sube" data-p="${x.i}"><b>${esc(nombre(x.q))}</b> ${rango(x.a, x.b).replace(/^(el|del) /, '')}</button>`).join('')}</div>`;
  } else if (!S.p.length) {
    const n = porPedir().length;
    h += S.t.some(t => t.mv) ? `<div class="papel"><h2>Esperando respuestas</h2><p>Cuando alguien te conteste, toca el enlace de su mensaje y su papeleta saldrá aquí.</p>${n ? `<div class="pies"><button data-h="cadauno">Mandar a ${n === 1 ? 'quien falta' : `los ${n} que faltan`}</button></div>` : ''}</div>`
      : `<div class="papel"><h2>Pide los días</h2>${dosFormas()}</div>`;
  }
  const urge = !!h || avisar.length || ch.length;
  if (avisar.length) h += `<div><h2>Falta avisar</h2><ul class="lista avisos">${avisar.map(t => `<li><div><b>${esc(t.n)}</b></div><button data-h="enlace" data-q="${t.i}">Mandar respuesta</button></li>`).join('')}</ul></div>`;
  if (ch.length) h += `<div><h2>Falta demasiada gente</h2><ul class="lista avisos">${ch.slice(0, 4).map(c => `<li><div><span class="mal-t">${mayus(rango(c.a, c.b))}: ${c.q.length} de ${S.t.length}</span>${c.q.length > 4 ? '' : `<br>${esc(gente(c.q))}`}</div><button data-h="mes" data-m="${DIAS[c.a].m}" aria-label="Ver ${rango(c.a, c.b)}">Ver</button></li>`).join('')}${ch.length > 4 ? `<li>Y ${cuantos(ch.length - 4, 'tramo más', 'tramos más')}.</li>` : ''}</ul></div>`;
  // con días ya apuntados, pedir los de los demás sigue a mano; en el móvil va detrás del calendario
  if (S.p.length && !pide.length && porPedir().some(i => !S.p.some(p => p.q === i))) h += `<div class="papel"><h2>Pide los días</h2>${dosFormas()}</div>`;
  return { h, urge };
}
const calendario = () => { const { h, urge } = pila(); return `<div>${h ? `<div class="muro jefe${urge ? '' : ' luego'}">${pared()}<div class="lado">${h}</div></div>` : pared()}</div>${tablero()}<section class="pies"><button data-h="cuelga">Imprimir el año</button><button data-h="hoja">Hoja para firmar</button><button data-h="excel">Descargar para Excel</button></section>`; };

const estadoDe = t => t.av ? 'Falta mandarle tu respuesta' : S.p.some(p => p.q === t.i && p.s === 'pide') ? 'Espera tu respuesta' : t.re ? `Contestó el ${diaDe(t.re)}` : t.mv ? `Enlace mandado el ${diaDe(t.mv)}` : '';
const alta = () => `<form id="alta" class="persona"><label>${S.t.length ? 'Añadir a alguien' : 'Nombres'}<input id="alta-n" maxlength="1500" placeholder="Ana, Luis, Omar" autocomplete="off"></label><label>Días<input id="alta-d" type="number" inputmode="numeric" min="0" max="366" value="${minimo(S)}"></label><button class="${S.t.length ? '' : 'fuerte'}">Añadir</button></form>
  <p class="nota">Puedes poner varios, separados por comas. Basta el nombre de pila.</p>${S.t.some(t => t.d < minimo(S, t)) ? `<p class="nota">${textoMinimo(S, S.t.find(t => t.d < minimo(S, t)))}</p>` : ''}`;
const suSemana = t => { const l = libra(S, t); return l.length ? `libra ${losDias(l)}` : ''; };
const filaCorta = t => `<li><div>${cinta(t)} <span class="nota" style="display:inline-block">${[cuantos(t.d, 'día', 'días'), suSemana(t)].filter(Boolean).join(', ')}</span></div><button data-h="persona" data-q="${t.i}" aria-label="Cambiar a ${esc(t.n)}">Cambiar</button></li>`;
const equipo = () => `<section class="hoja-s"><div class="todos"><h2>Pide los días</h2>${dosFormas()}</div>
  <ul class="lista equipo">${S.t.map(t => { const g = gastados(S, t.i), e = [estadoDe(t), mayus(suSemana(t) || ' ').trim()].filter(Boolean).join('. '); return `<li><div class="quien">${cinta(t)}</div><div class="van"><b${g > t.d ? ' class="mal-t"' : ''}>${g} de ${cuantos(t.d, 'día', 'días')}${g > t.d ? `, se pasa ${g - t.d}` : ''}</b>${e ? `<span class="nota">${e}</span>` : ''}<span class="barra" style="--c:${color(t.i)}"><i style="width:${t.d ? Math.min(100, g / t.d * 100) : 0}%"></i></span></div><div class="pies"><button data-h="enlace" data-q="${t.i}"${t.av ? ' class="fuerte"' : ''} aria-label="${t.av ? 'Mandar respuesta' : 'Mandar enlace'} a ${esc(t.n)}">${t.av ? 'Mandar respuesta' : 'Mandar enlace'}</button><button data-h="persona" data-q="${t.i}" aria-label="Cambiar a ${esc(t.n)}">Cambiar</button></div></li>`; }).join('')}</ul>
  ${alta()}</section><p><button class="liso" data-h="pega">¿Una respuesta no se abre aquí? Pégala</button></p>`;

const camposEmpresa = () => `<label><span>Nombre de la empresa <small>(opcional)</small></span><input id="a-n" maxlength="60" value="${esc(S.n)}" autocomplete="organization"></label>
    ${S.y === 2027 ? `<div class="busca"><label for="a-l">Tu municipio, por los festivos</label><input id="a-l" style="margin-top:4px" role="combobox" aria-expanded="false" aria-controls="a-ls" aria-autocomplete="list" autocomplete="off" placeholder="Escribe tu municipio" value="${esc(S.lugar)}"><ul id="a-ls" role="listbox" aria-label="Municipios" hidden></ul>${S.lugar ? '' : '<p class="nota" style="margin-top:8px">Mientras no lo pongas, solo cuentan los nacionales.</p>'}</div>` : '<p class="nota">De 2028 solo están los nacionales. Los demás se publican en otoño de 2027; puedes añadirlos tú.</p>'}
    <div class="pies" style="align-items:center"><button id="a-f" data-h="festivos">Ver o cambiar festivos</button><span class="nota">${cuantos(Object.keys(S.f).length, 'festivo', 'festivos')} en ${S.y}</span></div>`;
const camposReglas = () => `<fieldset><legend>Días que abrís</legend><div class="semana siete">${LETRAS.map((l, k) => `<button type="button" id="a-w${k}" data-h="abre-dia" data-w="${k}" aria-pressed="${S.w.includes(k)}" aria-label="${SEMANA[k]}">${l}</button>`).join('')}</div><p class="nota" style="margin-top:8px">Si alguien libra otro día, ponlo en «Cambiar», junto a su nombre.</p></fieldset>
    <div class="par"><label>Cuántos pueden faltar a la vez<input id="a-max" type="number" inputmode="numeric" min="1" max="99" value="${S.max}"></label>
    <label>Contar en días<select id="a-c"><option value="l"${S.c === 'l' ? ' selected' : ''}>laborables</option><option value="n"${S.c === 'n' ? ' selected' : ''}>naturales</option></select></label></div><p class="nota">Los festivos y los días libres ${S.c === 'l' ? 'no' : 'también'} gastan vacaciones. Mira en tu convenio cómo se cuentan.${S.t.some(t => libra(S, t).length) ? ' A quien libra no se le cuenta como que falta.' : ''}</p>`;
const entraCopia = '<input type="file" id="copia-f" accept=".json,application/json" hidden>';
// La primera vez: todo en una hoja, y el calendario sale cuando se pide.
const inicio = () => `<section class="hoja-s" id="ajustes"><div class="dos"><div class="campos"><h2>¿Quiénes sois?</h2>${S.t.length ? `<ul class="lista corta">${S.t.map(filaCorta).join('')}</ul>` : ''}${alta()}</div><div class="campos"><h2>¿Cómo trabajáis?</h2>${camposEmpresa()}${camposReglas()}</div></div>
  <div class="pies listo"><button class="fuerte" data-h="listo" ${S.t.length ? '' : 'disabled'}>Ver el calendario</button>${S.t.length ? '' : '<span class="nota">Añade al menos un nombre.</span>'}</div></section>
  <p><button class="liso" data-h="abre-copia">¿Ya tenías uno? Abre tu copia</button>${entraCopia}</p>`;
const ajustes = () => `<section class="hoja-s" id="ajustes"><div class="dos"><div class="campos"><fieldset><legend>Año</legend><div class="semana">${ANIOS.map(k => `<button type="button" id="a-y${k}" class="ancha" data-h="anio" data-y="${k}" aria-pressed="${k === S.y}">${k}</button>`).join('')}</div></fieldset>${camposEmpresa()}</div><div class="campos">${camposReglas()}</div></div></section>
  <section id="copia"><h2>Tu copia</h2><p>${sinCopia() > 0 ? '<b>Tienes cambios sin copia.</b> ' : ''}El calendario solo está en este navegador. Si borras sus datos o cambias de móvil, lo pierdes.${APPLE ? ' Y Safari puede borrarlo si pasas una semana sin abrirlo.' : ''}</p>
  <div class="pies"><button class="${sinCopia() > 0 ? 'fuerte' : ''}" data-h="guarda-copia">Guardar una copia</button><button data-h="abre-copia">Abrir una copia</button><button data-h="copia">Seguir en otro dispositivo</button>${entraCopia}</div></section>
  <p><button class="liso" data-h="empezar">Borrar el calendario de ${S.y}</button></p>`;
const jefe = () => S.nuevo || !S.t.length ? estadoPago() + inicio() + pieCompra() : pestanas() + estadoPago() + ({ equipo, ajustes }[pest()] || calendario)() + (pest() === 'ajustes' ? pieCompra() : '');

// ---------- pantalla de cada persona ----------
const misLibres = () => libra(E, E), miCuenta = (a, b) => cuenta(E, a, b, misLibres());
const usados = () => [...E.mio, ...E.pide].reduce((n, [a, b]) => n + miCuenta(a, b), 0);
const igual = (x, z) => x[0] === z[0] && x[1] === z[1], cruza = (x, z) => x[0] <= z[1] && z[0] <= x[1];
// Lo que ya está en manos del responsable y sigue sin contestar.
const mandado = () => limpiaPares(tienda.lee(cajon('mando')), E.y).concat(E.suyo || []).filter((p, k, l) => l.findIndex(x => igual(x, p)) === k && ![...E.mio, ...E.no].some(x => cruza(x, p)));
const porMandar = () => { const m = mandado(); return E.pide.length !== m.length || E.pide.some(p => !m.some(x => igual(x, p))); };
function pantallaPersona() {
  if (!E.q) return `<section class="hoja-s"><h2>Toca tu nombre</h2><div class="nombres">${E.g.map(t => `<button data-h="soy" data-q="${t.i}">${esc(t.n)}</button>`).join('')}</div></section>`;
  const ds = delMes(mes), dentro = (ps, i) => ps.some(([a, b]) => a <= i && i <= b), n = usados(), quedan = E.d === null ? null : E.d - n, h = hoy(), libres = misLibres(), lleno = i => abierto(E, i) && !libres.includes(DIAS[i].w) && (E.oc[i] || 0) >= E.max;
  const dia = x => {
    const ok = dentro(E.mio, x.i), mio = ok || dentro(E.pide, x.i), ll = lleno(x.i), pasado = x.i < h;
    const c = mio ? 'mio' : E.f[x.md] ? 'fiesta' : !E.w.includes(x.w) || libres.includes(x.w) ? 'cierra' : ll ? 'lleno' : '';
    return `<button class="${c}${E.ini === x.i ? ' ini' : ''}${x.i === h ? ' hoy' : ''}" style="${x.d === 1 ? `grid-column:${x.w + 1}` : ''}" data-h="toca" data-a="${x.i}" ${mio || pasado ? 'disabled' : ''}>${x.d}<span class="solo-voz"> de ${MESES[mes]}</span><small>${ok ? 'sí' : mio ? 'pides' : E.f[x.md] ? 'fiesta' : ll ? 'lleno' : libres.includes(x.w) ? 'libras' : '&nbsp;'}</small></button>`;
  };
  const m = mandado(), falta = porMandar(), llenos = E.pide.some(([a, b]) => tramo({ a, b }).some(lleno));
  const lista = [...E.mio.map(p => [p, 'aceptado']), ...E.pide.map(p => [p, m.some(x => igual(x, p)) ? 'esperando respuesta' : 'sin mandar']), ...E.no.filter(p => ![...E.mio, ...E.pide].some(x => cruza(x, p))).map(p => [p, 'no puede ser'])].sort((a, b) => a[0][0] - b[0][0]);
  const manda = !falta ? 'Mandar otra vez' : E.pide.length ? 'Mandar mis días' : 'Avisar del cambio';
  return `<div class="dos"><section class="elige">
    ${pasaMes()}
    <div class="mes">${LETRAS.map(l => `<span>${l}</span>`).join('')}${ds.map(dia).join('')}</div>
    <p class="guia-t" aria-live="polite">${E.ini === null ? 'Toca el primer día que quieres.' : `Desde ${rango(E.ini, E.ini)}. Toca el último día, o el mismo si es solo uno. <button class="liso" data-h="suelta">Cancelar</button>`}</p>
    <p class="nota">${ds.some(x => lleno(x.i)) ? 'Lleno: ese día ya falta toda la gente que puede faltar. ' : ''}${[notaFestivos(ds, E.f), libres.length ? `Libras ${losDias(libres)}.` : ''].filter(Boolean).map((t, k, l) => k === l.length - 1 ? `${t} ${E.c === 'n' ? 'También gastan' : 'No gastan'} vacaciones.` : t).join(' ')}</p>
  </section><section class="papeleta papel">
    <h2>Papeleta de vacaciones</h2>
    <dl><dt>Nombre</dt><dd>${esc(E.qn)}</dd>${E.n ? `<dt>Empresa</dt><dd>${esc(E.n)}</dd>` : ''}${E.d === null ? '' : `<dt>Te tocan</dt><dd>${cuantos(E.d, 'día', 'días')} ${E.c === 'n' ? (E.d === 1 ? 'natural' : 'naturales') : E.d === 1 ? 'laborable' : 'laborables'}</dd>`}</dl>
    <p class="cifra">${quedan === null ? n : Math.abs(quedan)}</p><p>${quedan === null ? (n === 1 ? 'día elegido' : 'días elegidos') : quedan < 0 ? `<span class="mal-t">${quedan === -1 ? 'día' : 'días'} de más</span>` : quedan === 1 ? 'día por elegir' : 'días por elegir'}</p>
    <ul class="lista">${lista.map(([[a, b], e]) => `<li${e === 'no puede ser' ? ' class="no"' : ''}><div><b>${mayus(rango(a, b))}</b><div class="nota">${cuantos(miCuenta(a, b), 'día', 'días')}, ${e}</div></div>${/^(sin|esp)/.test(e) ? `<button data-h="borra" data-a="${a}" aria-label="Quitar ${rango(a, b)}">Quitar</button>` : ''}</li>`).join('') || '<li><span class="nota">Aún no has elegido ninguno.</span></li>'}</ul>
    ${llenos ? '<p class="mal-t">Alguno de esos días ya está lleno. Puedes pedirlo igual.</p>' : ''}
    ${!falta && E.pide.length ? '<p class="sello">Pedidas</p><p>Te contestará tu responsable.</p>' : ''}
    ${falta || E.pide.length ? `<button class="enviar${falta ? ' fuerte falta' : ''}" id="mandar" data-h="responde">${manda}</button>` : ''}
    ${E.mio.length ? '<p class="nota">Para cambiar unos días ya aceptados, habla con tu responsable.</p>' : ''}
    ${E.g ? `<p><button class="liso" data-h="otro">No soy ${esc(E.qn)}</button></p>` : ''}
  </section></div>${falta ? `<div class="fijo"><span>${E.pide.length ? cuantos(E.pide.reduce((s, [a, b]) => s + miCuenta(a, b), 0), 'día', 'días') : 'Sin días'}</span><button class="fuerte" data-h="responde">${manda}</button></div>` : ''}`;
}

// ---------- pintar ----------
// Si se está pulsando un botón, se espera a soltarlo: cambiar la página en medio se comería la pulsación.
let abajo = false, debe = false, visto = '';
const suelta = () => { abajo = false; if (debe) pinta(); };
addEventListener('mousedown', () => { abajo = true; setTimeout(suelta, 1000); }, true);
addEventListener('mouseup', () => setTimeout(suelta), true);
addEventListener('click', () => { abajo = false; }, true);
function pinta() {
  if (abajo) { debe = true; return; } debe = false;
  const j = vista === 'jefe', persona = vista === 'persona', montando = j && (S.nuevo || !S.t.length);
  document.body.dataset.vista = vista; document.body.classList.toggle('con-pestanas', j && !montando); document.body.classList.toggle('montando', !!montando); document.body.classList.remove('cargando');
  if (!JUEGO) $('#titulo').textContent = persona ? (E.q ? `${E.qn}, ¿qué días quieres?` : '¿Quién eres?') : `Vacaciones ${ANIO}${S.n ? ' de ' + S.n : ''}`;
  if (!JUEGO) $('#entrada').textContent = persona && !E.q ? `Vacaciones de ${E.y}${E.n ? ` en ${E.n}` : ''}.` : vista === 'lectura' && S.h ? `Así estaba el ${diaDe(S.h)}. Puede haber cambiado.` : '';
  if (j && !montando) $('#entrada').innerHTML = `Guardado en este navegador. <button id="renombra" class="liso" data-h="renombra">${S.n ? 'Cambiar nombre' : 'Poner nombre'}</button>`;
  const dadas = j && !montando && S.p.some(p => p.s === 'ok');
  $('#acciones').innerHTML = JUEGO ? `<button class="fuerte" data-h="empezar">${lee() && lee().t.length ? 'Abrir mi calendario' : 'Crear mi calendario gratis'}</button>` : !j || montando ? '' : (dadas ? `<button class="${pest() !== 'calendario' || S.p.some(p => p.s === 'pide') || porPedir().length ? '' : 'fuerte'}" data-h="comparte">Compartir con el equipo</button>` : '') + (S.p.length && sinCopia() >= (APPLE ? 2 : 5) && pest() !== 'ajustes' ? '<button data-h="guarda-copia">Guardar copia</button>' : '');
  const foco = document.activeElement && document.activeElement.id, aqui = `${vista}${ANIO}${mes}`, izq = $('.tablero') && visto === aqui ? $('.tablero').scrollLeft : -1, medio = ['alta-n', 'alta-d'].map(i => { const x = $('#' + i); return x && x.value !== x.defaultValue ? x.value : ''; });
  $('#app').innerHTML = JUEGO ? portada() : persona ? pantallaPersona() : j ? jefe() : `<div>${pared({ lectura: true })}</div>${tablero(true)}`;
  if (medio[0] && $('#alta-n')) { $('#alta-n').value = medio[0]; if (medio[1]) $('#alta-d').value = medio[1]; }
  const tb = $('.tablero'); if (tb) { if (izq < 0) { const x = Math.min(...[...tb.querySelectorAll('.toalla')].map(b => b.offsetLeft)); tb.scrollLeft = Number.isFinite(x) ? x - tb.querySelector('.nom').offsetWidth - 12 : 0; } else tb.scrollLeft = izq; visto = aqui; }
  if (foco && document.activeElement === document.body) { const f = $('#' + CSS.escape(foco)); if (f) f.focus({ preventScroll: true }); }
}

// ---------- ventanas ----------
let extra = {};
function dialogo(titulo, html, acciones) {
  extra = acciones || {}; const d = $('#dlg');
  d.innerHTML = `<div class="campos"><h2 id="dlg-t">${esc(titulo)}</h2>${html}</div>`; if (!d.open) d.showModal();
}
const cierra = () => $('#dlg').close();
async function mandar(titulo, frase, tipo, datos, { hecho, ojo, salta, asunto = `Vacaciones de ${ANIO}` } = {}) {
  const s = await empaqueta(tipo, datos), url = direccion(s), t = `${frase}\n${url}`, listo = () => { cierra(); if (hecho) hecho(); };
  dialogo(titulo, `<div class="mensaje">${esc(frase)}<br><span class="falso">${esc(url.length > 60 ? url.slice(0, 48) + '…' : url)}</span></div>
    <div class="pies"><a class="boton fuerte" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener" data-h="enviado">WhatsApp</a><a class="boton" href="mailto:?subject=${encodeURIComponent(asunto)}&amp;body=${encodeURIComponent(t)}" data-h="enviado">Correo</a><button data-h="copiar">Copiar</button>${salta ? '<button data-h="salta">Saltar</button>' : ''}<button class="liso" data-h="cierra">Cancelar</button></div>
    ${ojo ? `<p class="nota">${ojo}</p>` : ''}`, {
    enviado: listo, salta,
    async copiar() { if (await alPortapapeles(t, 'Mensaje copiado.')) listo(); },
  });
}
const aFecha = i => `${ANIO}-${DIAS[i].md}`;
const deFecha = v => v && v.startsWith(ANIO + '-') && v.slice(5) in NUM ? NUM[v.slice(5)] : -1;
const hayMal = (n, t) => { n.className = 'mal-t'; n.textContent = t; };
function ventanaPeriodo(p, nuevo) {
  const quien = () => $('#p-q') ? $('#p-q').value : p.q;
  dialogo(!nuevo ? `${nombre(p.q)}, ${rango(p.a, p.b)}` : p.q ? `Vacaciones de ${nombre(p.q)}` : 'Apuntar vacaciones', `${p.q ? '' : `<label>Quién<select id="p-q">${S.t.map(t => `<option value="${t.i}">${esc(t.n)}</option>`).join('')}</select></label>`}<div class="par"><label>Primer día<input id="p-a" type="date" min="${ANIO}-01-01" max="${ANIO}-12-31" value="${aFecha(p.a)}"></label><label>Último día<input id="p-b" type="date" min="${ANIO}-01-01" max="${ANIO}-12-31" value="${aFecha(p.b)}"></label></div><p id="p-n" class="nota" role="status"></p>
    <div class="pies"><button class="fuerte" data-h="guardar">${p.s === 'pide' ? 'Guardar y aceptar' : 'Guardar'}</button>${nuevo ? '' : '<button data-h="borrar">Borrar</button>'}<button class="liso" data-h="cierra">Cancelar</button></div>`, {
    guardar() {
      const a = deFecha($('#p-a').value), b = deFecha($('#p-b').value), n = $('#p-n'), q = quien();
      if (a < 0 || b < 0) return hayMal(n, `Pon dos fechas de ${ANIO}.`);
      if (b < a) return hayMal(n, 'El último día va antes que el primero.');
      if (S.p.some(x => x.i !== p.i && x.q === q && x.s === 'ok' && x.a <= b && a <= x.b)) return hayMal(n, `${nombre(q)} ya tiene vacaciones en esas fechas.`);
      cierra(); mes = DIAS[a].m; cambia(`${nombre(q)}, ${rango(a, b)}.`, () => { S.p = S.p.filter(x => x.i !== p.i); S.p.push({ i: p.i, q, a, b, s: 'ok' }); if (p.s === 'pide') responde({ q, a, b }, 'te acepto'); });
    },
    borrar() { cierra(); cambia('Vacaciones borradas.', () => { S.p = S.p.filter(x => x.i !== p.i); }); },
  });
  const c = () => {
    const a = deFecha($('#p-a').value), b = deFecha($('#p-b').value), n = $('#p-n'), q = quien(); n.className = 'nota'; n.textContent = ''; if (a < 0 || b < a) return;
    const k = cuentaDe(S, { q, a, b }), quedan = S.t.find(t => t.i === q).d - S.p.filter(x => x.q === q && x.s === 'ok' && x.i !== p.i).reduce((s, x) => s + cuentaDe(S, x), 0) - k, { mal } = efecto(q, a, b);
    n.textContent = `Son ${cuantos(k, 'día', 'días')}. ${quedan < 0 ? `Se pasa ${cuantos(-quedan, 'día', 'días')} de los que le tocan.` : `Le ${quedan === 1 ? 'queda' : 'quedan'} ${quedan}.`}`;
    if (mal) hayMal(n, `${n.textContent} ${mayus(textoMal(mal))}`); else if (quedan < 0) n.className = 'mal-t';
  };
  $('#p-a').oninput = () => { if (deFecha($('#p-b').value) < deFecha($('#p-a').value)) $('#p-b').value = $('#p-a').value; c(); }; $('#p-b').oninput = c; if ($('#p-q')) $('#p-q').onchange = c; c();
}
function ventanaPersona(t) {
  let l = t.l || [];
  dialogo(t.n, `<div class="par"><label>Nombre<input id="v-n" maxlength="40" value="${esc(t.n)}" autocomplete="off"></label><label>Días al año<input id="v-d" type="number" inputmode="numeric" min="0" max="366" value="${t.d}"></label></div><p id="v-m" class="nota" role="status"></p>${S.w.length > 1 ? `<fieldset><legend>Días que libra</legend><div class="semana siete">${LETRAS.map((x, k) => S.w.includes(k) ? `<button type="button" data-h="libra-dia" data-w="${k}" aria-pressed="${l.includes(k)}" aria-label="${SEMANA[k]}">${x}</button>` : `<button type="button" disabled aria-label="${SEMANA[k]}, cerráis">${x}</button>`).join('')}</div><p id="v-l" class="nota" style="margin-top:8px" role="status"></p></fieldset>` : ''}<div class="pies"><button class="fuerte" data-h="guardar">Guardar</button><button data-h="fuera">Quitar del equipo</button><button class="liso" data-h="cierra">Cancelar</button></div>`, {
    'libra-dia'(b) {
      const w = +b.dataset.w, n = l.includes(w) ? l.filter(x => x !== w) : [...l, w].sort(), d = $('#v-d');
      if (S.w.every(x => n.includes(x))) return hayMal($('#v-l'), 'Tiene que quedar al menos un día de trabajo.');
      if (+d.value === minimo(S, { l })) d.value = minimo(S, { l: n });
      l = n; b.setAttribute('aria-pressed', l.includes(w)); notas();
    },
    guardar() {
      const n = $('#v-n').value.trim().slice(0, 40), d = Math.min(366, Math.max(0, parseInt($('#v-d').value, 10) || 0)), otro = d !== t.d || l.join() !== (t.l || []).join(); cierra();
      if ((n && n !== t.n) || otro) cambia(otro && (t.mv || t.re) ? 'Guardado. Mándale otra vez su enlace para que lo vea.' : 'Guardado.', () => { const x = S.t.find(z => z.i === t.i); if (n) x.n = n; x.d = d; if (l.length) x.l = l; else delete x.l; }, true);
    },
    fuera() { cierra(); cambia(`${t.n} ya no está en el equipo.`, () => { S.t = S.t.filter(x => x.i !== t.i); S.p = S.p.filter(p => p.q !== t.i); }, true); },
  });
  // Un festivo en el día que libra puede dar derecho a otro (STS 372/2025), pero depende del convenio y del caso: se avisa y decide la empresa.
  const notas = () => {
    const suyos = libra(S, { l }), v = $('#v-l'), fs = Object.keys(S.f).filter(d => d in NUM && suyos.includes(DIAS[NUM[d]].w)).sort().map(d => `${DIAS[NUM[d]].d} de ${MESES[DIAS[NUM[d]].m]}`);
    $('#v-m').textContent = `Mínimo legal al año: 30 días naturales${S.c === 'n' ? '' : `, unos ${minimo(S, { l })} de los que trabaja`}.`; if (!v) return;
    v.className = 'nota'; v.textContent = fs.length ? `${fs.length === 1 ? 'Un festivo le cae' : `${fs.length} festivos le caen`} en día libre: ${y(fs)}. Según el convenio, puede tocarle otro día.` : !l.length && S.c === 'l' ? 'Si cambian cada semana, no marques ninguno y cuenta en días naturales.' : '';
  };
  notas();
}
function ventanaFestivos() {
  const fecha = d => `${DIAS[NUM[d]].d} de ${MESES[DIAS[NUM[d]].m]}`, arribaL = $('#dlg .lista') ? $('#dlg .lista').scrollTop : 0;
  dialogo('Festivos de ' + S.y, `<ul class="lista larga">${Object.keys(S.f).sort().map(d => `<li><div><b>${fecha(d)}</b><div class="nota">${esc(S.f[d])}</div></div><button data-h="fuera" data-d="${d}" aria-label="Quitar el ${fecha(d)}">Quitar</button></li>`).join('') || '<li class="nota">No hay ninguno. Pon tu municipio o añádelos aquí.</li>'}</ul>
    <div class="par"><label>Añadir un día<input id="f-d" type="date" min="${ANIO}-01-01" max="${ANIO}-12-31"></label><label>Motivo<input id="f-n" maxlength="60" placeholder="Fiesta local" autocomplete="off"></label></div><p id="f-e" role="status"></p><div class="pies"><button class="fuerte" data-h="mete">Añadir</button><button data-h="cierra">Listo</button></div>`, {
    mete() { const i = deFecha($('#f-d').value), m = $('#f-n').value.trim(); if (i < 0) return hayMal($('#f-e'), `Elige un día de ${ANIO}.`); cambia('', () => { S.f = { ...S.f, [DIAS[i].md]: m || 'Fiesta local' }; }, true); ventanaFestivos(); },
    fuera(b) { cambia('', () => { S.f = { ...S.f }; delete S.f[b.dataset.d]; }, true); ventanaFestivos(); },
  });
  $('#dlg .lista').scrollTop = arribaL;
}

// ---------- municipios ----------
async function carga() {
  if (LUGARES) return LUGARES;
  const r = await fetch('lugares.json'); if (!r.ok) throw new Error(r.status);
  const l = (await r.json()).map(([n, c, id, p, f, otro]) => ({ n, c, id, p, f, b: norm(n), o: norm(otro || '') })), base = Object.fromEntries(l.filter(x => x.id).map(x => [x.id, x]));
  l.forEach(x => { x.todos = () => ({ ...(x.p ? base[x.p].f : {}), ...x.f }); });
  return LUGARES = l;
}
let sug = [], act = -1;
function cierraSug() { const u = $('#a-ls'); if (u) { u.hidden = true; $('#a-l').setAttribute('aria-expanded', 'false'); $('#a-l').removeAttribute('aria-activedescendant'); } sug = []; act = -1; }
async function sugiere() {
  const inp = $('#a-l'), q = norm(inp.value.trim()); if (q.length < 2) return cierraSug();
  let l; try { l = await carga(); } catch { return avisa('No se han podido cargar los municipios. Prueba otra vez.'); }
  if (norm(inp.value.trim()) !== q) return;
  const peso = x => x.b === q || x.o === q ? 0 : x.b.startsWith(q) || x.o.startsWith(q) ? 1 : 2; // o: el nombre en castellano, si es otro
  sug = l.filter(x => x.b.includes(q) || x.o.includes(q)).sort((a, b) => peso(a) - peso(b) || a.b.length - b.b.length).slice(0, 8); act = -1;
  const u = $('#a-ls'); u.hidden = false; inp.setAttribute('aria-expanded', 'true');
  u.innerHTML = sug.map((x, k) => `<li role="option" id="sg-${k}" data-s="${k}" aria-selected="false">${esc(x.n)} <small>${esc(x.c || 'toda la comunidad')}</small></li>`).join('') || '<li class="nota">No está en la lista. Elige tu comunidad y añade las fiestas locales a mano.</li>';
}
function elige(x) { cierraSug(); cambia(`Festivos de ${x.n} puestos.`, () => { S.lugar = x.n + (x.c ? ` (${x.c})` : ''); S.f = x.todos(); }, true); }

// ---------- acciones ----------
const guardaPido = () => tienda.pon(cajon('pido'), E.pide);
const responde = (p, v) => { const t = S.t.find(x => x.i === p.q); t.av = ((t.av ? t.av + ' ' : '') + mayus(`${v} ${rango(p.a, p.b)}.`)).slice(0, 300); };
const per = b => S.p.find(p => p.i === b.dataset.p), persona = q => S.t.find(t => t.i === q);
const marca = qs => { S.t.forEach(t => { if (qs.includes(t.i)) { t.mv = sello10(); if (t.av) delete t.av; else delete t.re; } }); guarda(); pinta(); };
// Con Ctrl+P, sin botón, sale el año para colgar; en las pantallas sin calendario, la página tal cual.
let pedida = false;
const ponHoja = h => { $('#hoja').innerHTML = h; document.body.classList.toggle('con-hoja', !!h); }, imprime = h => { ponHoja(h); pedida = true; print(); };
const anual = () => `<div class="colgar"><h1>Vacaciones ${S.y}${S.n ? ' · ' + esc(S.n) : ''}</h1>${pared({ quieto: true, todo: true })}</div>`;
addEventListener('beforeprint', () => { if (!pedida) ponHoja(!JUEGO && S && S.t.length && (vista === 'jefe' && !S.nuevo || vista === 'lectura') ? anual() : ''); pedida = false; });
const saludo = t => `Hola, ${t.n}. Elige aquí tus vacaciones de ${S.y} y mándame los días:`;
// Manda los enlaces personales uno detrás de otro: al mandar o saltar uno sale el siguiente.
function siguiente(ids, total, saltado) {
  const [i, ...resto] = ids, t = persona(i), sigue = s => { if (resto.length) siguiente(resto, total, saltado || s); };
  mandar(`Enlace para ${t.n}`, saludo(t), 'e', paraPersona(t), { hecho() { marca([i]); sigue(); if (!resto.length && total > 1) avisa(saltado ? 'Has llegado al final de la lista.' : 'Ya los has mandado todos.'); }, salta: resto.length ? () => sigue(true) : null, ojo: total > 1 ? `${total - resto.length} de ${total}.${resto.length ? ' Al mandarlo sale el siguiente.' : ''}` : '' });
}
// Al cambiar los días que se abre o la forma de contar, quien tenía justo el mínimo sigue teniendo el mínimo.
function cambiaReglas(r) {
  const s = { ...S, ...r }, van = S.t.filter(t => t.d === minimo(S, t) && t.d !== minimo(s, t)).map(t => [t.i, t.d, minimo(s, t)]), [, de, a] = van[0] || [];
  cambia(!van.length ? '' : van.every(x => x[1] === de && x[2] === a) ? `Quien tenía ${de} días pasa a ${a} ${s.c === 'n' ? 'naturales' : 'laborables'}.` : 'Los días al año se han ajustado a la semana de cada uno.', () => { Object.assign(S, r); van.forEach(([i, , d]) => { persona(i).d = d; }); }, true);
}
let decidido = 0; // dos pulsaciones seguidas no deben contestar también a la papeleta que sale después
const H = {
  cierra,
  deshacer() { $('#aviso').hidden = true; if (deshacer) deshacer(); },
  mes(b) {
    const p = b.closest('.pared'), m = mes = b.dataset.paso ? mes + +b.dataset.paso : +b.dataset.m; pinta();
    if (p) $(`.renglon[data-m="${m}"]`).focus({ preventScroll: true }); if (b.dataset.paso) return;
    const t = $('.titmes'); if (t.getBoundingClientRect().top > innerHeight * 0.7) t.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  },
  nuevo(b) { const a = +b.dataset.a; ventanaPeriodo({ i: nuevoId(), q: b.dataset.q, a, b: a, s: 'ok' }, true); },
  apunta() { const a = delMes(mes).find(x => abierto(S, x.i) && x.i >= hoy()) || delMes(mes)[0]; ventanaPeriodo({ i: nuevoId(), q: '', a: a.i, b: a.i, s: 'ok' }, true); },
  edita(b) { ventanaPeriodo(per(b)); },
  otra() { sello = ''; suya = null; ponS(ejemplo()); pinta(); },
  sube(b) { arriba = b.dataset.p; mes = DIAS[per(b).a].m; pinta(); $('#pila-si').focus({ preventScroll: true }); },
  acepta(b) {
    if (Date.now() - decidido < 500) return; const p = per(b); if (JUEGO) sello = 'si';
    if (S.p.some(x => x !== p && x.q === p.q && x.s === 'ok' && x.a <= p.b && p.a <= x.b)) return avisa(`${nombre(p.q)} ya tiene vacaciones en parte de esas fechas. Tócalas en el calendario para cambiarlas.`);
    decidido = Date.now(); mes = DIAS[p.a].m; cambia(`${nombre(p.q)}, ${rango(p.a, p.b)}: aceptado.`, () => { p.s = 'ok'; delete p.g; responde(p, 'te acepto'); });
  },
  rechaza(b) { if (Date.now() - decidido < 500) return; const p = per(b); decidido = Date.now(); if (JUEGO) sello = 'no'; cambia(`${nombre(p.q)}, ${rango(p.a, p.b)}: rechazado.`, () => { S.p = S.p.filter(x => x !== p); responde(p, 'no puedo darte'); const t = persona(p.q); t.no = [...(t.no || []), [p.a, p.b]]; }); },
  paga: ventanaPago,
  cadauno() { if (!puede(S.t.length)) return ventanaPago(); const ids = aQuienes(); siguiente(ids, ids.length); },
  enlace(b) { if (!puede(S.t.length)) return ventanaPago(); const t = persona(b.dataset.q); mandar(t.av ? `Respuesta para ${t.n}` : `Enlace para ${t.n}`, t.av ? `Hola, ${t.n}. ${t.av} Aquí ves cómo quedan tus vacaciones de ${S.y}:` : saludo(t), 'e', paraPersona(t), { hecho: () => marca([t.i]) }); },
  grupo() { if (!puede(S.t.length)) return ventanaPago(); mandar('Enlace para el grupo', `Elegid aquí vuestras vacaciones de ${S.y} y mandadme los días:`, 'g', paraGrupo(), { hecho: () => marca(S.t.filter(t => !t.av).map(t => t.i)), ojo: 'Quien lo abra verá los nombres del equipo y tocará el suyo. Mira quién te manda cada respuesta antes de aceptarla.' }); },
  comparte() { mandar('Compartir con el equipo', `Así quedan las vacaciones de ${S.y}${S.n ? ' en ' + S.n : ''}:`, 'c', { v: 1, ...reglas(), h: sello10(), t: S.t.map(t => ({ i: t.i, n: t.n, ...conLibres(t.l) })), p: S.p.filter(p => p.s === 'ok') }, { ojo: 'Todos verán los nombres y los días de los demás. Mándalo solo a tu equipo.' }); },
  copia() { mandar('Seguir en otro dispositivo', 'Mi calendario de vacaciones, para seguir en otro dispositivo.', 'j', conClave(), { asunto: 'Mi calendario de vacaciones', hecho: copiaHecha, ojo: 'Mándatelo solo a ti: lleva los datos de todo el equipo. A partir de ahora haz los cambios en un solo sitio.' }); },
  pega() {
    dialogo('Pegar una respuesta', '<label>El mensaje que te han mandado<textarea id="r-t" rows="4" autocomplete="off" spellcheck="false"></textarea></label><p id="r-e" role="status"></p><div class="pies"><button class="fuerte" data-h="abrir">Abrir</button><button class="liso" data-h="cierra">Cancelar</button></div>', {
      abrir() { const m = $('#r-t').value.match(/#(r\.[\w-]+)/); if (!m) return hayMal($('#r-e'), 'Ahí no hay ningún enlace de respuesta. Copia el mensaje entero.'); cierra(); abre(m[1]); },
    });
  },
  persona(b) { ventanaPersona(persona(b.dataset.q)); },
  listo() { cambia('', () => { delete S.nuevo; }, true); scrollTo(0, 0); },
  renombra() {
    dialogo('Nombre del calendario', `<label>Nombre de la empresa<input id="n-n" maxlength="60" value="${esc(S.n)}" autocomplete="organization"></label><p class="nota">Es el que se escribió al crear el calendario. Sale en el título y en los enlaces que mandas.</p><div class="pies"><button class="fuerte" data-h="guardar">Guardar</button><button class="liso" data-h="cierra">Cancelar</button></div><p class="aparte"><button class="liso" data-h="empezar">Borrar el calendario y empezar de cero</button></p>`, {
      guardar() { const n = $('#n-n').value.trim().slice(0, 60); cierra(); if (n !== S.n) cambia(n ? 'Nombre cambiado.' : 'Nombre quitado.', () => { S.n = n; }, true); },
    });
  },
  empezar() {
    if (JUEGO) { location.href = '/calendario'; return; }
    dialogo(`¿Borrar el calendario de ${S.y}?`, `<p>Se borra de este navegador, y las respuestas que te lleguen después ya no se podrán abrir.</p><div class="pies"><button class="fuerte" data-h="vaciar">Borrar</button><button class="liso" data-h="cierra">Cancelar</button></div>`, { vaciar() { cierra(); const antes = JSON.stringify(S); tienda.quita('-copia-' + S.id + '-' + S.y); ponS(vacio(S.y)); guarda(); pinta(); scrollTo(0, 0); avisa('Calendario borrado.', () => { ponS(JSON.parse(antes)); guarda(); pinta(); }); } });
  },
  anio(b) {
    const y = +b.dataset.y; if (y === S.y) return;
    const n = lee(y);
    if (n && n.t.length) { ponS(n); mes = mesInicial(); guarda(); return pinta(); }
    ponS({ ...vacio(y), id: S.id, n: S.n, w: S.w, c: S.c, max: S.max, t: S.t.map(t => ({ i: t.i, n: t.n, d: t.d, ...conLibres(t.l) })) }); delete S.nuevo; mes = mesInicial(); guarda(); pinta();
    avisa(`Calendario de ${y} preparado con el mismo equipo.`);
  },
  'guarda-copia'() { if (baja(`vacaciones-${S.y}-copia.json`, JSON.stringify(conClave()), 'application/json')) { copiaHecha(); avisa('Copia guardada en tus descargas.'); } },
  'abre-copia'() { $('#copia-f').click(); },
  excel() {
    const c = v => '"' + String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"', f = i => `${dos(DIAS[i].d)}/${dos(DIAS[i].m + 1)}/${S.y}`;
    const l = [['Persona', 'Primer día', 'Último día', 'Días', 'Estado'], ...S.t.flatMap(t => S.p.filter(p => p.q === t.i).sort((a, b) => a.a - b.a).map(p => [t.n, f(p.a), f(p.b), cuentaDe(S, p), p.s === 'ok' ? 'Aceptado' : 'Pendiente']))];
    baja(`vacaciones-${S.y}.csv`, '\ufeff' + l.map(x => x.map(c).join(';')).join('\r\n'), 'text/csv');
  },
  hoja() { imprime(hoja()); },
  cuelga() { imprime(anual()); },
  festivos: ventanaFestivos,
  'abre-dia'(b) { const w = +b.dataset.w; if (S.w.length === 1 && S.w[0] === w) return avisa('Tiene que quedar al menos un día abierto.'); cambiaReglas({ w: S.w.includes(w) ? S.w.filter(x => x !== w) : [...S.w, w].sort() }); },
  soy(b) { const t = E.g.find(x => x.i === b.dataset.q); tienda.pon('-soy-' + E.id, t.i); soy(t); pinta(); scrollTo(0, 0); },
  otro() { E.q = null; tienda.quita('-soy-' + E.id); pinta(); scrollTo(0, 0); },
  toca(b) {
    const i = +b.dataset.a;
    if (E.ini === null) { E.ini = i; return pinta(); }
    const p = [Math.min(E.ini, i), Math.max(E.ini, i)]; E.ini = null;
    if ([...E.mio, ...E.pide].some(x => cruza(x, p))) avisa('Ya tienes elegidos algunos de esos días.');
    else if (!miCuenta(...p)) avisa('Esos días ya son libres: no gastas vacaciones.');
    else { E.pide.push(p); guardaPido(); }
    pinta();
  },
  suelta() { E.ini = null; pinta(); },
  borra(b) { E.pide = E.pide.filter(p => p[0] !== +b.dataset.a); guardaPido(); pinta(); },
  responde() { const ps = [...E.pide].sort((a, b) => a[0] - b[0]); mandar('Manda tus días a tu responsable', ps.length ? `${E.g ? `Soy ${E.qn}. ` : ''}Pido estas vacaciones: ${y(ps.map(([a, b]) => rango(a, b)))}. Toca el enlace para verlas en tu calendario:` : `${E.g ? `Soy ${E.qn}. ` : ''}Retiro los días que había pedido. Toca el enlace para quitarlos de tu calendario:`, 'r', { y: E.y, id: E.id, q: E.q, p: ps, ...(E.g ? { g: 1 } : {}) }, { asunto: `Vacaciones de ${E.qn}`, hecho() { E.suyo = []; tienda.pon(cajon('mando'), ps); pinta(); } }); },
};
document.addEventListener('click', e => {
  const s = e.target.closest('[data-s]'); if (s) return elige(sug[+s.dataset.s]);
  const b = e.target.closest('[data-h]'); if (b && !b.disabled) (extra[b.dataset.h] || H[b.dataset.h])(b, e);
  if (!e.target.closest('.busca')) cierraSug();
});
$('#dlg').addEventListener('close', e => { if (!e.target.open) extra = {}; }); // puede haberse abierto ya la siguiente
$('#dlg').addEventListener('keydown', e => { const b = e.key === 'Enter' && e.target.matches('input') && $(e.target.id === 'clave' ? '#dlg [data-h=usar]' : '#dlg .fuerte'); if (b) { e.preventDefault(); b.click(); } });
// Con ratón se puede arrastrar por la fila de una persona para marcar varios días.
let arrastra = null;
const pintaArrastre = () => document.querySelectorAll('.hueco').forEach(h => h.classList.toggle('va', !!arrastra && h.dataset.q === arrastra.q && +h.dataset.a >= Math.min(arrastra.a, arrastra.b) && +h.dataset.a <= Math.max(arrastra.a, arrastra.b)));
document.addEventListener('pointerdown', e => { const h = e.pointerType === 'mouse' && e.button === 0 && e.target.closest('.hueco'); if (h) arrastra = { q: h.dataset.q, a: +h.dataset.a, b: +h.dataset.a }; });
document.addEventListener('pointerover', e => {
  const d = e.pointerType === 'mouse' && vista === 'persona' && E && E.ini !== null && e.target.closest('.mes button');
  if (d) { const i = +d.dataset.a; document.querySelectorAll('.mes button').forEach(b => b.classList.toggle('va', +b.dataset.a >= Math.min(E.ini, i) && +b.dataset.a <= Math.max(E.ini, i))); }
  const h = arrastra && e.target.closest('.hueco'); if (h && h.dataset.q === arrastra.q && +h.dataset.a !== arrastra.b) { arrastra.b = +h.dataset.a; pintaArrastre(); }
});
document.addEventListener('pointerup', () => { if (!arrastra) return; const { q, a, b } = arrastra; arrastra = null; pintaArrastre(); if (a !== b) ventanaPeriodo({ i: nuevoId(), q, a: Math.min(a, b), b: Math.max(a, b), s: 'ok' }, true); });
document.addEventListener('input', e => { if (e.target.id === 'a-l') sugiere(); });
// Una lista pegada en varias líneas llegaría toda junta: se separa con comas.
document.addEventListener('paste', e => { const t = e.target.id === 'alta-n' && e.clipboardData && e.clipboardData.getData('text'); if (t && /[\n\t]/.test(t)) { e.preventDefault(); e.target.setRangeText(t.trim().split(/[\n\t]+/).map(x => x.trim()).filter(Boolean).join(', '), e.target.selectionStart, e.target.selectionEnd, 'end'); } });
document.addEventListener('keydown', e => {
  if (e.target.id !== 'a-l' || !sug.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + sug.length) % sug.length; [...$('#a-ls').children].forEach((x, k) => x.setAttribute('aria-selected', k === act)); e.target.setAttribute('aria-activedescendant', 'sg-' + act); }
  else if (e.key === 'Enter') { e.preventDefault(); elige(sug[Math.max(0, act)]); } else if (e.key === 'Escape') cierraSug();
});
async function abreCopia(f) {
  let n = null, o; try { if (f.size < 2e6) { o = JSON.parse(await f.text()); n = limpia(o); } } catch { /* no es una copia */ }
  if (!n) return avisa('Ese archivo no es una copia de este calendario.');
  const hay = lee(n.y), pon = () => { ponS(n); mes = mesInicial(); guarda(); copiaHecha(); avisa('Copia abierta.'); traeClave(o); };
  if (!hay || !hay.t.length) return pon();
  dialogo('¿Abrir la copia?', `<p>Sustituye el calendario de ${n.y} que tienes ahora en este navegador.</p><div class="pies"><button class="fuerte" data-h="si">Abrir la copia</button><button class="liso" data-h="cierra">Cancelar</button></div>`, { si() { cierra(); pon(); } });
}
document.addEventListener('change', e => {
  const c = e.target, v = c.value.trim();
  if (c.id === 'copia-f') { const f = c.files[0]; c.value = ''; if (f) abreCopia(f); }
  else if (c.id === 'a-n') cambia('', () => { S.n = v.slice(0, 60); }, true);
  else if (c.id === 'a-max') cambia('', () => { S.max = Math.min(99, Math.max(1, parseInt(v, 10) || 1)); }, true);
  else if (c.id === 'a-c') cambiaReglas({ c: v });
});
document.addEventListener('submit', e => {
  e.preventDefault(); if (e.target.id !== 'alta') return;
  const caja = $('#alta-n'), ns = caja.value.split(/[,;\n]+/).map(x => x.trim().slice(0, 40)).filter(Boolean); if (!ns.length) return caja.focus();
  if (S.t.length + ns.length > 60) return avisa('El máximo son 60 personas.');
  if (!puede(S.t.length + ns.length) && !preparando()) return ventanaPago();
  const d = Math.min(366, Math.max(0, parseInt($('#alta-d').value, 10) || 0)), hay = new Set(S.t.map(t => norm(t.n))), doble = ns.find(n => { const x = norm(n), ya = hay.has(x); hay.add(x); return ya; });
  caja.value = ''; cambia('', () => { ns.forEach(n => S.t.push({ i: nuevoId(), n, d })); }, true); $('#alta-n').focus({ preventScroll: true }); $('#alta').scrollIntoView({ block: 'nearest' });
  if (doble) avisa(`Hay dos personas llamadas ${doble}. Añádeles una inicial para distinguirlas.`);
});
addEventListener('hashchange', () => { if (vista !== 'jefe') return; cierra(); pinta(); scrollTo(0, 0); });

// ---------- empezar ----------
// Los enlaces entran por /abrir, que pasa aquí los datos y quita el enlace de la barra y del historial.
{
  const tomado = (() => { try { const x = sessionStorage.getItem(LLAVE + '-enlace'); if (CONF.vista === 'jefe') sessionStorage.removeItem(LLAVE + '-enlace'); return x; } catch { return null; } })();
  if (JUEGO) { ponS(ejemplo()); pinta(); }
  else if (CONF.vista === 'jefe') {
    ponS(lee() || vacio()); mes = mesInicial(); pinta(); if (tomado) abre(tomado);
    if (navigator.storage && navigator.storage.persist && !/firefox/i.test(navigator.userAgent)) navigator.storage.persist().catch(() => {});
    // La clave se repasa cada semana, o cada vez si dejó de valer, por si se ha puesto al día el pago.
    const l = clave(); if (l && l.k && (!l.ok || Date.now() - l.visto > 7 * 864e5)) compruebaClave(l.k).then(r => { tienda.pon('-clave', r); if (r.ok !== l.ok) pinta(); }).catch(() => {});
    addEventListener('storage', e => { if (e.key === LLAVE + '-clave') { if ($('#clave')) cierra(); pinta(); } else if (e.key === LLAVE + '-' + S.y) alDia(); }); // ha pagado o ha cambiado algo en otra pestaña
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') alDia(); }); addEventListener('pageshow', e => { if (e.persisted) alDia(); });
  } else if (tomado) abre(tomado);
  else $('#app').innerHTML = '<section class="hoja-s"><h2>Abre el enlace que te mandaron</h2><p>Esta página necesita el enlace completo. Vuelve al mensaje y tócalo otra vez.</p></section>';
}
}
