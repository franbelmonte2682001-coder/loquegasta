// Títulos ajustados a lo que la gente escribe en Google y enlaces entre páginas que van juntas.
module.exports = {
  // Solo promete lo que la página enseña. Máximo, 62 letras.
  TITULOS: {
    'calefaccion-de-gasoil': 'Cuánto gasta una caldera de gasoil por hora, al día y al mes',
    'calefaccion-de-gas': 'Cuánto gasta la calefacción de gas por hora, al día y al mes',
    calefactor: 'Cuánto gasta un calefactor de 2000 W por hora y al mes',
    'radiador-de-aceite': 'Cuánto gasta un radiador de aceite por hora y al mes',
    'estufa-de-pellets': 'Cuánto gasta una estufa de pellets por hora y al mes',
    'manta-electrica': 'Cuánto gasta una manta eléctrica por noche y al mes',
    deshumidificador: 'Cuánto gasta un deshumidificador al día y al mes en euros',
    'termo-electrico': 'Cuánto gasta un termo eléctrico de 50, 80 y 100 litros',
    'bomba-de-calor': 'Cuánto gasta el aire acondicionado en calor, por hora y al mes',
    nevera: 'Cuánto gasta una nevera al día y al mes en euros',
    congelador: 'Cuánto gasta un congelador o un arcón al mes en euros',
    television: 'Cuánto gasta una tele por hora, de 32 a 75 pulgadas'
  },
  // La duda siguiente, junto al resultado de la calculadora. Los demás aparatos usan su primera comparación.
  SIGUE: {
    plancha: ['potencia/', '¿Saltará la luz si la enchufo con el horno?'],
    'secador-de-pelo': ['potencia/', '¿Saltará la luz si lo enciendo con el calefactor?'],
    'bombilla-led': ['precio-de-la-luz/', '¿A cuánto pagas tú el kWh?'],
    'luces-de-navidad': ['aparatos/bombilla-led/', '¿Y las bombillas de casa?'],
    'toallero-electrico': ['aparatos/calefactor/', '¿Y un calefactor diez minutos?'],
    'chimenea-electrica': ['comparar/calefactor-o-radiador-de-aceite/', '¿Calienta más barato un calefactor o un radiador?'],
    'cargador-del-movil': ['aparatos/router/', '¿Y el router, que no se apaga nunca?'],
    cafetera: ['comparar/hervidor-microondas-o-placa/', '¿Y calentar el agua en el hervidor o el micro?'],
    aspiradora: ['potencia/', '¿Saltará la luz si la enchufo con la lavadora?'],
    'cinta-de-correr': ['aparatos/television/', '¿Y la tele que ves mientras corres?'],
    router: ['precio-de-la-luz/', '¿A cuánto pagas tú el kWh?'],
    lavavajillas: ['comparar/lavavajillas-o-lavar-a-mano/', '¿Y lavar a mano?'],
    microondas: ['comparar/horno-o-microondas/', '¿Y calentarlo en el horno?'],
    'termo-electrico': ['comparar/termo-electrico-o-calentador-de-gas/', '¿Y un calentador de gas?'],
    'emisor-termico': ['comparar/acumuladores-o-emisores-termicos/', '¿Emisores o acumuladores?'],
    'suelo-radiante-electrico': ['aparatos/aerotermia/', '¿Y con aerotermia, el de agua?']
  },
  // aparato → [ruta, texto]
  ENLACES: {
    lavadora: [['aparatos/lavavajillas/', 'Lo que gasta un lavavajillas']],
    'termo-electrico': [['cuanto-dura-una-bombona-de-butano/', 'Duchas que da una bombona']],
    'bano-o-ducha': [['comparar/termo-electrico-o-calentador-de-gas/', 'Termo o calentador de gas']],
    'termo-electrico-o-calentador-de-gas': [['cuanto-dura-una-bombona-de-butano/', 'Lo que dura una bombona'], ['aparatos/calefaccion-de-gas/', 'Lo que gasta una caldera de gas']],
    'cocina-de-gas-o-induccion': [['cuanto-dura-una-bombona-de-butano/', 'Lo que dura una bombona']],
    'caldera-de-gasoil-o-pellets': [['cuanto-dura-un-saco-de-pellets/', 'Lo que dura un saco'], ['calefaccion-mas-barata/', 'La calefacción más barata']],
    aerotermia: [['calefaccion-mas-barata/', 'La calefacción más barata'], ['aparatos/suelo-radiante-electrico/', 'Suelo radiante eléctrico'], ['aparatos/termo-electrico/', 'Lo que gasta un termo'], ['comparar/termo-electrico-o-calentador-de-gas/', 'Termo o calentador de gas']],
    'suelo-radiante-electrico': [['aparatos/aerotermia/', 'Lo que gasta la aerotermia'], ['radiador-1000-1500-2000-w/', 'Radiadores por vatios']],
    'chimenea-electrica': [['aparatos/calefactor/', 'Lo que gasta un calefactor'], ['calefaccion-mas-barata/', 'La calefacción más barata']],
    ventilador: [['aparatos/ventilador-de-techo/', 'Ventilador de techo']],
    'ventilador-de-techo': [['aparatos/ventilador/', 'Ventilador de pie'], ['comparar/ventilador-o-aire-acondicionado/', 'Ventilador o aire acondicionado']],
    'aire-acondicionado-portatil': [['frigorias/', '¿Cuántas frigorías necesito?'], ['aparatos/aire-acondicionado/', 'Aire acondicionado de pared']],
    ordenador: [['aparatos/ordenador-gaming/', 'Ordenador gaming']],
    'ordenador-gaming': [['aparatos/ordenador/', 'Ordenador de sobremesa'], ['potencia/', '¿Saltará la luz?']],
    router: [['aparatos/cargador-del-movil/', 'Cargador del móvil']],
    hervidor: [['aparatos/cafetera/', 'Lo que gasta una cafetera']],
    calefactor: [['radiador-1000-1500-2000-w/', 'Tabla por vatios'], ['calefaccion-mas-barata/', 'La calefacción más barata']],
    'radiador-de-aceite': [['radiador-1000-1500-2000-w/', 'Tabla por vatios'], ['calefaccion-mas-barata/', 'La calefacción más barata']],
    'emisor-termico': [['radiador-1000-1500-2000-w/', 'Tabla por vatios'], ['potencia/', '¿Saltará la luz?']],
    'estufa-de-pellets': [['cuanto-dura-un-saco-de-pellets/', 'Lo que dura un saco'], ['calefaccion-mas-barata/', 'La calefacción más barata']],
    'estufa-de-butano': [['cuanto-dura-una-bombona-de-butano/', 'Lo que dura una bombona'], ['calefaccion-mas-barata/', 'La calefacción más barata']],
    'calefaccion-de-gas': [['comparar/termo-electrico-o-calentador-de-gas/', 'Termo o calentador de gas'], ['aparatos/calefaccion-de-gasoil/', 'Lo que gasta la de gasoil'], ['calefaccion-mas-barata/', 'La calefacción más barata']],
    'calefaccion-de-gasoil': [['aparatos/calefaccion-de-gas/', 'Lo que gasta la de gas'], ['calefaccion-mas-barata/', 'La calefacción más barata']],
    'bomba-de-calor': [['aparatos/aerotermia/', 'Lo que gasta la aerotermia'], ['frigorias/', '¿Cuántas frigorías necesito?'], ['calefaccion-mas-barata/', 'La calefacción más barata']],
    'aire-acondicionado': [['frigorias/', '¿Cuántas frigorías necesito?'], ['aparatos/aire-acondicionado-portatil/', 'Aire portátil']],
    'pellets-o-aire-acondicionado': [['cuanto-dura-un-saco-de-pellets/', 'Lo que dura un saco']],
    'estufa-de-butano-o-radiador-electrico': [['cuanto-dura-una-bombona-de-butano/', 'Lo que dura una bombona'], ['radiador-1000-1500-2000-w/', 'Radiadores por vatios']],
    'calefactor-o-radiador-de-aceite': [['radiador-1000-1500-2000-w/', 'Tabla por vatios']]
  }
};
