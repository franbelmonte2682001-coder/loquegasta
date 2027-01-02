/* Compone la hoja del mapa (una lista de trazos y textos en décimas de milímetro) y la saca en SVG o en PDF.
   Lo usan la página y el generador: lo que se ve es lo que se imprime. */
(function(raiz){
'use strict';
var W='278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
function ancho(s,t){var a=0,b=s.normalize('NFD');for(var i=0;i<b.length;i++){var c=b.charCodeAt(i);if(c>=0x300&&c<0x370)continue;a+=c>31&&c<127?W[c-32]:c==0x2019?222:556}return a*t/1000}
var COL=['#ffcf74','#b1de8b','#ffaa99','#cdb8f2','#fff07d','#9bd8ef','#e3c39b'];
var MAR='#dcecf5';
/* mapas físicos: un tono por altura (0, 200, 500, 1.000 y 2.000 m) */
var ALTO={relieve:['#d5e6bb','#f1ecb8','#f5d897','#e3b177','#bd8656','#8f5a35'],gris:['#ffffff','#ececec','#d8d8d8','#bcbcbc','#949494','#6b6b6b']};
var TIPO={sierra:'montañas',llano:'meseta, valle o llanura',pico:'pico',cabo:'cabo','río':'río',lago:'lago'};
function tipo(r){return r.va?(/^bahía/.test(r.va)?'río, a la ':'río, al ')+r.va:/^(Gran )?Desierto/.test(r.nombre)?'desierto':TIPO[r.tipo]}
function parte(s){var p=s.split(' ');if(p.length<2)return null;var m=null;for(var i=1;i<p.length;i++){var a=p.slice(0,i).join(' '),b=p.slice(i).join(' '),w=Math.max(ancho(a,1),ancho(b,1));if(!m||w<m.w)m={w:w,l:[a,b]}}return m.l}

/* las capitales con su punto; la comunidad que tiene dos sedes lleva las dos */
function ciudades(m){var l=[];m.regiones.forEach(function(r){var c=r.cap||[],t=c.length>1?(r.capital||'').split(' y '):[r.capital];c.forEach(function(p,i){if(t[i])l.push({nombre:t[i],x:p[0],y:p[1],w:0,h:0,a:r.a,rio:1,ciu:1})})});return l}

var ROM=['I','II','III','IV','V','VI'];
function rotulos(m,o,L){
  var puestos=[],fuera=[];
  function choca(b){if(b[0]<4||b[1]<4||b[2]>m.w-4||b[3]>m.h-4)return true;for(var i=0;i<puestos.length;i++){var q=puestos[i];if(b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1])return true}return false}
  function caja(x,y,w,h){return[x-w/2-5,y-h/2-3,x+w/2+5,y+h/2+3]}
  function escribe(ls,x,y,t,est){var h=t*1.08;ls.forEach(function(s,i){L.push({t:'x',x:x,y:y+(i-(ls.length-1)/2)*h+t*.35,s:s,z:t,al:'c',c:est&&est.c||'#111',f:est&&est.f||'n',halo:1})})}
  // los puntos de capital reservan su sitio
  if(o.capitales||o.ver=='capitales')m.regiones.forEach(function(r){(r.cap||[]).forEach(function(c){L.push({t:'c',x:c[0],y:c[1],r:7,re:'#c0271d'});puestos.push([c[0]-10,c[1]-10,c[0]+10,c[1]+10])})});
  if(o.ver!='mudo'&&m.agua&&!m.sinagua)m.agua.forEach(function(a){var ls=o.ver!='numeros'?(ancho(a.nombre,34)>330?parte(a.nombre)||[a.nombre]:[a.nombre]):[a.l];var w=Math.max.apply(0,ls.map(function(s){return ancho(s,34)}));puestos.push(caja(a.x,a.y,w,ls.length*37));escribe(ls,a.x,a.y,34,{c:'#2f6f97',f:'i'})});
  if(o.lineas&&m.lineas&&o.ver!='mudo')m.lineas.forEach(function(a,i){var s=o.ver=='numeros'?ROM[i]:a.nombre;var z=30,X=a.x+(a.al||0)*ancho(s,z)/2;puestos.push(caja(X,a.y,ancho(s,z),z));escribe([s],X,a.y,z,{c:'#a3241b',f:o.ver=='numeros'?'b':'n'})});
  if(o.ver=='mudo')return fuera;
  var R=o.ver=='capitales'?ciudades(m):m.sitios?m.sitios.map(function(r){var g=r.tipo=='sierra'||r.tipo=='llano';return{n:r.n,nombre:r.nombre,x:r.x,y:r.y,w:g?330:0,h:120,a:r.tipo=='sierra'?3:g?2:1,rio:g?0:1,tipo:r.tipo,rumbo:r.rumbo,pon:r.pon,tmax:m.linea?31:35}}):m.rios?m.rios.map(function(r){return{n:r.n,nombre:r.nombre,x:r.x,y:r.y,w:0,h:0,a:r.largo,rio:1}}):m.regiones.slice();
  if(m.rios&&o.ver=='nombres')m.regiones.forEach(function(r){});
  /* un clima sale en varios sitios: el número, en cada trozo */
  if(o.ver=='numeros'||m.clave&&o.ver=='nombres')R.slice().forEach(function(r){(r.mas||[]).forEach(function(q){if(o.ver=='nombres'&&(r.id!='MON'||q[2]<130))return;R.push(Object.assign({},r,{x:q[0],y:q[1],w:q[2],h:q[3],a:1,tmax:31}))})});
  R.sort(function(a,b){return(b.pon?1:0)-(a.pon?1:0)||b.a-a.a});
  R.forEach(function(r){
    if(r.x==null)return;
    var nom=o.idioma&&o.idioma!='es'&&r.otros?r.otros[o.idioma]||r.nombre:r.nombre;
    if(o.ver=='numeros'){if(!r.n)return;nom=String(r.n)}
    if(r.tipo=='cabo'||r.tipo=='pico'){L.push({t:'c',x:r.x,y:r.y,r:6,re:'#222'});puestos.push([r.x-8,r.y-8,r.x+8,r.y+8])}
    var est=r.tipo&&r.tipo!='río'?{c:r.tipo=='sierra'?'#5a2f10':'#111',f:o.ver=='numeros'||r.tipo=='sierra'?'b':'n'}:r.terr?{c:'#777',f:'i'}:r.ciu?{c:'#111',f:'n'}:r.rio?{c:'#1d5f8a',f:o.ver=='numeros'?'b':'i'}:{c:'#111',f:o.ver=='numeros'?'b':'n'};
    var tam=o.ver=='numeros'?[34,30,26]:[46,40,35,31,27,24,21,19].concat(m.sinlinea?[17,15,13]:[]).filter(function(t){return!r.tmax||t<=r.tmax}),ok=false,i,ls,w,h,b;
    /* r.pon: sitio del rótulo fijado a mano [dx, dy, renglones, cuerpo]; el número va sobre el propio lago */
    if(r.pon){var lago=r.tipo=='lago',num=o.ver=='numeros';if(!num||lago){var P=num?[0,0,1,24]:r.pon,te=P[3]||24,lt=P[2]==2?parte(nom):[nom];w=Math.max.apply(0,lt.map(function(s){return ancho(s,te)}));h=lt.length*te*1.08;puestos.push(caja(r.x+P[0],r.y+P[1],w,h));
      if((lago||P[4])&&!num){var ar=Math.abs(P[1])>h?1:0;L.push({t:'c',x:r.x,y:r.y,r:3,re:'#555'},{t:'l',x1:r.x,y1:r.y,x2:r.x+P[0]-(ar?0:(P[0]>0?1:-1)*(w/2+4)),y2:r.y+P[1]-(ar?(P[1]>0?1:-1)*(h/2+1):0),w:1.6,c:'#555'})}
      escribe(lt,r.x+P[0],r.y+P[1],te,est);return}}
    for(i=0;i<tam.length&&!ok&&!r.rio;i++){
      var ops=[[nom]];if(o.ver=='nombres'&&parte(nom))ops.push(parte(nom));
      for(var k=0;k<ops.length&&!ok;k++){ls=ops[k];w=Math.max.apply(0,ls.map(function(s){return ancho(s,tam[i])}));h=ls.length*tam[i]*1.08;
        if(w>r.w*(o.ver=='numeros'?1:m.sinlinea?1.15:1.02)||h>r.h*1.5+6)continue;
        var ds=[0,-.5,.5,-1,1];for(var q=0;q<ds.length&&!ok;q++){b=caja(r.x,r.y+ds[q]*tam[i],w,h);if(!choca(b)){puestos.push(b);escribe(ls,r.x,r.y+ds[q]*tam[i],tam[i],est);ok=true}}}}
    if(ok)return;
    // no cabe dentro: fuera, con una línea fina
    if(o.ver=='nombres'&&(r.terr||m.sinlinea)&&!r.rio){fuera.push(r);return}
    (r.ciu?[34,30,27,24,22]:[o.ver=='numeros'||r.rio?26:21]).forEach(function(t,iz,tz){if(ok)return;var tope=iz<tz.length-1?20:300;w=ancho(nom,t);h=t*1.08;
    for(var rad=r.rio?16:26;rad<=tope&&!ok;rad+=18)for(var g=0;g<24&&!ok;g++){var an=(r.rumbo||0)*Math.PI/180+(g%2?1:-1)*Math.ceil(g/2)*Math.PI/12,cx=Math.cos(an),cy=Math.sin(an);var x=r.x+cx*(rad+w/2*Math.abs(cx)),y=r.y+cy*rad;b=caja(x,y,w,h);if(!choca(b)){puestos.push(b);if(rad>30)L.push({t:'l',x1:r.x,y1:r.y,x2:x-cx*(w/2+4)*(Math.abs(cx)>.35?1:0),y2:y-cy*h/2*(Math.abs(cx)>.35?0:1),w:1.6,c:'#555'});escribe([nom],x,y,t,est);ok=true}}});
    if(!ok)fuera.push(r);
  });
  return fuera}

/* examen: unos cuantos al azar y con los números barajados. que: lista de los elegidos */
function examen(m,o,que){m=filtra(m,o);var k=m.sitios?'sitios':m.rios?'rios':'regiones',x={agua:null};x[k]=m[k].map(function(r){return Object.assign({},r,{n:que.indexOf(r.nombre)+1||null})}).sort(function(a,b){return(a.n||0)-(b.n||0)});return Object.assign({},m,x)}
function sorteo(m,o,cuantos,azar){m=filtra(m,o);var l=(m.sitios||m.rios||m.regiones).filter(function(r){return r.n});if(l.length>120)l=l.slice().sort(function(a,b){return b.a-a.a}).slice(0,110);l=l.map(function(r){return r.nombre});
  for(var i=l.length-1;i>0;i--){var j=Math.floor(azar()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}if(l.length<=cuantos)return[l,l.slice(l.length>>1).concat(l.slice(0,l.length>>1))];return l.length<2*cuantos?[l.slice(0,cuantos),l.slice(-cuantos)]:[l.slice(0,cuantos),l.slice(cuantos,2*cuantos)]}

/* mapa físico con solo una parte: los ríos, o las montañas y llanuras. Los números vuelven a empezar en el 1 */
function filtra(m,o){
  /* mapa de ríos: solo los ocho grandes, o todos los que llegan al mar */
  if(!m.sitios&&m.rios&&/^(grandes|mar)$/.test(o.sale||''))return Object.assign({},m,{rios:m.rios.filter(function(r){return o.sale=='mar'?/^(mar|océano) /.test(r.va):/^(Miño|Duero|Tajo|Guadiana|Guadalquivir|Ebro|Júcar|Segura)$/.test(r.nombre)}).map(function(r,i){return Object.assign({},r,{n:i+1})})});
  if(!m.sitios||!/^(rios|tierra)$/.test(o.sale||''))return m;var agua=o.sale=='rios';
  return Object.assign({},m,{rios:agua?m.rios:[],sitios:m.sitios.filter(function(r){return agua?r.va:/^(sierra|llano|pico)$/.test(r.tipo)}).map(function(r,i){return Object.assign({},r,{n:i+1})})})}

/* Hoja completa. Devuelve {w,h,l:[…]} */
function hoja(m,o){
  o=Object.assign({},o);m=filtra(m,o);
  /* el contorno de España: sin vecinos, o la península entera con Portugal */
  if(o.iberica&&m.iberica){o.titulo='Península ibérica';o.silueta=0;m=Object.assign({},m,{contexto:'',marcos:[],regiones:m.iberica.map(function(d,i){return{id:'P'+i,d:d,x:null}})})}
  /* con el ecuador y los trópicos, los océanos se apartan de las líneas */
  if(o.lineas&&m.corre)m=Object.assign({},m,{agua:m.agua.map(function(a){var c=m.corre[a.nombre]||[0,0];return Object.assign({},a,{x:a.x+c[0],y:a.y+c[1]})})});
  if(o.silueta)o.sincontexto=1;if(o.silueta||o.iberica)o.mar=0;if(o.islas&&m.islas){o.contorno=1;o.ver='mudo'}o.ver=o.ver||'mudo';var ap=m.w>m.h,w=ap?2970:2100,h=ap?2100:2970,L=[],ox=100,oy=ap?250:260,g=(o.grosor||1)*(m.linea||1);
  function mueve(l){l.forEach(function(e){e.dx=ox;e.dy=oy;e.k=m.id});return l}
  var A=[];
  if(o.mar)A.push({t:'r',x:0,y:0,w:m.w,h:m.h,re:MAR});
  var T=m.relieve&&ALTO[o.color||'relieve'];
  if(T){var fino=m.regiones.length>9;
    A.push({t:'p',d:m.contexto,re:T[0],c:T[0],w:.5,corta:1});
    m.regiones.forEach(function(r){if(!m.marcos.length||!r.terr)A.push({t:'p',d:r.d,re:T[0],c:T[0],w:.5,corta:1})});
    m.marcos.forEach(function(b){A.push({t:'r',x:b[0],y:b[1],w:b[2],h:b[3],c:'#777',w2:2.4,re:o.mar?MAR:'#fff'})});
    m.regiones.forEach(function(r){if(m.marcos.length&&r.terr)A.push({t:'p',d:r.d,re:T[0],c:T[0],w:.5,corta:1})});
    m.relieve.forEach(function(d,i){A.push({t:'p',d:d,re:T[i+1],c:T[i+1],w:.5,corta:1})});
    if(m.hielo)A.push({t:'p',d:m.hielo,re:'#fff',c:'#a9bfcb',w:1.4,corta:1});
    A.push({t:'p',d:m.contexto,c:'#77776c',w:1.6,corta:1});
    m.regiones.forEach(function(r){A.push({t:'p',d:r.d,c:fino?'#66665c':'#222',w:fino?1.8:3.2*(m.linea||1),corta:1})});
    if(m.lagos)A.push({t:'p',d:m.lagos,re:o.mar?MAR:o.color=='gris'?'#fff':'#cfe3ee',c:'#2b7db0',w:1.6,corta:1});
  }else{
  var cx=m.contexto&&!o.sincontexto?[{t:'p',d:m.contexto,re:'#f1f1ef',c:'#b9b9b6',w:1.6,corta:1}]:[],mc=m.marcos.map(function(b){return{t:'r',x:b[0],y:b[1],w:b[2],h:b[3],c:'#777',w2:2.4,re:o.mar?MAR:'#fff'}});
  /* m.aparte: los recuadros enseñan también a los vecinos */(m.aparte?mc.concat(cx,mc.map(function(e){return{t:'r',x:e.x,y:e.y,w:e.w,h:e.h,c:e.c,w2:e.w2}})):cx.concat(mc)).forEach(function(e){A.push(e)});
  m.regiones.forEach(function(r){var k=o.pinta&&o.pinta[r.id];var re=k||(o.color=='colores'&&r.c!=null&&!r.terr?COL[r.c%7]:o.color=='comunidades'&&r.cc!=null?COL[r.cc%7]:r.suave||r.terr&&r.id!='C'?'#f1f1ef':'#ffffff');A.push({t:'p',d:r.d,re:re,c:o.contorno?(re=='#ffffff'?'#ffffff':re):r.suave?'#b9b9b6':'#222',w:(r.suave?1.6:3.2)*g,id:r.id,corta:1})});}
  if(m.borde)A.push({t:'p',d:m.borde,c:'#222',w:4.5});
  if(o.municipios&&m.municipios){A.push({t:'p',d:m.municipios,c:'#8a8a86',w:1.5*g});m.regiones.forEach(function(r){A.push({t:'p',d:r.d,c:'#222',w:4*g})})}
  if(m.comus&&(o.comunidades||o.color=='comunidades'))A.push({t:'p',d:m.comus,c:'#111',w:9*g});
  if(o.lineas&&m.lineas)m.lineas.forEach(function(r){A.push({t:'p',d:r.d,c:'#c0271d',w:/^(Ec|Me)/.test(r.nombre)?3.4:2.6,corta:1})});
  if(m.cauces&&!o.sincauces)A.push({t:'p',d:m.cauces,c:'#2b7db0',w:4.4*g,corta:1});
  if(m.rios)m.rios.forEach(function(r){A.push({t:'p',d:r.d,c:'#2b7db0',w:Math.max(3.4,5*g),corta:1})});
  if(o.vecinos&&m.vecinos)m.vecinos.concat(m.agua.map(function(a){return[a.nombre,m.vx&&m.vx[a.l]||a.x,a.y,34,1]})).forEach(function(v){if(o.iberica&&!v[4]&&v[0]!='Portugal'||o.silueta&&!v[4])return;var ls=v[4]&&ancho(v[0],34)>280?parte(v[0]):[v[0]];ls.forEach(function(s,i){A.push({t:'x',x:v[1],y:v[2]+(i-(ls.length-1)/2)*37+12,s:s,z:v[3],al:'c',c:v[4]?'#2f6f97':'#555',f:v[4]?'i':'n',halo:1})})});
  var fuera=rotulos(m,o,A);L=L.concat(mueve(A));
  // cabecera y pie
  if(o.titulo)L.push({t:'x',x:100,y:165,s:o.titulo,z:58,al:'i',c:'#111',f:'b'});
  if(o.ficha!==false){var x0=ap?1870:1100;if(o.titulo&&ancho(o.titulo,58)>x0-160&&!ap){L.push({t:'x',x:100,y:235,s:'Nombre',z:32,al:'i',c:'#333',f:'n'},{t:'l',x1:225,y1:240,x2:1450,y2:240,w:2,c:'#777'},{t:'x',x:1490,y:235,s:'Fecha',z:32,al:'i',c:'#333',f:'n'},{t:'l',x1:1595,y1:240,x2:w-100,y2:240,w:2,c:'#777'})}
    else L.push({t:'x',x:x0,y:165,s:'Nombre',z:32,al:'i',c:'#333',f:'n'},{t:'l',x1:x0+125,y1:170,x2:w-420,y2:170,w:2,c:'#777'},{t:'x',x:w-390,y:165,s:'Fecha',z:32,al:'i',c:'#333',f:'n'},{t:'l',x1:w-290,y1:170,x2:w-100,y2:170,w:2,c:'#777'})}
  if(T){var ley=['0','200','500','1.000','2.000 m'];if(m.relieve.length>4)ley[4]='2.000',ley.push('4.000 m');if(m.hielo)ley.push('hielo');var le=m.hielo?140:150,lx=w/2-(m.hielo?ap?490:372:ley.length>5?ap?405:375:330);ley.forEach(function(t,i){if(t=='hielo')lx+=28;L.push({t:'r',x:lx+i*le,y:h-88,w:44,h:30,re:t=='hielo'?'#fff':T[i],c:'#777',w2:1.5},{t:'x',x:lx+i*le+52,y:h-64,s:t,z:24,al:'i',c:'#333',f:'n'})})}
  /* vertientes: la leyenda, con renglones si el mapa va mudo */
  if(m.vert&&o.color=='comunidades'&&!o.pinta)m.vert.forEach(function(v,i){var x=w-1010,y=h-330+i*62;L.push({t:'r',x:x,y:y,w:58,h:40,re:COL[v[1]],c:'#555',w2:1.5});if(o.ver=='mudo'||o.ver=='numeros')L.push({t:'l',x1:x+80,y1:y+38,x2:x+520,y2:y+38,w:2,c:'#777'});else L.push({t:'x',x:x+80,y:y+32,s:'Vertiente '+v[0].toLowerCase(),z:36,al:'i',c:'#111',f:'n'})});
  /* países por regiones: lo mismo, cada uno con su sitio */
  if(m.zonas&&o.color=='comunidades'&&!o.pinta)m.zonas.forEach(function(v,i){var x=m.zx[0],y=m.zx[1]+i*62;L.push({t:'r',x:x,y:y,w:58,h:40,re:COL[v[1]],c:'#555',w2:1.5});if(o.ver!='nombres')L.push({t:'l',x1:x+80,y1:y+38,x2:x+80+m.zx[2],y2:y+38,w:2,c:'#777'});else L.push({t:'x',x:x+80,y:y+32,s:v[0],z:36,al:'i',c:'#111',f:'n'})});
  /* climas: la leyenda, con renglones si el mapa va mudo */
  if(m.clave&&o.color=='colores'&&!o.pinta)m.clave.forEach(function(v,i){var x=w-820,y=h-520+i*62;L.push({t:'r',x:x,y:y,w:58,h:40,re:COL[v[1]],c:'#555',w2:1.5});if(o.ver!='nombres')L.push({t:'l',x1:x+80,y1:y+38,x2:x+560,y2:y+38,w:2,c:'#777'});else L.push({t:'x',x:x+80,y:y+32,s:v[0],z:36,al:'i',c:'#111',f:'n'})});
  if(m.clave&&o.ver=='nombres'&&o.color!='colores')L.push({t:'x',x:w-820,y:h-180,s:'Las manchas pequeñas son clima de montaña.',z:32,al:'i',c:'#111',f:'n'});
  if(o.islas&&m.islas)m.islas.forEach(function(i){L.push({t:'x',x:ox+i[1],y:oy+i[2],s:i[0],z:i[3],al:'c',c:'#111',f:'n',halo:1})});
  L.push({t:'x',x:100,y:h-62,s:o.credito||'',z:20,al:'i',c:'#777',f:'n'},{t:'x',x:w-100,y:h-62,s:o.marca||'',z:24,al:'d',c:'#444',f:'b'});
  return{w:w,h:h,l:L,fuera:fuera}}

/* Hoja con la lista: renglones para escribir o soluciones */
function lista(m,o,sol){
  m=filtra(m,o);
  var ap=m.w>m.h,w=ap?2970:2100,h=ap?2100:2970,L=[],F=(m.sitios||m.rios||m.regiones).filter(function(r){return r.n});
  var it=F.map(function(r){return{n:String(r.n),a:o.idioma&&o.idioma!='es'&&r.otros?r.otros[o.idioma]||r.nombre:r.nombre,b:m.sitios?tipo(r):m.rios?r.va:m.vert?'vertiente '+r.ca.toLowerCase():r.capital}});
  if(m.agua)m.agua.forEach(function(a){it.push({n:a.l,a:a.nombre,b:''})});if(o.lineas&&m.lineas)m.lineas.forEach(function(a,i){it.push({n:ROM[i],a:a.nombre,b:''})});
  L.push({t:'x',x:100,y:165,s:(o.titulo||'')+(sol?': soluciones':''),z:50,al:'i',c:'#111',f:'b'});
  var y0=290,dis=h-y0-130,cols=ap?3:2;while(Math.ceil(it.length/cols)*(sol?42:62)>dis&&cols<6)cols++;
  var fil=Math.ceil(it.length/cols),paso=Math.min(sol?64:88,dis/fil),cw=(w-200)/cols,z=Math.min(32,paso*.62);
  it.forEach(function(e,i){var c=Math.floor(i/fil),x=100+c*cw,y=y0+(i%fil)*paso;L.push({t:'x',x:x+z*1.9,y:y,s:e.n,z:z,al:'d',c:'#111',f:'b'});
    if(sol){var za=z,t=e.a+(e.b&&e.b!=e.a?' ':'' );var cabe=cw-z*2.6-20;while(ancho(e.a+(e.b&&e.b!=e.a?'  '+e.b:''),za)>cabe&&za>z*.55)za*=.96;L.push({t:'x',x:x+z*2.5,y:y,s:e.a,z:za,al:'i',c:'#111',f:'n'});if(e.b&&e.b!=e.a)L.push({t:'x',x:x+z*2.5+ancho(e.a+'  ',za),y:y,s:e.b,z:za,al:'i',c:'#666',f:'n'})}
    else L.push({t:'l',x1:x+z*2.5,y1:y+4,x2:x+cw-50,y2:y+4,w:2,c:'#888'})});
  L.push({t:'x',x:w-100,y:h-62,s:o.marca||'',z:24,al:'d',c:'#444',f:'b'});
  return{w:w,h:h,l:L}}

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
var LETRA={n:'',b:' font-weight="700"',i:' font-style="italic" font-family="Times New Roman,Times,serif"'};
var NC=0;
function dentro(H){var s='',ab=null;
  H.l.forEach(function(e){var k=e.dx!=null?e.dx+' '+e.dy:null;if(k!==ab){if(ab!==null)s+='</g>';if(k!==null)s+='<g transform="translate('+k+')">';ab=k}
    if(e.t=='p')s+='<path d="'+e.d+'"'+(e.id?' data-r="'+esc(e.id)+'"':'')+' fill="'+(e.re||'none')+'" stroke="'+e.c+'" stroke-width="'+e.w+'"'+(e.corta?' clip-path="url(#k'+(e.k||'')+')"':'')+'/>';
    else if(e.t=='r')s+='<rect x="'+e.x+'" y="'+e.y+'" width="'+e.w+'" height="'+e.h+'" fill="'+(e.re||'none')+'"'+(e.c?' stroke="'+e.c+'" stroke-width="'+e.w2+'"':'')+'/>';
    else if(e.t=='l')s+='<line x1="'+r1(e.x1)+'" y1="'+r1(e.y1)+'" x2="'+r1(e.x2)+'" y2="'+r1(e.y2)+'" stroke="'+e.c+'" stroke-width="'+e.w+'"/>';
    else if(e.t=='c')s+='<circle cx="'+e.x+'" cy="'+e.y+'" r="'+e.r+'" fill="'+e.re+'"/>';
    else if(e.t=='x'&&e.s)s+='<text x="'+r1(e.x)+'" y="'+r1(e.y)+'" font-size="'+r1(e.z)+'"'+(e.al=='c'?' text-anchor="middle"':e.al=='d'?' text-anchor="end"':'')+' fill="'+e.c+'"'+LETRA[e.f]+(e.halo?' class="h"':'')+'>'+esc(e.s)+'</text>'});
  return s+(ab!==null?'</g>':'')}
function r1(v){return Math.round(v*10)/10}
function aSVG(H,m,x){var id=typeof document=='undefined'?m.id:m.id+'-'+(++NC);H.l.forEach(function(e){e.k=id});return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+H.w+' '+H.h+'" font-family="Helvetica,Arial,sans-serif" stroke-linejoin="round"'+(x||'')+'><defs><clipPath id="k'+id+'"><rect width="'+m.w+'" height="'+m.h+'"/></clipPath><style>.h{paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-opacity:.75}</style></defs><rect width="'+H.w+'" height="'+H.h+'" fill="#fff"/>'+dentro(H)+'</svg>'}

/* varios mapas en un folio: 2 (con el folio girado) o 4. Devuelve dónde va cada uno y su escala */
function reparte(H,n){var g=n==2,w=g?H.h:H.w,h=g?H.w:H.h,q=g?Math.SQRT1_2:.5,p=[];for(var i=0;i<n;i++)p.push(H.w>H.h?(g?[0,i*h/2]:[i%2*w/2,(i>>1)*h/2]):(g?[i*w/2,0]:[i%2*w/2,(i>>1)*h/2]));return{w:w,h:h,q:q,p:p,c:g?(H.w>H.h?[[0,h/2,w,h/2]]:[[w/2,0,w/2,h]]):[[0,h/2,w,h/2],[w/2,0,w/2,h]]}}
function junta(H,m,n,x){var R=reparte(H,n);return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+R.w+' '+R.h+'"'+(x||'')+'>'+R.p.map(function(p){return'<g font-family="Helvetica,Arial,sans-serif" stroke-linejoin="round" transform="translate('+r1(p[0])+' '+r1(p[1])+') scale('+R.q+')">'+aSVG(H,m).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')+'</g>'}).join('')+R.c.map(function(c){return'<line x1="'+c[0]+'" y1="'+c[1]+'" x2="'+c[2]+'" y2="'+c[3]+'" stroke="#999" stroke-width="2" stroke-dasharray="14 14"/>'}).join('')+'</svg>'}

/* ---------- PDF ---------- */
var CP={0x2019:0x92,0x2018:0x91,0x201c:0x93,0x201d:0x94,0x2013:0x96,0x2014:0x97,0x2026:0x85,0x20ac:0x80,0x160:0x8a,0x161:0x9a,0x17d:0x8e,0x17e:0x9e,0x152:0x8c,0x153:0x9c};
function cod(s){var o='';for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(CP[c])c=CP[c];else if(c>255){var b=s[i].normalize('NFD').charCodeAt(0);c=b<256?b:63}o+=c==40||c==41||c==92?'\\'+String.fromCharCode(c):String.fromCharCode(c)}return o}
function rgb(h){if(h.length==4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return[1,3,5].map(function(i){return Math.round(parseInt(h.substr(i,2),16)/255*1000)/1000}).join(' ')}
function trazo(H,m){var s='1 j 1 J\n';H.l.forEach(function(e){var X=e.dx||0,Y=e.dy||0;
    if(e.t=='p'){s+='q\n';if(e.corta)s+=X+' '+Y+' '+m.w+' '+m.h+' re W n\n';if(X||Y)s+='1 0 0 1 '+X+' '+Y+' cm\n';var d=e.d.replace(/M(-?\d+) (-?\d+)/g,' $1 $2 m\n').replace(/L(-?\d+) (-?\d+)/g,' $1 $2 l\n').replace(/Z/g,'h\n');if(e.re)s+=rgb(e.re)+' rg ';s+=rgb(e.c)+' RG '+e.w+' w\n'+d+(e.re?'B*':'S')+'\nQ\n'}
    else if(e.t=='r'){s+=(e.re?rgb(e.re)+' rg ':'')+(e.c?rgb(e.c)+' RG '+e.w2+' w ':'')+(e.x+X)+' '+(e.y+Y)+' '+e.w+' '+e.h+' re '+(e.re&&e.c?'B':e.re?'f':'S')+'\n'}
    else if(e.t=='l')s+=rgb(e.c)+' RG '+e.w+' w '+r1(e.x1+X)+' '+r1(e.y1+Y)+' m '+r1(e.x2+X)+' '+r1(e.y2+Y)+' l S\n';
    else if(e.t=='c'){var x=e.x+X,y=e.y+Y,r=e.r,k=r*.5523;s+=rgb(e.re)+' rg '+(x-r)+' '+y+' m '+(x-r)+' '+(y-k)+' '+(x-k)+' '+(y-r)+' '+x+' '+(y-r)+' c '+(x+k)+' '+(y-r)+' '+(x+r)+' '+(y-k)+' '+(x+r)+' '+y+' c '+(x+r)+' '+(y+k)+' '+(x+k)+' '+(y+r)+' '+x+' '+(y+r)+' c '+(x-k)+' '+(y+r)+' '+(x-r)+' '+(y+k)+' '+(x-r)+' '+y+' c f\n'}
    else if(e.t=='x'&&e.s){var f=e.f=='i'?'F3':e.f=='b'?'F2':'F1',a=ancho(e.s,e.z)*(e.f=='b'?1.06:e.f=='i'?.88:1),px=e.x+X-(e.al=='c'?a/2:e.al=='d'?a:0);s+='BT /'+f+' '+r1(e.z)+' Tf 1 0 0 -1 '+r1(px)+' '+r1(e.y+Y)+' Tm ';if(e.halo)s+='1 Tr 1 1 1 RG 5 w ('+cod(e.s)+') Tj 1 0 0 -1 '+r1(px)+' '+r1(e.y+Y)+' Tm 0 Tr ';s+=rgb(e.c)+' rg ('+cod(e.s)+') Tj ET\n'}});return s}
/* paginas: [{hoja, papel:'A4'|'A3'|'mural4'|'mural9'}]; comprime(bytesComoTexto) opcional */
function aPDF(hojas,m,op){op=op||{};var K=72/254,ob=[],pag=[];function mete(s){ob.push(s);return ob.length}
  mete('');mete('');['Helvetica','Helvetica-Bold','Times-Italic'].forEach(function(f){mete('<</Type/Font/Subtype/Type1/BaseFont/'+f+'/Encoding/WinAnsiEncoding>>')});
  hojas.forEach(function(H,ih){var c=trazo(H,H.m||m),flt='';if(op.comprime){c=op.comprime(c);flt='/Filter/FlateDecode'}
    var fx=mete('<</Type/XObject/Subtype/Form/BBox[0 0 '+H.w+' '+H.h+']/Resources<</Font<</F1 3 0 R/F2 4 0 R/F3 5 0 R>>>>'+flt+'/Length '+c.length+'>>\nstream\n'+c+'\nendstream');
    var n=ih==0&&/^mural/.test(op.papel||'')?Math.sqrt(+op.papel.slice(5)):1,esc_=op.papel=='A3'?Math.SQRT2:1,pw=H.w*K*esc_,ph=H.h*K*esc_,va=/^x[24]$/.test(op.papel||'')?reparte(H,+op.papel[1]):null;if(va){pw=va.w*K;ph=va.h*K}
    for(var f=0;f<n;f++)for(var k=0;k<n;k++){var s;if(va)s='q '+K+' 0 0 '+(-K)+' 0 '+ph+' cm '+va.p.map(function(p){return'q '+va.q+' 0 0 '+va.q+' '+r1(p[0])+' '+r1(p[1])+' cm /M Do Q '}).join('')+'0.6 G 2 w [14 14] 0 d '+va.c.map(function(c){return c[0]+' '+c[1]+' m '+c[2]+' '+c[3]+' l S '}).join('')+'Q';else if(n==1)s='q '+(K*esc_)+' 0 0 '+(-K*esc_)+' 0 '+ph+' cm /M Do Q';
      else{ // cada folio enseña su trozo; 8 mm de margen blanco y 6 mm que se repiten para pegar
        var mg=80,so=60,uw=H.w-2*mg,uh=H.h-2*mg,tw=n*uw-(n-1)*so,th=n*uh-(n-1)*so,q=Math.min(tw/(H.w-120),th/(H.h-120)),x0=k*(uw-so),y0=f*(uh-so);
        s='q '+K+' 0 0 '+(-K)+' 0 '+ph+' cm q '+mg+' '+mg+' '+uw+' '+uh+' re W n q '+q+' 0 0 '+q+' '+(mg-x0-60*q)+' '+(mg-y0-60*q)+' cm /M Do Q Q 0.6 G 1.5 w '+(k?mg+so+' 20 m '+(mg+so)+' 70 l S ':'')+(f?'20 '+(mg+so)+' m 70 '+(mg+so)+' l S ':'')+'BT /F1 22 Tf 1 0 0 -1 '+mg+' '+(H.h-35)+' Tm 0.45 g ('+cod('Folio '+(f*n+k+1)+' de '+n*n+(k||f?'. Monta este folio sobre el anterior hasta las rayitas.':'.'))+') Tj ET Q'}
      var st=mete('<</Length '+s.length+'>>\nstream\n'+s+'\nendstream');pag.push(mete('<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+pw.toFixed(2)+' '+ph.toFixed(2)+']'+(op.enlace&&n==1&&!va?'/Annots[<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect['+[pw-620*K*esc_,45*K*esc_,pw-40*K*esc_,130*K*esc_].map(function(v){return v.toFixed(1)}).join(' ')+']/A<</S/URI/URI('+op.enlace+')>>>>]':'')+'/Resources<</XObject<</M '+fx+' 0 R>>/Font<</F1 3 0 R>>>>/Contents '+st+' 0 R>>'))}});
  ob[0]='<</Type/Catalog/Pages 2 0 R/Lang(es-ES)/ViewerPreferences<</DisplayDocTitle true>>>>';ob[1]='<</Type/Pages/Count '+pag.length+'/Kids['+pag.map(function(p){return p+' 0 R'}).join(' ')+']>>';
  var inf=mete('<</Title('+cod(op.titulo||'Mapa')+')/Creator('+cod(op.marca||'')+')>>');
  var s='%PDF-1.5\n%\xe2\xe3\xcf\xd3\n',pos=[];ob.forEach(function(b,i){pos.push(s.length);s+=(i+1)+' 0 obj\n'+b+'\nendobj\n'});var x=s.length;s+='xref\n0 '+(ob.length+1)+'\n0000000000 65535 f \n'+pos.map(function(p){return('000000000'+p).slice(-10)+' 00000 n \n'}).join('')+'trailer\n<</Size '+(ob.length+1)+'/Root 1 0 R/Info '+inf+' 0 R>>\nstartxref\n'+x+'\n%%EOF';
  return s}
function aBytes(s){var b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;return b}
var API={hoja:hoja,examen:examen,sorteo:sorteo,junta:junta,lista:lista,aSVG:aSVG,aPDF:aPDF,aBytes:aBytes,ancho:ancho,COL:COL,ALTO:ALTO,tipo:tipo};
if(typeof module!='undefined'&&module.exports)module.exports=API;else raiz.Hoja=API;
})(this);
