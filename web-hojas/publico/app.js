(function(){
'use strict';
var C=window.PAGINA,$=function(i){return document.getElementById(i)},F=$('panel'),caja=$('hoja'),PAL=window.PALABRAS,num=C.num,vista=C.juega?'jugar':'hoja',primera=null,tarea=0;
var CARTA='MX CO CL VE US PR GT CR PA DO SV HN NI PH CA'.split(' ');
function op(){var o=Object.assign({},C.o);[].forEach.call(F.elements,function(e){var n=e.name;if(!n||n=='num')return;
  if(e.type=='checkbox'&&e.hasAttribute('data-multi')){if(e===F.querySelector('[name='+n+']'))o[n]=[];if(e.checked)o[n].push(+e.value)}
  else o[n]=e.type=='checkbox'?e.checked:e.value!==''&&!isNaN(e.value)&&e.tagName=='SELECT'?+e.value:e.value});
  if(o.tablas&&!o.tablas.length)o.tablas=[1,2,3,4,5,6,7,8,9,10];return Juegos.prepara(C.tipo,o,PAL)}
function azar(){return 10000+Math.floor(Math.random()*90000)}
function avisa(t){$('aviso').textContent=t||'';$('aviso').hidden=!t}
function falta(o){if(C.tipo=='sopa'&&o.crea){if(!o.lista.length)return'Escribe al menos una palabra de tres letras.';var d=primera.dato.puestas.map(function(p){return p.e.v}),f=o.lista.filter(function(e){return d.indexOf(e[0])<0}).map(function(e){return e[0]});if(F.modo&&F.modo.value=='pistas'&&o.modo!='pistas')return'Para usar pistas, escríbelas así: «luna: Gira alrededor de la Tierra».';if(f.length)return'No salen: '+f.join(', ')+'. Son demasiado largas o están dentro de otra palabra.'}
  if(C.tipo=='crucigrama'&&o.crea){if(o.lista.length<2)return'Escribe al menos dos palabras. Por ejemplo, «luna: Gira alrededor de la Tierra».';var pu=primera.dato.puestas.map(function(p){return p.e.v}),no=o.lista.filter(function(e){return pu.indexOf(e[0])<0}).map(function(e){return e[0]}),si=o.lista.filter(function(e){return!e[1]}).length;if(no.length)return'No se han podido cruzar: '+no.join(', ')+'. Pulsa «Otra distinta» o quita alguna.';if(si)return si==1?'Falta la pista de una palabra. Ponla detrás de dos puntos.':'Faltan las pistas de '+si+' palabras. Ponlas detrás de dos puntos.'}
  if(/^(hasta|animales|ingles)$/.test(o.base)&&+F.lado.value>o.lado)return'Con '+(o.dib?o.lista.length+(o.base=='ingles'?' palabras':' animales'):o.hasta+' números')+', el cartón puede tener como mucho '+o.lado+' × '+o.lado+'.';
  if(C.tipo=='bingo'&&o.base=='propias'&&o.lista.length){var n=o.lado*o.lado-(o.libre&&o.lado%2?1:0);if(o.lista.length<n)return'Faltan '+(n-o.lista.length)+' palabras para llenar el cartón. Los huecos salen en blanco.';if(o.lista.length<n+4&&o.cartones>4)return'Con tan pocas palabras los cartones se parecerán mucho. Pon alguna más.'}return''}
function dibuja(){tarea++;var o=op();if(C.juega){document.querySelector('.escribe').hidden=o.tema!='mias';F.tam.disabled=o.tema=='mias'}try{primera=Juegos.una(C.tipo,o,num,0,{})}catch(x){avisa('Eso no se puede hacer. Prueba con otra opción.');return}
  var h=primera;if(vista=='sol'&&primera.sol)h=Juegos.soluciones([primera],o,num)[0];
  caja.innerHTML=Hoja.aSVG(h,' role="img" aria-label="'+(vista=='sol'?'Solución. ':'')+C.h1.replace(/"/g,'')+'"');
  var n=Juegos.total(C.tipo,o),s=o.sol&&primera.sol?Math.ceil(n/(n==1?1:4)):0,fi=C.tipo=='bingo'&&o.fichas&&(o.clase!='lista'||o.lista.length)?Juegos.bombo(o).length:0,t=n+s+fi;
  $('cuantas').textContent=t>1?'En total, '+t+' folios'+(s?s>1?', '+s+' de soluciones':', uno con la solución':fi?fi>1?', '+fi+' de fichas':', uno de fichas':''):'';
  if($('num'))$('num').value=num;avisa(falta(o));juega(o);alBombo(o)}
/* el bombo recibe este mismo bingo y su número de hoja, detrás de #, que no llega al servidor */
function alBombo(o){if(C.tipo!='bingo')return;var he=o.base=='hasta'||!!o.dib,v=[num,{clase:o.clase,base:he?'propias':o.base,lado:o.lado,libre:!!o.libre,letra:o.letra,palabras:he?o.lista.map(function(x){return x[0]}).join('\n'):o.base=='propias'?o.palabras:'',dib:o.dib?1:undefined,idi:o.idi}],t=btoa(unescape(encodeURIComponent(JSON.stringify(v)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');[].forEach.call(document.querySelectorAll('.abombo'),function(a){a.href=a.href.split('#')[0]+'#b='+t})}
/* jugar en la pantalla */
function juega(o){var j=$('juego');if(!j)return;var si=vista=='jugar'&&primera.dato.puestas.length>0;j.hidden=!si;caja.hidden=si;caja.parentNode.classList.toggle('jugando',si);if(si)Jugar.empieza(j,primera,o,{otra:function(){$('otra').click()},envia:envia});else Jugar.para()}
function pon(v){vista=v;[].forEach.call($('ver').children,function(x){x.setAttribute('aria-pressed',x.value==v)})}
/* la sopa va entera dentro del enlace, detrás de #, que no llega al servidor */
function envia(dice){var v={};[].forEach.call(F.elements,function(e){if(e.name&&e.name!='num'&&!e.disabled&&(e.name!='palabras'||!C.juega||F.tema.value=='mias'))v[e.name]=e.type=='checkbox'?e.checked:e.value});
  var t=btoa(unescape(encodeURIComponent(JSON.stringify([num,v])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),u=location.href.split('#')[0]+'#j='+t;
  function copia(){return navigator.clipboard.writeText(u).then(function(){dice('Enlace copiado. Pégalo donde quieras: quien lo abra jugará a esta misma sopa.')})}
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:'Sopa de letras',text:'¿Encuentras todas las palabras?',url:u}).catch(function(x){if(x.name!='AbortError')copia().catch(no)});else if(navigator.clipboard)copia().catch(no);else no();
  function no(){prompt('Copia este enlace:',u)}}
function recibe(t){try{var v=JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,'+').replace(/_/g,'/')))));if(v[0]>0&&v[0]<1e6)num=Math.floor(v[0]);[].forEach.call(F.elements,function(e){var x=v[1][e.name];if(x==null||e.name=='num')return;if(e.type=='checkbox')e.checked=x===true;else if(e.tagName=='SELECT'){if([].some.call(e.options,function(p){return p.value==x}))e.value=x}else e.value=String(x).slice(0,6000)});return true}catch(x){return false}}
function junta(rs,o){var h=rs.slice();if(o.sol&&rs[0].sol)h=h.concat(Juegos.soluciones(rs,o,num));if(C.tipo=='bingo'&&o.fichas&&(o.clase!='lista'||o.lista.length))h=h.concat(Juegos.bombo(o));return h}
Hoja.alImprimir(function(){var o=op(),mem={};return junta(Hoja.seguidas(Juegos.total(C.tipo,o),function(i){return Juegos.una(C.tipo,o,num,i,mem)}),o)});
/* todas las hojas, a trozos para que el móvil no se pare */
function todas(){var o=op(),n=Juegos.total(C.tipo,o),rs=[],mem={},yo=++tarea,i=0;return new Promise(function(ok,no){(function sigue(){if(yo!=tarea)return no('otra');try{var t=Date.now();while(i<n&&Date.now()-t<60)rs.push(Juegos.una(C.tipo,o,num,i++,mem));if(i<n){avisa('Preparando la hoja '+i+' de '+n+'…');setTimeout(sigue,0);return}
  avisa(falta(o));ok({h:junta(rs,o),o:o})}catch(x){no(x)}})()})}
function hazPDF(){return todas().then(function(r){return Hoja.aBlob(r.h,C.h1)})}
function falla(x){if(x!='otra')avisa('No se ha podido preparar. Vuelve a intentarlo.')}
function guarda(b,n){if(C.vista){var no=function(){avisa('En esta vista de prueba no se puede bajar desde aquí. En la web sí.')};
    if(!window.claude||!claude.use)return no();return claude.use('downloads').then(function(d){if(!d)return no();return d.save({filename:n,data:b}).catch(function(){avisa('No se ha guardado el PDF.')})},no)}
  Hoja.guarda(b,n)}
$('baja').onclick=function(){hazPDF().then(function(b){return guarda(b,C.base+(C.tipo=='papel'?'':'-'+num)+'.pdf')}).then(ofrece).catch(falla)};
/* al terminar se ofrece la siguiente hoja */
function ofrece(){if($('sigue'))$('sigue').hidden=false}
/* lo que se ve ahora mismo, hoja o solución */
if($('foto'))$('foto').onclick=function(){var o=op(),h=vista=='sol'&&primera.sol?Juegos.soluciones([primera],o,num)[0]:primera;Hoja.aImagen(h).then(function(b){return guarda(b,C.base+'-'+num+(vista=='sol'?'-solucion':'')+'.png')}).catch(falla)};
$('imprime').onclick=function(){if(C.vista){avisa('En esta vista de prueba no se puede imprimir. Baja el PDF. En la web sí se podrá.');return}
  todas().then(function(r){Hoja.imprime(r.h);ofrece()}).catch(falla)};
if($('otra'))$('otra').onclick=function(){if($('sigue'))$('sigue').hidden=true;num=azar();dibuja()};
[].forEach.call(document.querySelectorAll('#ver button'),function(b){b.onclick=function(){pon(b.value);dibuja()}});
var reloj;document.addEventListener('input',function(e){clearTimeout(reloj);if(e.target.form!=F||e.target.name=='num')return;reloj=setTimeout(dibuja,e.target.tagName=='SELECT'||e.target.type=='checkbox'?0:350)});
F.addEventListener('change',function(e){if(e.target.name!='num')return;var v=parseInt(e.target.value,10);if(v>0&&v<1e6){num=v;dibuja()}else e.target.value=num});
F.addEventListener('submit',function(e){e.preventDefault()});
/* los navegadores recuerdan lo elegido al volver atrás */
var pais=((navigator.language||'').split('-')[1]||'').toUpperCase();if(F.papel&&CARTA.indexOf(pais)>=0&&F.papel.value=='A4')F.papel.value='carta';
else if(!F.papel&&CARTA.indexOf(pais)>=0)C.o.papel='carta';
var llega=$('juego')&&(/^#j=(.+)/.exec(location.hash)||[])[1]||$('juego')&&history.state&&history.state.j,suya=llega&&recibe(llega);
if(suya||location.hash=='#jugar'&&$('juego')){history.replaceState(suya?{j:llega}:null,'',location.pathname);pon('jugar');dibuja()}
else if(C.juega){num=azar();dibuja()}
else if(JSON.stringify(op())!=JSON.stringify(Juegos.prepara(C.tipo,C.o,PAL)))dibuja();else {primera=Juegos.una(C.tipo,op(),num,0,{});alBombo(op())}
/* se llega desde «Imprimir» en la portada */
if(location.hash=='#imprime'){history.replaceState(null,'',location.pathname);$('imprime').click()}
})();
