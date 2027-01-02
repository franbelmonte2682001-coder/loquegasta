(function(){
'use strict';
var C=window.MAPA,$=function(i){return document.getElementById(i)},panel=$('panel'),caja=$('hoja'),m=null,pinta={},tinta=Hoja.COL[0],juego=null;
if(C.d)m=C.d;
function trae(){return m?Promise.resolve(m):fetch(C.datos).then(function(r){if(!r.ok)throw r;return r.json()}).then(function(d){return m=d})}
function val(n,d){var i=panel.querySelector('input[name='+n+']:checked');return i?i.value:d}
function op(){var o={titulo:C.titulo,credito:C.credito,marca:C.marca,ver:val('ver','mudo'),color:val('color','blanco'),idioma:val('idioma','es'),sale:val('sale','todo')};
  ['capitales','municipios','contorno','islas','comunidades','mar','silueta','iberica','vecinos','sincauces','lineas'].forEach(function(k){o[k]=!!($(k)&&$(k).checked)});if(o.color=='pintar')o.pinta=pinta;return o}
/* examen al azar: modelo A y modelo B, cada uno con su hoja para escribir, y las soluciones de los dos juntas */
var sor=null,clave='';
function modelos(o){if(!sor||clave!=o.sale){sor=Hoja.sorteo(m,o,10,Math.random);clave=o.sale}return['A','B'].map(function(l,i){return{m:Hoja.examen(m,o,sor[i]),o:Object.assign({},o,{ver:'numeros',sale:'todo',titulo:C.titulo+', modelo '+l})}})}
function primera(o){if(o.ver!='examen')return Hoja.hoja(m,o);var x=modelos(o)[0];return Hoja.hoja(x.m,x.o)}
function hojas(){var o=op();if(o.ver=='examen'){var M=modelos(o),h=[],k=m.sitios?'sitios':m.rios?'rios':'regiones',j={agua:null};M.forEach(function(x){h.push(Hoja.hoja(x.m,x.o),Hoja.lista(x.m,x.o))});
  j[k]=[].concat.apply([],M.map(function(x,i){return x.m[k].filter(function(r){return r.n}).sort(function(a,b){return a.n-b.n}).map(function(r){return Object.assign({},r,{n:'AB'[i]+r.n})})}));h.push(Hoja.lista(Object.assign({},m,j),Object.assign({},o,{sale:'todo'}),1));return h}
  var h=[Hoja.hoja(m,o)];if(o.ver=='numeros'){h.push(Hoja.lista(m,o));h.push(Hoja.lista(m,o,1))}return h}
function dibuja(){return trae().then(function(){var o=op();if(juego)o={titulo:C.titulo,credito:C.credito,marca:C.marca,ficha:false,pinta:juego.pinta,mar:o.mar};
  var con=document.activeElement&&caja.contains(document.activeElement)&&document.activeElement.getAttribute('data-r'),vivo=juego||o.color=='pintar';
  caja.innerHTML=Hoja.aSVG(primera(o),m,vivo?' role="group" aria-label="Elige una zona del mapa"':' role="img" aria-label="'+C.h1+'"');
  /* con el teclado: tabulador para moverse, Intro o espacio para elegir */
  if(vivo)[].forEach.call(caja.querySelectorAll('path[data-r]'),function(t){var z=region(t);if(!z||juego&&!z.n)return;t.setAttribute('tabindex',0);t.setAttribute('role','button');t.setAttribute('aria-label',juego?'Zona '+z.n:z.nombre);if(z.id==con)t.focus()});
  caja.className=juego?'jugando':o.color=='pintar'?'pintando':'';
  if($('otroex'))$('otroex').hidden=o.ver!='examen';if($('tintas'))$('tintas').hidden=o.color!='pintar'||!!juego}).catch(function(){avisa('No se ha podido cargar el mapa. Recarga la página.')})}
function region(t){var id=t.getAttribute('data-r');return m.regiones.filter(function(r){return String(r.id)==id})[0]}
function avisa(t){var j=$('juego');j.hidden=false;j.textContent=t}
var T=$('tintas');if(T){Hoja.COL.concat('#ffffff').forEach(function(c,i){var b=document.createElement('button');b.type='button';b.style.setProperty('--c',c);if(i==7){b.className='goma';b.textContent='goma'}b.setAttribute('aria-label',i==7?'Goma, borrar':'Lápiz '+['naranja','verde','rojo','morado','amarillo','azul','marrón'][i]);b.setAttribute('aria-pressed',i==0);b.onclick=function(){tinta=c;[].forEach.call(T.children,function(x){x.setAttribute('aria-pressed',x==b)})};T.appendChild(b)})}
if($('otro'))$('otro').onclick=function(){sor=null;dibuja()};
panel.addEventListener('change',function(){if(juego)acaba();dibuja()});panel.addEventListener('submit',function(e){e.preventDefault()});
/* la región tocada, o la más cercana si es diminuta */
function toca(e){var t=e.target.closest&&e.target.closest('path[data-r]');var s=caja.querySelector('svg'),q=s.createSVGPoint();q.x=e.clientX;q.y=e.clientY;q=q.matrixTransform(s.getScreenCTM().inverse());var ap=m.w>m.h,x=q.x-100,y=q.y-(ap?250:260);
  var cerca=null,dm=70;m.regiones.forEach(function(r){if(!r.n||r.a>2500)return;var d=Math.hypot(r.x-x,r.y-y);if(d<dm){dm=d;cerca=r}});
  if(cerca&&(!t||dm<28))return cerca;return t?region(t):cerca}
caja.addEventListener('click',function(e){if(!m||(!juego&&val('color')!='pintar'))return;elige(toca(e))});
caja.addEventListener('keydown',function(e){if((e.key!='Enter'&&e.key!=' ')||!e.target.getAttribute('data-r'))return;e.preventDefault();elige(region(e.target))});
function elige(r){if(!r)return;
  if(juego){if(r.n)responde(r);return}if(tinta=='#ffffff')delete pinta[r.id];else pinta[r.id]=tinta;dibuja()}
function siguiente(){if(!juego.cola.length){avisa('Has acertado '+juego.bien+' de '+juego.total+' a la primera.');juego.fin=1;return}juego.r=juego.cola.shift();juego.fallo=0;pide()}
function pide(x){var j=$('juego');j.hidden=false;j.textContent='';var s=document.createElement('small');s.textContent=(juego.total-juego.cola.length)+' de '+juego.total;j.appendChild(s);if(x)j.appendChild(document.createTextNode(x+' '));j.appendChild(document.createTextNode('Toca: '));var b=document.createElement('b');b.textContent=juego.r.nombre;j.appendChild(b)}
function responde(r){if(juego.fin)return;if(r==juego.r){juego.pinta[r.id]=juego.fallo?'#fff0a6':'#a9d68c';if(!juego.fallo)juego.bien++;siguiente()}else{juego.fallo++;if(juego.fallo>2){juego.pinta[juego.r.id]='#e58a80';var n=juego.r.nombre;siguiente();if(!juego.fin)pide('En rojo, '+n+'.')}else pide('Eso es '+r.nombre+'.')}dibuja()}
function acaba(){juego=null;document.body.classList.remove('juega');$('juego').hidden=true;var b=$('practica');if(b){b.setAttribute('aria-pressed','false');b.textContent='Practicar en pantalla'}}
if($('practica'))$('practica').onclick=function(){var b=this;if(juego){acaba();dibuja();return}trae().then(function(){var l=m.regiones.filter(function(r){return r.n});for(var i=l.length-1;i>0;i--){var k=Math.floor(Math.random()*(i+1)),t=l[i];l[i]=l[k];l[k]=t}l=l.slice(0,20);juego={cola:l,total:l.length,bien:0,pinta:{}};document.body.classList.add('juega');b.setAttribute('aria-pressed','true');b.textContent='Dejar de practicar';siguiente();dibuja();var y=$('juego').getBoundingClientRect();if(y.bottom>innerHeight||y.top<0)caja.scrollIntoView({block:'start'})})};
function comprime(s){var b=Hoja.aBytes(s);return new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer().then(function(a){a=new Uint8Array(a);var o='';for(var i=0;i<a.length;i+=8192)o+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return o})}
function hazPDF(){return trae().then(function(){var h=hojas(),o={titulo:C.titulo,marca:C.marca,papel:val('papel','A4')};if(typeof CompressionStream=='undefined')return Hoja.aPDF(h,m,o);
  var t=[];Hoja.aPDF(h,m,Object.assign({},o,{comprime:function(s){t.push(s);return''}}));return Promise.all(t.map(comprime)).then(function(c){var i=0;return Hoja.aPDF(h,m,Object.assign({},o,{comprime:function(){return c[i++]}}))})}).then(function(s){return new Blob([Hoja.aBytes(s)],{type:'application/pdf'})})}
function guarda(b,n){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},6e4)}
function nombre(x){var v=val('ver','mudo');return'mapa-'+C.base+(v=='mudo'?'':'-'+v)+(x=='pdf'&&val('papel','A4')!='A4'?'-'+val('papel'):'')+'.'+x}
if(C.d){['baja','imprime','foto'].forEach(function(i){$(i).addEventListener('click',function(e){e.stopImmediatePropagation();avisa('En esta vista de prueba no se puede imprimir ni descargar. En la web sí.')},true)})}
$('baja').onclick=function(){hazPDF().then(function(b){guarda(b,nombre('pdf'))}).catch(falla)};
function falla(){avisa('No se ha podido preparar. Mira si tienes conexión y vuelve a intentarlo.')}
function llena(pa){var va=+(/^x(\d)$/.exec(pa)||[])[1]||0;$('impreso').innerHTML=m?hojas().map(function(h){return va?Hoja.junta(h,m,va):Hoja.aSVG(h,m)}).join(''):caja.innerHTML;var v=m?{width:m.w,height:m.h}:caja.querySelector('img')||{width:297,height:210},s=$('tam')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'tam'}));s.textContent='@page{size:'+(va?'A4':pa)+' '+(v.width>v.height==(va!=2)?'landscape':'portrait')+';margin:0}'}
/* Ctrl+P sin pasar por el botón */
addEventListener('beforeprint',function(){llena(val('papel','A4').replace(/^mural.*/,'A4'))});
/* si el navegador no abre la impresora (pasa dentro de otras aplicaciones del móvil), el PDF hace el mismo servicio */
var ha=0;addEventListener('beforeprint',function(){ha=1});
function hecho(){var o=op();if(val('papel','A4')!='A4'||o.capitales||o.municipios||o.contorno||o.islas||o.comunidades||o.mar||o.silueta||o.iberica||o.vecinos||o.sincauces||o.lineas||!/^(blanco|relieve)$/.test(o.color)||o.idioma!='es'||o.ver=='examen'||m.sitios&&o.color!='relieve'||o.sale!='todo')return null;return'../'.repeat(C.datos.split('../').length-1)+'pdf/mapa-mudo-'+C.base+{mudo:'',nombres:'-con-nombres',numeros:'-numerado',capitales:'-con-capitales'}[o.ver]+'.pdf'}
function ayuda(b){var a=$('ayuda');a.hidden=ha&&!matchMedia('(pointer:coarse)').matches;if(a.hidden)return;var h=hecho(),x=document.createElement('a');x.href=h||'#';x.textContent='abre el PDF';if(h)x.target='_blank';else x.onclick=function(e){e.preventDefault();$('baja').click()};a.textContent='¿No ha salido la impresora? Entonces ';a.appendChild(x);a.appendChild(document.createTextNode(' e imprímelo desde ahí.'));b.after(a)}
function imprime(b){var pa=val('papel','A4');trae().then(function(){
  if(/^mural/.test(pa)){hazPDF().then(function(b){guarda(b,nombre('pdf'))}).catch(falla);return}
  llena(pa);ha=0;print();setTimeout(function(){ayuda(b)},300)}).catch(falla)}
$('imprime').onclick=$('imprime2').onclick=function(){imprime(this)};$('baja2').onclick=function(){$('baja').click()};
/* los de «Listos para imprimir» marcan sus opciones y salen a la impresora */
var LISTO={'-examen':['ver-examen'],'-con-nombres':['ver-nombres'],'-numerado':['ver-numeros'],'-con-capitales':['ver-capitales'],'-comunidades':['comunidades'],'-comunidades-colores':['ver-nombres','color-comunidades','mar'],'-regiones':['color-comunidades'],'-zonas':['color-comunidades'],'-mares':['color-comunidades'],'-mares-con-nombres':['ver-nombres','color-comunidades','mar'],'-costas':['color-comunidades'],'-costas-con-nombres':['ver-nombres','color-comunidades','mar'],'-regiones-con-nombres':['ver-nombres','color-comunidades','mar'],'-zonas-con-nombres':['ver-nombres','color-comunidades','mar'],'-vertientes':['color-comunidades'],'-vertientes-con-nombres':['ver-nombres','color-comunidades','mar'],'-sin-rios':['sincauces'],'-ecuador-y-tropicos':['lineas'],'-ecuador-y-tropicos-con-nombres':['lineas','ver-nombres','mar'],'-ecuador-y-tropicos-numerado':['lineas','ver-numeros'],'-gris':['color-gris'],'-sin-relieve':['color-blanco'],'-solo-espana':['silueta'],'-con-mares-y-vecinos':['vecinos','mar'],'-peninsula-iberica':['iberica'],'-cuatro':['papel-x4'],'-solo-rios':['sale-rios'],'-ocho-grandes':['sale-grandes'],'-ocho-grandes-numerado':['sale-grandes','ver-numeros'],'-sin-afluentes-numerado':['sale-mar','ver-numeros'],'-solo-rios-numerado':['sale-rios','ver-numeros'],'-solo-montanas':['sale-tierra'],'-solo-montanas-numerado':['sale-tierra','ver-numeros'],'-colores':['ver-nombres','color-colores','mar'],'-colores-mudo':['color-colores'],'-municipios':['municipios'],'-estados':['municipios'],'-contorno':['contorno'],'-islas':['islas']};
[].forEach.call(document.querySelectorAll('[data-k]'),function(b){b.onclick=function(){if(juego)acaba();panel.reset();if(b.getAttribute('data-k')=='-examen')sor=null;(LISTO[b.getAttribute('data-k')]||[]).forEach(function(i){if($(i))$(i).checked=true});rotulo();dibuja();imprime(b)}});
/* la barra de abajo del móvil se quita cuando el botón grande ya está a la vista */
if(window.IntersectionObserver)new IntersectionObserver(function(e){document.querySelector('.barra').classList.toggle('fu',e[0].isIntersecting)}).observe($('imprime'));
$('foto').onclick=function(){trae().then(function(){var h=primera(op()),i=new Image();i.onload=function(){var c=document.createElement('canvas');c.width=h.w;c.height=h.h;c.getContext('2d').drawImage(i,0,0,h.w,h.h);c.toBlob(function(b){guarda(b,nombre('png'))})};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(Hoja.aSVG(h,m,' width="'+h.w+'" height="'+h.h+'"'))}).catch(falla)};
function rotulo(){var t=/^mural/.test(val('papel'))?'Bajar los '+val('papel').slice(5)+' folios':'Imprimir';['imprime','imprime2'].forEach(function(i){$(i).firstChild.textContent=t})}
[].forEach.call(panel.querySelectorAll('input[name=papel]'),function(i){i.addEventListener('change',rotulo)});
if(panel.querySelector('input:checked:not([value=mudo]):not([value=blanco]):not([value=relieve]):not([value=es]):not([value=todo]):not([value=A4])'))dibuja();
/* desde la portada: «Imprimir» trae hasta aquí y abre la impresora */
if(location.hash=='#imprime'){history.replaceState(null,'',location.pathname);scrollTo(0,0);imprime($('imprime'))}
})();
