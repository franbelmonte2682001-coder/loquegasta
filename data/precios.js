// Precios con fecha. Se cambian SOLO aquí; textos, tablas y calculadoras los toman de este archivo.
// Después de cambiar uno: node build.js && node pruebas.js, y leer /comparar/ de calefacción por si cambia el que gana.
const { eur } = require('../static/calc.js');
const GAS = .064, BOT = 19.55, OIL = 1.19; // € por kWh de gas, por bombona de 12,5 kg y por litro de gasoil, con impuestos
module.exports = {
  GAS, BOT, OIL,
  T: { gas: String(GAS).replace('.', ','), bot: eur(BOT).replace(' €', ''), oil: eur(OIL).replace(' €', '') },
  // Gas: BOE, tarifa TUR 2 (término variable + 0,00234 € de impuesto) x 1,21 de IVA; comprobar que el IVA no haya cambiado. Cambia el 1 de enero, abril, julio y octubre.
  FGAS: { per: 'octubre a diciembre de 2026', boe: 'BOE-A-2026-20389' },
  // Butano: BOE, precio máximo. Cambia el tercer martes de enero, marzo, mayo, julio, septiembre y noviembre.
  FBOT: { dia: '16 de noviembre de 2026', boe: 'BOE-A-2026-23896' },
  // Gasoil: boletín semanal del petróleo de la Comisión Europea. Mirarlo una vez al mes.
  FOIL: { dia: '21 de diciembre de 2026' }
};
