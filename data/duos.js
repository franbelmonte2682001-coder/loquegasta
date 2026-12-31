// «Con tus datos»: calculadora de cada comparación, con las fórmulas de calc.js.
// c: datos comunes. a y b: [nombre, con artículo, modelo, casillas que se ven, valores fijos, etiquetas propias]. n: aclaración corta.
// e: etiquetas propias de los datos comunes.
// Los valores de partida son los mismos ejemplos que se usan arriba en la página.
const { GAS, BOT, OIL } = require('./precios.js');
const CALOR = 'Una habitación pide 1 o 2 kW; un piso entero, unos 4 o 6.';
const luz = (r = 1) => ['Radiador eléctrico', 'el radiador', 'aero', {}, { r }];
const bomba = (r = 4) => ['Aire acondicionado', 'el aire acondicionado', 'aero', { r }];
const gas = { ren: 90, pg: GAS };
const fuego = { w: 'Vatios del fuego', f: 'Fuerza a la que va', h: 'Horas de fuego al día' };
module.exports = {
  'induccion-o-vitroceramica': { c: { w: 1700, f: 50, h: 1, d: 30 }, e: fuego, a: ['Inducción', 'la inducción', 'horas', {}], b: ['Vitrocerámica', 'la vitro', 'vitro', {}], n: 'Si usas dos fuegos una hora, cuenta dos horas.' },
  'cocina-de-gas-o-induccion': { c: { w: 1700, f: 50, h: 1, d: 30 }, e: fuego, a: ['Gas natural', 'el gas', 'cocinagas', { pg: GAS }], b: ['Inducción', 'la inducción', 'horas', {}], n: 'Lo mismo cocinado en las dos. Si usas dos fuegos una hora, cuenta dos horas.' },
  'bano-o-ducha': { c: { dt: 25 }, a: ['Una ducha al día', 'la ducha', 'ducha', { min: 5, lm: 8 }, {}, { min: 'Minutos de ducha' }], b: ['Un baño al día', 'el baño', 'agua', { l: 150 }, { p: 0 }, { l: 'Litros de la bañera' }], n: 'Agua calentada con luz. Para saber los litros por minuto, llena un cubo 30 segundos y multiplica por dos.' },
  'horno-o-vitroceramica': { c: { n: 3 }, a: ['Horno', 'el horno', 'usos', { w: 2200, min: 60, f: 55 }], b: ['Vitrocerámica', 'la vitro', 'usos', { w: 1800, min: 60, f: 65 }], n: 'Los dos paran a ratos aunque los dejes puestos: por eso no calientan el 100 % del tiempo.' },
  'brasero-o-radiador-de-aceite': { c: { h: 5, d: 30 }, a: ['Brasero', 'el brasero', 'horas', { w: 400 }], b: ['Radiador de aceite', 'el radiador', 'horas', { w: 2000, f: 60 }] },
  'aire-acondicionado-frio-o-calor': { c: { fg: 3000, car: 60, d: 30 }, a: ['En frío, verano', 'el frío', 'clima', { r: 6.1, h: 6 }, {}, { r: 'SEER de la etiqueta' }], b: ['En calor, invierno', 'el calor', 'clima', { r: 4, h: 6 }, {}, { r: 'SCOP de la etiqueta' }], v: ['Un mes de verano cuesta', 'Un mes de invierno cuesta'] },
  'calefaccion-de-gas-o-aire-acondicionado': { c: { kw: 4, h: 5, d: 30 }, a: ['Calefacción de gas', 'el gas', 'gas', gas], b: bomba(), n: CALOR },
  'calefactor-o-radiador-de-aceite': { c: { h: 5, d: 30 }, a: ['Calefactor', 'el calefactor', 'horas', { w: 2000, f: 60 }], b: ['Radiador de aceite', 'el radiador', 'horas', { w: 2000, f: 60 }], n: 'Si tu calefactor no tiene termostato, pon 100 % en el tiempo calentando.' },
  'radiador-electrico-o-bomba-de-calor': { c: { kw: 1, h: 5, d: 30 }, a: luz(), b: bomba(), n: CALOR },
  'pellets-o-aire-acondicionado': { c: { kw: 4, h: 5, d: 30 }, a: ['Estufa de pellets', 'los pellets', 'pellet', { ren: 88, saco: 6 }], b: bomba(), n: CALOR },
  'aerotermia-o-caldera-de-gas': { c: { kw: 4, h: 12, d: 30 }, a: ['Aerotermia', 'la aerotermia', 'aero', { r: 3.2 }], b: ['Caldera de gas', 'el gas', 'gas', gas], n: CALOR },
  'aerotermia-o-aire-acondicionado': { c: { d: 30 }, a: ['Aerotermia, toda la casa', 'la aerotermia', 'aero', { kw: 4, h: 12, r: 3.2 }], b: ['Aire, solo el salón', 'el aire acondicionado', 'aero', { kw: 2, h: 6, r: 4 }], n: CALOR },
  'caldera-de-gasoil-o-pellets': { c: { kw: 5, h: 10, d: 30 }, a: ['Caldera de gasoil', 'el gasoil', 'gasoil', { ren: 85, po: OIL }], b: ['Caldera de pellets', 'los pellets', 'pellet', { ren: 90, saco: 6 }], n: CALOR },
  'estufa-de-butano-o-radiador-electrico': { c: { kw: 2, h: 5, d: 30 }, a: ['Estufa de butano', 'el butano', 'butano', { bot: BOT }], b: luz(), n: 'Una estufa de butano da entre 1,4 y 4 kW: lo pone en la placa.' },
  'suelo-radiante-o-radiadores': { c: { kw: 4, h: 12, d: 30 }, a: ['Suelo radiante', 'el suelo radiante', 'aero', { r: 3.8 }], b: ['Radiadores', 'los radiadores', 'aero', { r: 3.2 }], n: 'Los dos, con aerotermia. ' + CALOR },
  'ventilador-o-aire-acondicionado': { c: { h: 8, d: 30 }, a: ['Ventilador', 'el ventilador', 'horas', { w: 50 }], b: ['Aire acondicionado', 'el aire acondicionado', 'clima', { fg: 3000, r: 6.1, car: 40 }, {}, { r: 'SEER de la etiqueta' }] },
  'aire-acondicionado-portatil-o-de-pared': { c: { fg: 2500, car: 60, h: 5, d: 30 }, a: ['Portátil', 'el portátil', 'clima', { r: 2.6 }, {}, { r: 'EER de la etiqueta' }], b: ['De pared', 'el de pared', 'clima', { r: 6.1 }, {}, { r: 'SEER de la etiqueta' }] },
  'freidora-de-aire-u-horno': { c: { n: 4 }, a: ['Freidora de aire', 'la freidora', 'usos', { w: 1500, min: 20, f: 80 }], b: ['Horno', 'el horno', 'usos', { w: 2200, min: 45, f: 70 }] },
  'horno-o-microondas': { c: { n: 3 }, a: ['Horno', 'el horno', 'usos', { w: 2200, min: 50, f: 58 }], b: ['Microondas', 'el microondas', 'usos', { w: 1200, min: 12 }], n: 'El ejemplo son unas patatas asadas. En el microondas, los vatios que gasta, no los que calientan: vienen detrás.' },
  'deshumidificador-o-secadora': { c: { n: 3 }, a: ['Deshumidificador', 'el deshumidificador', 'usos', { w: 200, min: 480 }], b: ['Secadora', 'la secadora', 'ciclos', { c: 1.5 }], n: 'Una secadora de resistencia gasta unos 4 kWh cada vez.' },
  'acumuladores-o-emisores-termicos': { c: { kw: 2, h: 5, d: 30 }, a: ['Acumuladores', 'los acumuladores', 'noche', { pn: .1 }], b: ['Emisores térmicos', 'los emisores', 'aero', {}, { r: 1 }], n: CALOR },
  'termo-electrico-o-calentador-de-gas': { c: { l: 80, dt: 25 }, a: ['Termo eléctrico', 'el termo', 'agua', { p: 1 }], b: ['Calentador de gas', 'el gas', 'aguagas', { ren: 85, pg: GAS }], n: 'Una ducha de cinco minutos son unos 40 litros.' },
  'hervidor-microondas-o-placa': { c: { n: 7 }, a: ['Hervidor', 'el hervidor', 'usos', { w: 2200, min: 3 }], b: ['Microondas', 'el microondas', 'usos', { w: 1400, min: 7 }], n: 'Para un litro. En el microondas, los vatios que gasta, no los que calientan: vienen detrás.' },
  'secadora-bomba-de-calor-o-resistencia': { c: { n: 3 }, a: ['Con bomba de calor', 'la de bomba de calor', 'ciclos', { c: 1.5 }], b: ['Con resistencia', 'la de resistencia', 'ciclos', { c: 4 }] },
  'lavadora-o-secadora': { c: {}, a: ['Lavadora', 'la lavadora', 'ciclos', { c: .55, n: 4 }], b: ['Secadora', 'la secadora', 'ciclos', { c: 1.5, n: 3 }], v: ['La lavadora te cuesta', 'La secadora te cuesta'], n: 'La etiqueta da los kWh de 100 usos: divídelos entre 100.' },
  'nevera-o-congelador': { c: {}, a: ['Nevera', 'la nevera', 'anual', { a: 240 }], b: ['Congelador', 'el congelador', 'anual', { a: 220 }], v: ['La nevera te cuesta', 'El congelador te cuesta'] },
  'ordenador-de-sobremesa-o-portatil': { c: { h: 6, d: 25 }, a: ['Portátil', 'el portátil', 'horas', { w: 40 }], b: ['Sobremesa con monitor', 'el sobremesa', 'horas', { w: 150 }] },
  'television-u-ordenador': { c: { h: 4, d: 30 }, a: ['Televisión', 'la tele', 'horas', { w: 100 }], b: ['Ordenador', 'el ordenador', 'horas', { w: 150 }] },
  'bombilla-led-o-halogena': { c: { h: 5, d: 30 }, a: ['LED', 'la LED', 'horas', { w: 9 }], b: ['Halógena', 'la halógena', 'horas', { w: 42 }], n: 'Si cambias varias iguales, suma los vatios de todas.' },
  'coche-electrico-o-gasolina': { c: { km: 1000 }, a: ['Eléctrico', 'el eléctrico', 'coche', { c: 17 }, {}, { c: 'Consumo cada 100 km' }], b: ['Gasolina', 'el de gasolina', 'carburante', { lt: 6, pl: 1.5 }], n: 'En el precio de la luz pon lo que pagas al cargar, en casa o en la calle.' },
  'coche-electrico-o-hibrido': { c: { km: 1000 }, a: ['Eléctrico', 'el eléctrico', 'coche', { c: 17 }, {}, { c: 'Consumo cada 100 km' }], b: ['Híbrido normal', 'el híbrido', 'carburante', { lt: 4.8, pl: 1.5 }], n: 'En el precio de la luz pon lo que pagas al cargar, en casa o en la calle.' },
  'emisor-termico-o-radiador-de-aceite': { c: { d: 30 }, a: ['Emisor', 'el emisor', 'horas', { w: 2000, f: 50, h: 6 }], b: ['Radiador de aceite', 'el radiador', 'horas', { w: 2000, f: 50, h: 6 }], n: 'Pon más horas al que se te suela quedar encendido.' },
  'manta-electrica-o-radiador': { c: { h: 8, d: 30 }, a: ['Manta eléctrica', 'la manta', 'horas', { w: 60 }], b: ['Radiador', 'el radiador', 'horas', { w: 1500, f: 50 }], n: 'Si sois dos y cada uno tiene su manta, suma los vatios de las dos.' },
  'lavadora-o-lavavajillas': { c: {}, a: ['Lavadora', 'la lavadora', 'ciclos', { c: .55, n: 4 }], b: ['Lavavajillas', 'el lavavajillas', 'ciclos', { c: .85, n: 5 }], v: ['La lavadora te cuesta', 'El lavavajillas te cuesta'], n: 'Solo la luz. La etiqueta da los kWh de 100 usos: divídelos entre 100.' },
  'nevera-no-frost-o-ciclica': { c: {}, a: ['No Frost', 'la No Frost', 'anual', { a: 253 }], b: ['Cíclica', 'la cíclica', 'anual', { a: 242 }], n: 'Copia los kWh al año de las dos etiquetas.' },
  'plancha-o-centro-de-planchado': { c: { n: 1 }, a: ['Plancha', 'la plancha', 'usos', { w: 2400, min: 60, f: 45 }], b: ['Centro de planchado', 'el centro', 'usos', { w: 2400, min: 45, f: 57 }], n: 'El 57 % del centro incluye calentar el depósito. En ratos cortos sube ese número.' },
  'nevera-o-television': { c: {}, a: ['Nevera', 'la nevera', 'anual', { a: 240 }], b: ['Televisión', 'la tele', 'horas', { w: 100, h: 4, d: 30 }], v: ['La nevera te cuesta', 'La tele te cuesta'], n: 'Los kWh al año vienen en la etiqueta de la nevera; los vatios, detrás de la tele.' },
  'lavar-en-frio-o-en-caliente': { c: { n: 4 }, a: ['En frío', 'el lavado en frío', 'ciclos', { c: .21 }], b: ['A 60 °C', 'el lavado a 60 °C', 'ciclos', { c: 1.41 }], n: 'Muchos manuales traen los kWh de cada programa: copia los tuyos.' },
  'ventilador-de-techo-o-de-pie': { c: { h: 8, d: 30 }, a: ['De techo', 'el de techo', 'horas', { w: 60 }], b: ['De pie', 'el de pie', 'horas', { w: 50 }], n: 'Los vatios son a máxima velocidad. Al mínimo gastan bastante menos.' },
  'freidora-de-aire-o-microondas': { c: { n: 5 }, a: ['Freidora de aire', 'la freidora', 'usos', { w: 1500, min: 20, f: 80 }], b: ['Microondas', 'el microondas', 'usos', { w: 1200, min: 12 }], n: 'En el microondas cuentan los vatios de consumo, no los de cocción: vienen en la placa.' },
  'deshumidificador-o-aire-acondicionado': { c: { h: 8, d: 30 }, a: ['Deshumidificador', 'el deshumidificador', 'horas', { w: 300, f: 70 }, {}, { f: 'Tiempo en marcha' }], b: ['Aire acondicionado', 'el aire', 'clima', { fg: 3000, r: 6.1, car: 60 }, {}, { r: 'SEER de la etiqueta' }] },
  'cafetera-italiana-o-expreso': { c: { n: 7 }, a: ['Italiana en la placa', 'la italiana', 'usos', { w: 1000, min: 2.4 }], b: ['Expreso', 'la expreso', 'usos', { w: 1300, min: 3 }], n: 'En la expreso cuenta también los minutos de calentarse.' }
};
