// Dibuja los instrumentos como HTML. Se usa al generar la web y también en el navegador.
(function (raiz, crea) {
  if (typeof module === 'object') module.exports = crea();
  else raiz.Dibujos = crea();
})(this, function () {
  const NOMBRES = ['do', 'do♯', 're', 're♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si'];
  const COLORES = ['#e0322b', '', '#f28a1c', '', '#f4cf1f', '#7cb93c', '', '#1f9b6b', '', '#2f6fd0', '', '#a43fa0'];
  const OSCURAS = [2, 4, 5, 6]; // notas cuyo color pide letra negra
  const nombre = (n) => NOMBRES[n % 12];
  const octava = (n) => Math.floor(n / 12) - 1;
  const color = (n) => COLORES[n % 12] || COLORES[(n + 11) % 12];
  const tinta = (n) => (OSCURAS.includes(n % 12) ? '#111' : '#fff');
  const natural = (n) => !NOMBRES[n % 12].includes('♯');
  const dicho = (n) => `${nombre(n).replace('♯', ' sostenido')} ${octava(n)}`;

  // Tecla del ordenador (posición física) y lo que lleva escrito en un teclado de España.
  const LETRAS = { Semicolon: 'Ñ', Quote: '´', Backslash: 'Ç', BracketLeft: '`', BracketRight: '+', Comma: ',', Period: '.', Slash: '-', Minus: "'" };
  const letra = (c) => LETRAS[c] || c.replace(/^(Key|Digit)/, '');
  const PIANO_TECLAS = ['KeyZ', 'KeyS', 'KeyX', 'KeyD', 'KeyC', 'KeyV', 'KeyG', 'KeyB', 'KeyH', 'KeyN', 'KeyJ', 'KeyM', 'KeyQ', 'Digit2', 'KeyW', 'Digit3', 'KeyE', 'KeyR', 'Digit5', 'KeyT', 'Digit6', 'KeyY', 'Digit7', 'KeyU', 'KeyI', 'Digit9', 'KeyO', 'Digit0', 'KeyP'];
  const FILA = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Backslash'];

  const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const chapa = (n, texto = nombre(n)) => `<i class="nota" style="--c:${color(n)};--t:${tinta(n)}">${texto}</i>`;
  const instr = (clase, sonido, modo, dentro, extra = '') => `<div class="instr ${clase}" data-sonido="${sonido}" data-modo="${modo}" ${extra}>${dentro}</div>`;

  function piano({ desde = 36, hasta = 96, sonido = 'piano', modo = 'corta' } = {}) {
    const teclas = rango(desde, hasta).map((n) => {
      const negra = !natural(n);
      return `<button type="button" class="${negra ? 'negra' : 'blanca'}" data-n="${n}" aria-label="${dicho(n)}"><kbd></kbd>${negra ? '' : chapa(n)}${n % 12 === 0 ? `<small>${octava(n)}</small>` : ''}</button>`;
    });
    return instr('piano', sonido, modo, `<div class="teclas">${teclas.join('')}</div>`);
  }

  const CROMATICAS = rango(67, 89).filter(natural);
  function laminas({ sonido = 'xilofono', notas = CROMATICAS, clase = 'xilofono' } = {}) {
    const codigos = [...FILA, 'KeyP', 'BracketLeft'];
    const b = notas.map((n, i) => `<button type="button" data-n="${n}" data-k="${codigos[i] || ''}" aria-label="${dicho(n)}" style="--c:${color(n)};--t:${tinta(n)};--l:${100 - (i * 46) / notas.length}%"><b>${nombre(n)}</b><kbd>${codigos[i] ? letra(codigos[i]) : ''}</kbd></button>`);
    return instr(`laminas ${clase}`, sonido, 'suena', b.join(''));
  }

  function kalimba() {
    // De izquierda a derecha, como en una kalimba de 17 láminas afinada en do.
    const orden = [86, 83, 79, 76, 72, 69, 65, 62, 60, 64, 67, 71, 74, 77, 81, 84, 88];
    const codigos = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'KeyO', 'KeyP'];
    const b = orden.map((n, i) => `<button type="button" data-n="${n}" data-k="${codigos[i]}" aria-label="${dicho(n)}" style="--l:${100 - Math.abs(i - 8) * 5.5}%"><kbd>${letra(codigos[i])}</kbd><b>${nombre(n)}</b></button>`);
    return instr('kalimba', 'kalimba', 'suena', `<div class="caja">${b.join('')}</div>`);
  }

  // Digitación barroca de la flauta dulce soprano. 0 = pulgar, ½ = pulgar a medias.
  const DIGITOS = { 72: '01234567', 74: '0123456', 76: '012345', 77: '0123467', 78: '012356', 79: '0123', 81: '012', 82: '0134', 83: '01', 84: '02', 86: '2', 88: '½12345', 89: '½12346', 91: '½123', 93: '½12' };
  function agujeros(n) {
    const d = DIGITOS[n] || '';
    return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i === 0 && d[0] === '½' ? 'medio' : d.includes(String(i)) ? 'tapado' : ''));
  }
  function cuerpoFlauta(n) {
    const a = agujeros(n);
    const x = [0, 168, 208, 248, 300, 340, 384, 432];
    const huecos = a.slice(1).map((c, i) => {
      const cx = x[i + 1];
      return i + 1 >= 6 ? `<g class="h ${c}" data-h="${i + 1}"><circle cx="${cx - 6}" cy="50" r="6"/><circle cx="${cx + 8}" cy="50" r="5"/></g>` : `<g class="h ${c}" data-h="${i + 1}"><circle cx="${cx}" cy="50" r="9"/></g>`;
    });
    return `<svg class="tubo" viewBox="0 0 500 100" role="img" aria-label="${n ? `Dedos para ${nombre(n)}` : 'Flauta dulce'}"><path d="M6 40 Q30 26 60 27 L120 30 L460 33 Q492 26 494 30 V70 Q492 74 460 67 L120 70 L60 73 Q30 74 6 60Z" fill="#f6ecd2" stroke="#111" stroke-width="3"/><path d="M112 29V71M404 32V68" stroke="#111" stroke-width="3"/><rect x="74" y="42" width="16" height="16" fill="#111"/>${huecos.join('')}<g class="h ${a[0]}" data-h="0"><circle cx="148" cy="88" r="9"/></g><text x="128" y="92" text-anchor="end" font-size="12">pulgar, por detrás</text></svg>`;
  }
  function flauta() {
    const notas = Object.keys(DIGITOS).map(Number);
    const codigos = { 72: 'KeyA', 74: 'KeyS', 76: 'KeyD', 77: 'KeyF', 78: 'KeyT', 79: 'KeyG', 81: 'KeyH', 82: 'KeyU', 83: 'KeyJ', 84: 'KeyK', 86: 'KeyL', 88: 'Semicolon', 89: 'Quote', 91: 'Backslash', 93: 'KeyP' };
    const b = notas.map((n) => `<button type="button" data-n="${n}" data-k="${codigos[n]}" aria-label="${n === 82 ? 'si bemol 4' : dicho(n - 12)}${n > 83 ? ' agudo' : ''}" style="--c:${color(n)};--t:${tinta(n)}"><b>${n === 82 ? 'si♭' : nombre(n)}${n > 83 ? '’' : ''}</b><kbd>${letra(codigos[n])}</kbd></button>`);
    return instr('flauta', 'flauta', 'sostiene', `${cuerpoFlauta(0)}<div class="notas">${b.join('')}</div>`);
  }

  // cuerdas: de la que se dibuja arriba a la de abajo, como mirando el instrumento desde delante
  function mastil({ sonido, cuerdas, trastes, modo = 'suena', clase = '', desplaza = 0, nombres }) {
    const filas = cuerdas.map((n, c) => `<div class="cuerda" style="--g:${nombres.grosor[c]}px"><span>${nombre(n)}</span>${rango(0, trastes).map((t) => `<button type="button" data-n="${n + t + desplaza}" data-c="${c}" class="${t ? '' : 'aire'}" aria-label="Cuerda ${nombre(n)}, ${t ? `traste ${t}` : 'al aire'}: ${dicho(n + t)}"><i>${nombre(n + t)}</i></button>`).join('')}</div>`);
    const num = `<div class="trastes" aria-hidden="true"><span></span>${rango(0, trastes).map((t) => `<i>${t || ''}</i>`).join('')}</div>`;
    return instr(`mastil ${clase}`, sonido, modo, `<div class="tabla" style="--n:${trastes}">${filas.join('')}${num}</div>`);
  }

  function pads(sonido, lista, clase = '') {
    return instr(`pads ${clase}`, sonido, 'suena', lista.map(([n, t, k, svg]) => `<button type="button" data-n="${n}" data-k="${k}"><svg viewBox="0 0 120 120" aria-hidden="true">${svg}</svg><b>${t}</b><kbd>${letra(k)}</kbd></button>`).join(''));
  }

  function bateria() {
    const plato = (n, k, x, y, r, t) => `<g class="pieza plato" data-n="${n}" data-k="${k}" role="button" tabindex="0" aria-label="${t}"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.36}" fill="#ffe27a"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.6}" ry="${r * 0.21}" fill="none"/><ellipse cx="${x}" cy="${y - r * 0.05}" rx="${r * 0.15}" ry="${r * 0.06}" fill="#111"/><text x="${x + r * 0.78}" y="${y + 7}">${letra(k)}</text></g>`;
    const tambor = (n, k, x, y, r, h, t) => `<g class="pieza" data-n="${n}" data-k="${k}" role="button" tabindex="0" aria-label="${t}"><path d="M${x - r} ${y}v${h}a${r} ${r * 0.42} 0 0 0 ${2 * r} 0v${-h}" fill="#d8412f"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.42}" fill="#fff"/><text x="${x}" y="${y + 7}">${letra(k)}</text></g>`;
    const pie = (d) => `<path d="${d}" stroke="#111" stroke-width="5" fill="none"/>`;
    const svg = `<svg viewBox="0 0 800 470" aria-label="Batería">
${pie('M150 215V440M110 452L150 420L190 452M660 130V440M620 452L660 420L700 452M190 90V440M610 80V300')}
<g class="pieza" data-n="36" data-k="KeyB" role="button" tabindex="0" aria-label="Bombo"><circle cx="400" cy="330" r="118" fill="#d8412f"/><circle cx="400" cy="330" r="98" fill="#fff"/><circle cx="400" cy="330" r="34" fill="#111"/><text x="400" y="337" fill="#fff" class="claro">B</text></g>
${tambor(50, 'KeyT', 325, 150, 72, 58, 'Tom agudo')}${tambor(47, 'KeyY', 480, 150, 76, 62, 'Tom medio')}
${tambor(38, 'KeyF', 225, 290, 82, 48, 'Caja')}${tambor(41, 'KeyJ', 590, 300, 92, 104, 'Tom de suelo')}
${plato(49, 'KeyR', 195, 80, 108, 'Plato crash')}${plato(51, 'KeyU', 625, 88, 118, 'Plato ride')}
${plato(46, 'KeyS', 105, 196, 84, 'Charles abierto')}${plato(42, 'KeyD', 105, 226, 84, 'Charles cerrado')}
</svg>`;
    return instr('bateria', 'bateria', 'suena', svg);
  }

  // Pentagrama con una sola nota (0 si está vacío). Nota escrita: 60 = do central.
  // Clave de sol de Noto Music (licencia OFL).
  const CLAVE = 'M314 801Q300 854 291 906Q282 958 282 1012Q282 1059 288 1100Q295 1142 307 1177Q320 1217 341 1252Q362 1288 386 1311Q409 1334 427 1334Q451 1334 493 1249Q514 1206 524 1156Q534 1106 534 1049Q534 978 515 908Q496 837 460 775Q423 713 372 666L407 498Q422 500 432 501Q442 502 447 502Q508 502 556 468Q604 433 632 377Q661 321 661 254Q661 177 622 116Q582 54 503 25Q508 8 532 -117Q538 -147 541 -164Q544 -182 545 -195Q546 -208 546 -225Q546 -275 522 -314Q497 -354 456 -376Q414 -398 363 -398Q311 -398 271 -378Q231 -359 208 -324Q185 -290 185 -245Q185 -197 212 -165Q238 -133 287 -133Q329 -133 356 -164Q382 -194 382 -236Q382 -272 357 -299Q332 -326 292 -326H282Q308 -365 364 -365Q433 -365 472 -320Q511 -275 511 -205Q511 -188 507 -160Q503 -131 493 -91Q483 -51 478 -25Q472 1 470 12Q436 2 390 2Q304 2 222 52Q142 102 96 184Q50 266 50 361Q50 451 91 530Q132 609 192 675Q253 741 314 801ZM341 826Q364 838 390 870Q416 903 440 945Q464 987 479 1030Q494 1072 494 1106Q494 1142 483 1163Q472 1184 445 1184Q421 1184 398 1162Q376 1140 358 1104Q341 1067 331 1022Q321 977 321 930Q321 898 328 872Q334 846 341 826ZM495 55Q593 97 593 227Q593 270 571 306Q549 341 512 362Q475 383 429 383ZM398 379Q371 373 347 354Q323 334 308 306Q294 279 294 248Q294 223 307 196Q320 170 339 154Q352 142 365 136Q380 129 380 123Q380 120 370 117Q332 126 302 151Q271 176 254 212Q236 247 236 287Q236 330 254 370Q271 410 302 442Q334 474 374 490L345 641Q229 547 174 456Q120 366 120 277Q120 212 154 156Q188 100 247 66Q306 31 380 31Q400 31 420 35Q441 39 464 45Z';
  const PASO = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
  const altura = (n) => 60 - ((octava(n) - 4) * 7 + PASO[n % 12]) * 5; // y de la nota; mi4 = 50 (línea de abajo)
  const lineas = (w) => `<path d="${[10, 20, 30, 40, 50].map((y) => `M0 ${y}H${w}`).join('')}" stroke="currentColor" stroke-width="1"/>`;
  const clave = `<path class="clave" transform="translate(4 50) scale(.04 -.04)" d="${CLAVE}" fill="currentColor"/>`;
  function figura(n, d, x, i = -1) {
    if (n === null) return `<g class="fig" data-i="${i}"><path d="${d >= 4 ? `M${x - 6} 20h12v5h-12z` : d >= 2 ? `M${x - 6} 25h12v5h-12z` : `M${x - 3} 18l6 8q-6 5 2 14q-9 -3 -4 5q-9 -8 1 -11l-6 -8q5 -3 1 -8z`}" fill="currentColor"/></g>`;
    const y = altura(n);
    const vacia = d >= 2;
    const abajo = y <= 30;
    const base = d >= 1 ? Math.floor(d) : d >= 0.5 ? 0.5 : 0.25;
    const puntillo = d !== base || d === 3;
    const px = abajo ? x - 5.6 : x + 5.6;
    const pf = abajo ? y + 32 : y - 32;
    const s = abajo ? -1 : 1;
    let extra = '';
    for (let l = 60; l <= y; l += 10) extra += `M${x - 10} ${l}h20`;
    for (let l = 0; l >= y; l -= 10) extra += `M${x - 10} ${l}h20`;
    const corchete = (k) => `<path d="M${px} ${pf + k * s * 8}q2 ${8 * s} 9 ${13 * s}q3 ${6 * s} -2 ${12 * s}q2 ${-9 * s} -7 ${-13 * s}z" fill="currentColor"/>`;
    return `<g class="fig" data-i="${i}">${extra ? `<path d="${extra}" stroke="currentColor" stroke-width="1.2"/>` : ''}${natural(n) ? '' : `<text x="${x - 19}" y="${y + 5}" font-size="17">♯</text>`}<ellipse cx="${x}" cy="${y}" rx="6.4" ry="4.6" transform="rotate(-20 ${x} ${y})" fill="${vacia ? 'none' : 'currentColor'}" stroke="currentColor" stroke-width="${vacia ? 2 : 0.6}"/>${d < 4 ? `<path d="M${px} ${y}V${pf}" stroke="currentColor" stroke-width="1.5"/>` : ''}${d < 1 ? corchete(0) : ''}${d < 0.5 ? corchete(1) : ''}${puntillo ? `<circle cx="${x + 12}" cy="${y - 2}" r="2" fill="currentColor"/>` : ''}</g>`;
  }
  const unaNota = (n) => `<svg class="penta" viewBox="0 -28 120 118" role="img" aria-label="Pentagrama">${lineas(120)}${clave}${n ? figura(n, 4, 78) : ''}</svg>`;

  // cs: cada cuerda de grave a aguda; null = no se toca
  function diagrama(cs, titulo = '') {
    const n = cs.length;
    const max = Math.max(...cs.filter((x) => x !== null));
    const base = max > 4 ? Math.min(...cs.filter((x) => x > 0)) : 1;
    const x = (i) => 16 + i * 14;
    const w = x(n - 1);
    const lin = rango(0, n - 1).map((i) => `M${x(i)} 18V88`).join('') + rango(0, 4).map((t) => `M16 ${18 + t * 17.5}H${w}`).join('');
    const p = cs.map((t, i) => (t === null ? `<path d="M${x(i) - 3} 7l6 6m0 -6l-6 6" stroke="currentColor" stroke-width="1.5"/>` : t === 0 ? `<circle cx="${x(i)}" cy="10" r="3.2" fill="none" stroke="currentColor" stroke-width="1.5"/>` : `<circle cx="${x(i)}" cy="${18 + (t - base + 0.5) * 17.5}" r="5.6" fill="currentColor"/>`));
    return `<svg class="acorde" viewBox="0 0 ${w + 16} 94" role="img" aria-label="${titulo}"><path d="${lin}" stroke="currentColor" fill="none"/>${base === 1 ? `<path d="M15 18H${w + 1}" stroke="currentColor" stroke-width="4"/>` : `<text x="1" y="31" font-size="11">${base}</text>`}${p.join('')}</svg>`;
  }

  return { NOMBRES, nombre, octava, color, tinta, natural, dicho, letra, PIANO_TECLAS, DIGITOS, agujeros, piano, laminas, kalimba, flauta, cuerpoFlauta, mastil, pads, bateria, altura, lineas, clave, figura, unaNota, diagrama, chapa };
});
