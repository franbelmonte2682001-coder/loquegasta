// Estaciones de energía portátiles: calculadora de horas y comparador. Datos de la ficha de cada fabricante, leídos el 26 de diciembre de 2026.
// n: nombre · wh: energía · w: potencia de salida en enchufes · kg · ci: ciclos hasta el 80 % (o lo que diga cp) · url: ficha
const { eur, num, dura, horas } = require('../static/calc.js');
const E = [
  { s: 'river-3', n: 'EcoFlow RIVER 3', wh: 245, w: 300, kg: 3.55, ci: 3000, url: 'https://eu.ecoflow.com/products/river-3-portable-power-station' },
  { s: 'river-2', n: 'EcoFlow RIVER 2', wh: 256, w: 300, kg: 3.5, ci: 3000, url: 'https://es.ecoflow.com/products/river-2-portable-power-station' },
  { s: 'delta-2', n: 'EcoFlow DELTA 2', wh: 1024, w: 1800, kg: 12, ci: 3000, url: 'https://es.ecoflow.com/products/delta-2-portable-power-station' },
  { s: 'delta-3', n: 'EcoFlow DELTA 3 y 3 Plus', wh: 1024, w: 1800, kg: 12.5, ci: 4000, url: 'https://es.ecoflow.com/products/delta-3-series-portable-power-station' },
  { s: 'c1000', n: 'Anker SOLIX C1000 Gen 2', wh: 1024, w: 2000, kg: 11.3, ci: 4000, url: 'https://support.ankersolix.com/s/article/Anker-SOLIX-C1000-Gen-2-Portable-Power-Station-User-Guide-A17630A2' },
  { s: 'explorer-1000', n: 'Jackery Explorer 1000 v2', wh: 1070, w: 1500, kg: 10.8, ci: 4000, cp: 70, url: 'https://eu.jackery.com/products/explorer-1000-v2-portable-power-station' },
  { s: 'ac180', n: 'Bluetti AC180', wh: 1152, w: 1800, kg: 16, ci: 3500, url: 'https://es.bluettipower.eu/pages/ac180' },
  { s: 'f2400', n: 'FOSSiBOT F2400', wh: 2048, w: 2400, kg: 22, ci: 4000, url: 'https://eu.fossibot.com/products/fossibot-f2400' },
  { s: 'elite-200', n: 'Bluetti Elite 200 V2', wh: 2073.6, w: 2600, kg: 24.2, ci: 6000, url: 'https://www.bluettipower.eu/products/elite-200-v2-portable-power-station' },
  { s: 'delta-pro', n: 'EcoFlow DELTA Pro', wh: 3600, w: 3600, kg: 45, ci: 3500, url: 'https://es.ecoflow.com/products/delta-pro-portable-power-station' }
];
// [foto, nombre, vatios de media, vatios de golpe, marcado]. La nevera, de su etiqueta: 240 kWh al año.
const COSAS = [['nevera', 'Nevera', 27, 150, 1], ['router', 'Router', 10, 10, 1], ['bombilla-led', '3 bombillas', 27, 27, 1], ['television', 'Televisión', 100, 100, 0], ['portatil', 'Portátil', 40, 40, 0], ['ventilador', 'Ventilador', 50, 50, 0], ['manta-electrica', 'Manta', 100, 100, 0], ['calefactor', 'Calefactor', 2000, 2000, 0]];
const RUTA = 'estaciones-de-energia/';

module.exports = ({ pagina, migas, ldMigas, ldApp, foto, FECHA }) => {
  const on = COSAS.filter(c => c[4]), med = on.reduce((t, c) => t + c[2], 0), max = on.reduce((t, c) => t + c[3], 0), tope = horas(E.at(-1).wh, med);
  const uno = E.find(e => e.s === 'delta-3');
  const marca = e => e.n.replace(/ SOLIX/, '').split(' ')[0];
  // La más ligera que puede con todo y llega a las horas pedidas.
  const vale = E.filter(e => max <= e.w && e.w >= 600 && horas(e.wh, med) >= 8).sort((a, b) => a.kg - b.kg)[0];
  const op = sel => [...new Set(E.map(marca))].map(m => `<optgroup label="${m}">${E.filter(e => marca(e) === m).map(e => `<option value="${e.s}"${e.s === sel ? ' selected' : ''}>${e.n.slice(e.n.indexOf(' ') + 1)}</option>`).join('')}</optgroup>`).join('');
  pagina({ ruta: RUTA, arriba: 8, titulo: 'Estación de energía portátil: cuántas horas dura cada una', desc: 'Marca nevera, router o luces y mira cuántas horas aguantan 10 estaciones de energía de EcoFlow, Bluetti, Anker, Jackery y FOSSiBOT.',
    ld: [ldMigas(['Estaciones de energía', RUTA]), ldApp('Horas de una estación de energía portátil', RUTA)],
    cuerpo: `<div class="w cab">${migas(['Estaciones de energía'])}<h1>¿Cuántas horas aguanta una estación de energía portátil?</h1><p class="sub">Marca lo que quieres tener enchufado.</p>
<ul class="folleto marcar ocho" id="bat" data-m='${JSON.stringify(E.map(({ s, n, wh, w, kg, ci, cp }) => ({ s, n, wh, w, kg, ci, cp })))}'>${COSAS.map(([s, n, w, m, si]) => `<li class="cir${si ? ' on' : ''}"><label>${foto(s)}<span class="nom"><input class="pal" type="checkbox" id="e-${s}" data-w="${w}" data-m="${m}"${si ? ' checked' : ''}> ${n}</span><small>${num(w)} W</small></label></li>`).join('')}</ul>
<p class="otro"><label for="e-otro">Otro aparato</label> <input type="number" inputmode="numeric" id="e-otro" min="0" max="10000" step="any" placeholder="0"> W</p>
<p class="otro"><label for="e-horas">¿Cuántas horas?</label> <select id="e-horas">${[[2, '2 horas'], [4, '4 horas'], [8, 'Una noche, 8 horas'], [12, '12 horas'], [24, 'Un día entero']].map(([v, t]) => `<option value="${v}"${v === 8 ? ' selected' : ''}>${t}</option>`).join('')}</select></p></div>
<div class="elegida" role="status"><div class="w"><span id="e-pre">La más ligera que te vale</span><strong id="e-cual">${vale.n}</strong><span id="e-dato">Aguanta ${dura(horas(vale.wh, med))} y pesa ${num(vale.kg)} kg.</span></div></div>
<section class="w pl"><details><summary><h2>Las 10, una por una</h2></summary><div class="dentro"><p id="e-tit" aria-live="polite">${num(med)} W entre todo</p><ol class="aguanta" id="e-lista">${E.map(e => { const h = horas(e.wh, med), no = max > e.w; return `<li data-s="${e.s}"${no ? ' class="no"' : ''}><span class="q"><a href="${e.url}">${e.n}</a><small>${num(e.wh)} Wh · ${num(e.w)} W · ${num(e.kg)} kg</small></span><i style="width:${(h / tope * 100).toFixed(1)}%"></i><b>${dura(h)}</b><em>${e.w < 600 ? 'Puede no arrancar la nevera' : ''}</em></li>` }).join('')}</ol></div></details></section>
<section class="w plega"><h2>Una contra otra</h2><div class="tabla"><table class="contra" id="e-contra"><thead><tr><th><span class="oculto">Dato</span></th><th><label class="oculto" for="e-a">Primer modelo</label><select id="e-a">${op('delta-3')}</select></th><th><label class="oculto" for="e-b">Segundo modelo</label><select id="e-b">${op('elite-200')}</select></th></tr></thead><tbody>${[['h', 'Con lo que has marcado'], ['wh', 'Energía'], ['w', 'Potencia máxima'], ['kg', 'Peso'], ['ci', 'Cargas que aguanta'], ['eu', 'Llenarla cuesta']].map(([k, t]) => `<tr data-k="${k}"><td>${t}</td><td></td><td></td></tr>`).join('')}</tbody></table></div></section>
<section class="w notas">
<div><h2>En qué fijarse</h2><p>Los Wh dicen cuánto dura. Los W, qué puedes enchufar. Todas las de 1.000 Wh duran casi lo mismo: entre ellas se elige por peso, potencia y cargas que aguantan.</p></div>
<div><h2>¿Sirve para la calefacción?</h2><p>Muy poco. Un calefactor de 2.000 W vacía una de 2.000 Wh en ${dura(horas(2048, 2000)).replace('min', 'minutos')}, y muchas de las medianas ni lo encienden. Una <a href="@aparatos/manta-electrica/">manta eléctrica</a> gasta veinte veces menos.</p></div>
<div><h2>¿Y la nevera sola?</h2><p>Con una de 1.024 Wh, unas ${dura(horas(1024, 27))}. El motor de la nevera pide un golpe fuerte al arrancar, y las de 300 W pueden quedarse cortas. En verano o abriendo mucho la puerta, menos horas.</p></div>
<div><h2>Lo que cuesta llenarla</h2><p>Una de 1.024 Wh, ${eur(uno.wh / 1000 / .85 * .2)} con la luz a 0,20 €. Para ahorrar en la factura no compensa; sirve para apagones, furgoneta y sitios sin enchufe.</p></div></section>
<section class="w"><h2>Saca la cuenta con tus aparatos</h2><ul class="enlaces"><li><a href="@aparatos/nevera/">Lo que gasta una nevera</a></li><li><a href="@aparatos/router/">Lo que gasta un router</a></li><li><a href="@potencia/">¿Qué puedo encender a la vez?</a></li><li><a href="@calculadora/">De vatios a euros</a></li></ul>
<p class="fuente">Wh por 0,9 y por 0,85, entre los vatios de tus aparatos más 15 W que gasta la propia estación. Es la cuenta que da <a href="https://es.bluettipower.eu/pages/ac180">Bluetti para su AC180</a>; la aplicamos igual a todas y es aproximada. Potencia, peso y cargas son los que dice cada fabricante: no hemos probado ninguna. Las cargas son hasta quedarse al 80 % de la batería (Jackery, al 70 %). Revisado el ${FECHA}.</p></section>` });
};
