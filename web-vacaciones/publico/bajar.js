// Página del Excel: elige el PDF de tu comunidad y calcula los días de quien entra o se va a mitad de año. Nada se guarda ni se envía.
(function () {
  const DIA = 864e5, num = f => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(f || ''); return m && +m[1] > 1949 && +m[1] < 2100 ? Date.UTC(m[1], m[2] - 1, m[3]) / DIA : NaN; };
  // La parte del año que trabaja, con un decimal. El año es el del último día o, si sigue, el de la entrada.
  function toca(entra, sale, alAnio) {
    const a = num(entra), b = num(sale), anio = +(b ? sale : entra).slice(0, 4), ini = Date.UTC(anio, 0, 1) / DIA, fin = Date.UTC(anio, 11, 31) / DIA;
    if (!(alAnio > 0) || !(a || b)) return null;
    return { anio, dias: b < a ? NaN : Math.round(alAnio * ((b || fin) - Math.max(a || ini, ini) + 1) / (fin - ini + 1) * 10) / 10 };
  }
  const di = n => String(n).replace('.', ',') + (n === 1 ? ' día' : ' días');
  if (typeof module !== 'undefined') { module.exports = { toca, di }; return; }

  const $ = s => document.querySelector(s), lugar = $('#lugar'), pdf = $('#pdf-baja'), f = $('#mitad');
  const pon = () => { pdf.href = '/' + lugar.value; }; lugar.addEventListener('change', pon); pon();
  const pinta = () => {
    const r = toca($('#entra').value, $('#sale').value, +$('#anual').value);
    $('#sale').classList.toggle('sin', !$('#sale').value);
    if (!r || isNaN(r.dias)) { $('#tocan').textContent = r ? 'Se va antes de entrar.' : ''; return; }
    const [n, d] = di(r.dias).split(' '), b = document.createElement('b'); b.className = 'cifra'; b.textContent = n;
    $('#tocan').replaceChildren(n === '1' ? 'Le toca ' : 'Le tocan ', b, ` ${d} en ${r.anio}`);
  };
  f.addEventListener('input', pinta); f.addEventListener('submit', e => e.preventDefault()); pinta();
})();
