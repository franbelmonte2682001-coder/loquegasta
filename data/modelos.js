// Modelos de verdad, con el consumo de su etiqueta o de la ficha del fabricante. Origen: modelos-comprobados.csv, 28 dic 2026.
// [marca y modelo, tamaño, letra, consumo, dirección de la ficha]. El consumo va en la unidad de `u`.
// k: kWh que se cobran en la columna del precio, por cada unidad de consumo. usa: lo que rellena la calculadora.
const B = 'https://media3.bosch-home.com/Documents/specsheet/es-ES/', BB = 'https://media3.bsh-group.com/Documents/specsheet/es-ES/', BH = 'https://www.bosch-home.es/es/product/', BA = 'https://www.balay.es/es/product/', CA = 'https://www.candy-home.com/es_ES/', HA = 'https://www.haier-europe.com/es_ES/', SA = 'https://www.samsung.com/es/', DE = 'https://www.delonghi.com/es-es/', TO = 'https://toshiba-tv.com/', PH = 'https://www.documents.philips.com/assets/', OL = 'https://www.olimpiasplendid.es/', OR = 'https://orbegozo.com/productos/', CE = 'https://cecotec.es/es/deshumidificadores/', SF = 'https://images.samsung.com/is/content/samsung/p6/common/energylabel/common-energylabel-';
const ciclo = { u: 'kWh en 100 veces', col: 'Cada vez', k: .01, usa: x => ({ c: x / 100 }) };
module.exports = {
  FECHA: '28 de diciembre de 2026',
  nevera: { h: '8 neveras y lo que gastan al año', u: 'kWh al año', col: 'Al año', k: 1, usa: x => ({ a: x }), l: [
    ['Haier HBW7518C', '268 l', 'C', 150, HA + 'combis/34901578/hbw7518c/'],
    ['Haier HTR3620CNMP', '414 l', 'C', 181, HA + 'products/34006174-htr3620cnmp'],
    ['Balay 3KFD753WI', '368 l', 'D', 191, BA + 'frigorificos-y-congeladores/combi/3KFD753WI'],
    ['Bosch KGN392IDG', '368 l', 'D', 191, B + 'KGN392IDG.pdf'],
    ['Samsung RS68A882CS9', '635 l, americana', 'C', 225, SA + 'business/refrigerators/side-by-side/rs8000nc--8-635l-silver-rs68a882cs9-ef/'],
    ['Candy CNBQT3519EW', '284 l', 'E', 226, CA + 'products/34901737-cnbqt3519ew'],
    ['Candy CNCQ2T620EX', '409 l', 'E', 279, CA + 'products/34005763-cncq2t620ex'],
    ['LG GSLV70PZTD', '635 l, americana', 'D', 280, 'https://www.lg.com/es/frigorificos/frigorificos-americanos/gslv70pztd/']] },
  congelador: { h: '8 congeladores y lo que gastan al año', u: 'kWh al año', col: 'Al año', k: 1, usa: x => ({ a: x }), l: [
    ['Candy CCHH 100E', '97 l', 'E', 168, CA + 'products/37001565-cchh-100e'],
    ['Candy CNUQ2L513EW', '169 l', 'E', 191, CA + 'products/37001697-cnuq2l513ew'],
    ['Cecotec Bolero Chest 199', '199 l, arcón', 'E', 200, 'https://cdn.cecotec.cloud/media/files/bolero-coolmarket-chest-199-white-e_productenergyinformation-0-spec_url_es.pdf'],
    ['Haier HCE301E', '300 l', 'E', 209, HA + 'products/37001503-hce301e'],
    ['Bosch GSN36VWDG', '334 l, vertical', 'D', 214, BH + 'frigorificos-y-congeladores/congeladores/una-puerta-libre-instalacion/GSN36VWDG'],
    ['Bosch GSN33VWEP', '225 l, vertical', 'E', 229, BH + 'frigorificos-y-congeladores/congeladores/una-puerta-libre-instalacion/GSN33VWEP'],
    ['Candy CUH3F618EXH', '274 l', 'E', 246, CA + 'products/37001715-cuh3f618exh'],
    ['Balay 3GFF563WE', '242 l', 'F', 294, BA + 'congeladores/congeladores-independientes/3GFF563WE']] },
  lavadora: { h: '8 lavadoras y lo que cuesta cada lavado', ...ciclo, l: [
    ['Haier HW120-B14367U1', '12 kg', 'A', 33, HA + 'products/31021066-hw120-b14367u-ib'],
    ['Samsung WW90DB7U34GWU3', '9 kg', 'A', 40, SA + 'washers-and-dryers/washing-machines/ww7000d-front-loading-smartthings-ai-energy-made-a-20-percent-extra-energy-efficiency-ai-ecobubble-9kg-white-ww90db7u34gwu3/'],
    ['Samsung WW80FG3M05AWEC', '8 kg', 'A', 47, SA + 'business/washers-and-dryers/washing-machines/ww3000fm-front-loading-grade-a-energy-efficiency-hygiene-steam-drum-clean-8kg-white-ww80fg3m05awec/'],
    ['Bosch WGG244ZRES', '9 kg', 'A', 49, B + 'WGG244ZRES.pdf'],
    ['Balay 3TS3104BH', '10 kg', 'A', 51, BB + '3TS3104BH.pdf'],
    ['Candy CO 12105TW4', '10 kg', 'B', 59, CA + 'lavadoras-carga-frontal/31019603/co-12105tw4-1-s/'],
    ['Candy CS4 1272DE', '7 kg', 'D', 69, CA + 'products/31010490-cs4-1272de-1-s'],
    ['Candy CS 12102DE', '10 kg', 'E', 90, CA + 'lavadoras-carga-frontal/31010478/cs-12102de-1-s/']] },
  lavavajillas: { h: '8 lavavajillas y lo que cuesta cada lavado', ...ciclo, l: [
    ['Bosch SPV4EMX17E', '10 servicios', 'B', 51, BH + 'lavavajillas/integrables/lavavjillas-totalmente-integrables-45-cm/SPV4EMX17E'],
    ['Bosch SMS4ECI28E', '14 servicios', 'A', 54, BH + 'lavavajillas/libre-instalacion/60-cm/SMS4ECI28E'],
    ['Siemens SN25EI13CE', '14 servicios', 'A', 54, 'https://www.siemens-home.bsh-group.com/es/es/product/lavavajillas/libre-instalacion/60-cm/SN25EI13CE'],
    ['Bosch SMS4EKI06E', '13 servicios', 'B', 64, BH + 'lavavajillas/libre-instalacion/60-cm/SMS4EKI06E'],
    ['Balay 3VS6361BP', '14 servicios', 'B', 65, BA + 'lavavajillas/60-cm/libre-instalacion/3VS6361BP'],
    ['Balay 3VT4032NA', '10 servicios', 'D', 67, BA + 'lavavajillas/45-cm/integrables/3VT4032NA'],
    ['Candy CF 3C7L1S', '13 servicios', 'C', 73, CA + 'products/32002633-cf-3c7l1s'],
    ['Candy CDPH 2L1049W', '10 servicios', 'E', 75, CA + 'lavavajillas/32002579/cdph-2l1049w-01/']] },
  secadora: { h: '7 secadoras y lo que cuesta cada secado', ...ciclo, l: [
    ['Samsung DV90HG56B5AEEC', '9 kg, bomba de calor', 'B', 92, SA + 'washers-and-dryers/dryers/dv5000h-9kg-white-dv90hg56b5aeec/'],
    ['Haier HD90-A3979', '9 kg, bomba de calor', 'C', 109, HA + 'products/31102154-hd90-a3979-s'],
    ['Bosch WQG245D0ES', '9 kg, bomba de calor', 'C', 110, B + 'WQG245D0ES.pdf'],
    ['Haier HD80-A2939', '8 kg, bomba de calor', 'E', 123, HA + 'products/31102648-hd80-a2939-s'],
    ['Bosch WQG24200ES', '9 kg, bomba de calor', 'D', 128, BB + 'WQG24200ES.pdf'],
    ['Bosch WTR83200ES', '8 kg, bomba de calor', 'E', 138, B + 'WTR83200ES.pdf'],
    ['Candy CSE C8LF-S', '8 kg, resistencia', 'G', 307, CA + 'products/31102384-cse-c8lf-s']] },
  television: { h: '8 teles y lo que gastan al mes', u: 'kWh en 1.000 horas', col: 'Al mes', nota: ' Cuatro horas al día.', k: .12, usa: x => ({ w: x }), l: [
    ['Toshiba 32WV3E63DG', '32 pulg.', 'E', 26, TO + 'es-es/smart-tvs/32wv3e63dg'],
    ['Toshiba 43UF3F63DAE', '43 pulg.', 'E', 42, TO + 'es-es/4k-uhd-led/43uf3f63dae'],
    ['Toshiba 55QA7D63DG', '55 pulg.', 'E', 64, TO + 'es-en/androidtv/55qa7d63dg'],
    ['Philips 48OLED911', '48 pulg., OLED', 'G', 66, PH + '20260529/b3ff62851ec5453cb02ab45900be9b06.pdf'],
    ['Philips 55PUS8510', '55 pulg.', 'F', 68, PH + '20250120/d0542d6535ad42a89124b26b013ee08f.pdf'],
    ['Samsung TQ55Q7FAAU', '55 pulg.', 'G', 79, SF + 'tq55q7faauxxc-productfiche.pdf'],
    ['Philips 65PUS8100', '65 pulg.', 'E', 82, PH + '20250410/3b59b57fc30f42b1993bb2bb0125ab49.pdf'],
    ['Samsung TQ65S90FAT', '65 pulg., OLED', 'F', 89, SF + 'tq65s90fatxxc-productfiche.pdf']] },
  deshumidificador: { h: '8 deshumidificadores y lo que gastan por hora', u: 'Vatios', col: 'Cada hora', k: .001, usa: x => ({ w: x }), l: [
    ['Cecotec BigDry 4000', '10 l al día', '', 205, CE + 'bigdry-4000-expert-black'],
    ["De'Longhi DEX210SF", '10 l al día', '', 250, DE + 'p/tasciugo-ariadry-deshumidificador-tasciugo-ariadry-dex210sf/DEX210SF.html?pid=0148510206'],
    ["De'Longhi DEXD216RF", '16 l al día', '', 285, DE + 'p/tasciugo-ariadry-multi-deshumidificador-tasciugo-ariadry-multi-dexd216rf/DEXD216RF.html?pid=0148516253'],
    ['Olimpia Splendid Aquaria S1 24 P', '24 l al día', '', 360, OL + 'Downloadfile/ES_AquariaS1_24P'],
    ['Orbegozo DH 2075', '20 l al día', '', 420, OR + 'hogar/deshumidificadores/deshumidificador-dh-2075/'],
    ['Orbegozo DH 3010', '30 l al día', '', 490, OR + 'hogar/deshumidificadores/deshumidificador-dh-3010/'],
    ['Cecotec BigDry 10000', '30 l al día', '', 580, CE + 'bigdry-10000-expert-connected'],
    ['Orbegozo DH 5000', '50 l al día', '', 630, OR + 'hogar/deshumidificadores/deshumidificador-dh-5000/']] },
  // Qué modelos salen en cada comparación
  EN: {
    'secadora-bomba-de-calor-o-resistencia': [['secadora', 'Samsung DV90HG56B5AEEC'], ['secadora', 'Bosch WTR83200ES'], ['secadora', 'Candy CSE C8LF-S']],
    'lavadora-o-secadora': [['lavadora', 'Bosch WGG244ZRES'], ['secadora', 'Bosch WQG245D0ES'], ['lavadora', 'Candy CS 12102DE'], ['secadora', 'Candy CSE C8LF-S']],
    'nevera-o-congelador': [['nevera', 'Bosch KGN392IDG'], ['congelador', 'Bosch GSN36VWDG'], ['nevera', 'Candy CNBQT3519EW'], ['congelador', 'Candy CUH3F618EXH']]
  }
};
