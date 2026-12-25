'use strict';
// Puerta de los enlaces. Pasa los datos a la página que toca y los quita de la dirección y del historial.
// Aquí no se carga nada de fuera ni se cuenta la visita, para que los datos del enlace no salgan de este navegador.
{
  const s = location.hash.slice(1), destino = { e: '/pedir', g: '/pedir', c: '/ver', r: '/calendario', j: '/calendario' }[s[0]];
  const di = t => { document.getElementById('app').textContent = t; };
  if (!destino || s[1] !== '.') di('Este enlace está incompleto. Vuelve al mensaje y tócalo otra vez, o pide que te lo manden de nuevo.');
  else {
    try { sessionStorage.setItem('vacaciones-equipo-enlace', s); location.replace(destino); } catch { di('Tu navegador no deja abrir este enlace. Prueba fuera del modo privado o con otro navegador.'); }
  }
}
