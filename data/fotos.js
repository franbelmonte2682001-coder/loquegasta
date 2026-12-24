// Fotos de static/fotos (nombre.webp y nombre-p.webp). Autores y permisos en fotos.json: Amazon Berkeley Objects (CC BY 4.0) y Open Images (CC BY 2.0).
const F = require('./fotos.json');
// La grande lleva texto alternativo; la pequeña acompaña a un nombre escrito. b = foto recortada sobre blanco.
const foto = (s, alt, grande) => {
  const f = F[s]; if (!f) return '';
  const g = alt || grande, k = g ? 1 : 240 / Math.max(f.w, f.h);
  return `<span class="f${f.b ? '' : ' llena'}"><img src="@fotos/${s}${g ? '' : '-p'}.webp" alt="${alt || ''}" width="${Math.round(f.w * k)}" height="${Math.round(f.h * k)}"${g ? '' : ' loading="lazy"'}></span>`;
};
module.exports = { foto, F };
