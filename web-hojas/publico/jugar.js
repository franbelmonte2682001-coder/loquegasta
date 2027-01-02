/* La sopa de letras, jugada en la pantalla. pinta() también la usa build.js. */
(function(raiz){
'use strict';
var ROT=['#ffd84a','#a5e08f','#93d5f5','#f8b0c8','#f9bf85'];
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function pinta(r,o){var d=r.dato,n=d.n,s='',pis=o.modo=='pistas',hu=o.modo=='hueco',J=raiz.Juegos||hu&&require('./juegos.js');
  for(var y=0;y<n;y++){var xs=[];for(var x=0;x<n;x++)xs.push(x*10+5);s+='<text x="'+xs.join(' ')+'" y="'+(y*10+7.4)+'">'+(o.caja=='min'?d.g.slice(y*n,y*n+n).join('').toLowerCase():d.g.slice(y*n,y*n+n).join(''))+'</text>'}
  return'<div class="marcha"><b id="van">0 de '+d.puestas.length+'</b><span id="crono">0:00</span></div><div class="reja"><svg id="reja" viewBox="0 0 '+n*10+' '+n*10+'" style="--n:'+n+'" tabindex="0" role="application" aria-label="Cuadrícula de letras. Muévete con las flechas y pulsa Intro en la primera letra y en la última de cada palabra."><g id="marcas"></g><path id="trazo"/><g text-anchor="middle" font-size="7">'+s+'</g><rect id="cursor" width="10" height="10" hidden/></svg></div>'+
  '<p id="dice" role="status">Pasa el dedo o el ratón por la palabra. También vale tocar la primera letra y la última.</p><ul id="busca"'+(pis?' class="pis"':'')+'>'+d.puestas.map(function(p){return'<li>'+(pis?esc(p.e.p)+' ('+p.e.w.length+') <b></b>':hu?esc(J.hueco(o.tema,p.e.v).toLowerCase())+' <b></b>':esc(p.e.v))+'</li>'}).join('')+'</ul>'+
  '<div class="ayuda"><button type="button" id="pista">Dame una pista</button><button type="button" id="envia">Enviar esta sopa</button></div>'}
var quita=null;
/* c: la caja · r: la hoja creada · al: {envia, otra} */
function empieza(c,r,o,al){
  if(quita)quita();c.innerHTML=pinta(r,o);
  var d=r.dato,n=d.n,q=function(i){return c.querySelector('#'+i)},R=q('reja'),T=q('trazo'),K=q('cursor'),li=q('busca').children,hechas=[],pistas=0,seg=0,corre=false,ini=null,baja=null,fin=null,cur=[0,0];
  var reloj=setInterval(function(){if(corre&&!document.hidden){seg++;q('crono').textContent=hora()}},1000);quita=function(){clearInterval(reloj)};
  function hora(){return Math.floor(seg/60)+':'+('0'+seg%60).slice(-2)}
  function dice(t){q('dice').textContent=t}
  function donde(e){var b=R.getBoundingClientRect();return[(e.clientX-b.left)/b.width*n,(e.clientY-b.top)/b.height*n]}
  function casilla(p){return p.map(function(v){return Math.max(0,Math.min(n-1,Math.floor(v)))})}
  /* la recta más parecida a lo que marca el dedo, sin salirse */
  function recta(a,p){var x=p[0]-a[0]-.5,y=p[1]-a[1]-.5,k=Math.max(Math.abs(x),Math.abs(y));if(k<.6)return a.slice();var g=Math.round(Math.atan2(y,x)/(Math.PI/4)),dx=Math.round(Math.cos(g*Math.PI/4)),dy=Math.round(Math.sin(g*Math.PI/4));k=Math.round(k);while(k&&(a[0]+dx*k<0||a[1]+dy*k<0||a[0]+dx*k>=n||a[1]+dy*k>=n))k--;return[a[0]+dx*k,a[1]+dy*k]}
  function linea(a,b){return'M'+(a[0]*10+5)+' '+(a[1]*10+5)+'L'+(b[0]*10+5.01)+' '+(b[1]*10+5)}
  function enseña(a,b){T.setAttribute('d',a?linea(a,b||a):'')}
  function lee(a,b){var x=b[0]-a[0],y=b[1]-a[1],k=Math.max(Math.abs(x),Math.abs(y)),s='';if(x&&y&&Math.abs(x)!=Math.abs(y))return'';for(var i=0;i<=k;i++)s+=d.g[(a[1]+(k?y/k*i:0))*n+a[0]+(k?x/k*i:0)];return s}
  function prueba(a,b){var s=lee(a,b),v=s.split('').reverse().join(''),i=-1;d.puestas.forEach(function(p,j){if(p.e.w==s||p.e.w==v)i=j});ini=null;enseña();if(i<0||hechas[i])return false;
    hechas[i]=1;var m=document.createElementNS('http://www.w3.org/2000/svg','path'),van=hechas.filter(Boolean).length,e=d.puestas[i].e;m.setAttribute('d',linea(a,b));m.setAttribute('stroke',ROT[(van-1)%ROT.length]);q('marcas').appendChild(m);
    li[i].className='ya';if(li[i].querySelector('b'))li[i].querySelector('b').textContent=e.v;q('van').textContent=van+' de '+d.puestas.length;dice('Bien: '+e.v+'.');if(van==d.puestas.length)acaba();return true}
  function acaba(){corre=false;clearInterval(reloj);c.classList.add('fin');dice('¡Sopa terminada! '+(d.puestas.length==1?'Una palabra':d.puestas.length+' palabras')+' en '+hora()+(pistas?pistas==1?', con una pista.':', con '+pistas+' pistas.':', sin pistas.'));
    var b=q('pista');b.textContent='Jugar otra';b.onclick=al.otra}
  /* con casillas muy pequeñas el dedo mueve la página y se marca tocando los extremos */
  function menuda(){return R.getBoundingClientRect().width/n<20&&n>22||R.parentNode.scrollWidth>R.parentNode.clientWidth+1}
  c.classList.remove('fin');R.parentNode.classList.toggle('grande',n>22);
  if(n>22&&menuda())dice('Toca la primera letra de la palabra y luego la última.');
  function toque(a){corre=!c.classList.contains('fin');if(ini&&(ini[0]!=a[0]||ini[1]!=a[1])){if(!prueba(ini,a)){ini=a;enseña(a)}}else if(ini){ini=null;enseña()}else{ini=a;enseña(a)}}
  R.onpointerdown=function(e){if(e.button||c.classList.contains('fin'))return;K.setAttribute('hidden','');baja=casilla(donde(e));fin=baja;corre=true;if(e.pointerType=='touch'&&menuda())return;try{R.setPointerCapture(e.pointerId)}catch(x){}if(!ini)enseña(baja)};
  R.onpointermove=function(e){if(!baja||e.pointerType=='touch'&&menuda())return;var f=recta(baja,donde(e));if(f[0]!=baja[0]||f[1]!=baja[1]||fin!=baja){fin=f;enseña(baja,f)}};
  R.onpointerup=function(){if(!baja)return;var a=baja,b=fin;baja=null;if(a[0]==b[0]&&a[1]==b[1])toque(a);else prueba(a,b)};
  R.onpointercancel=function(){baja=null;enseña(ini)};
  R.onkeydown=function(e){var m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){cur=[Math.max(0,Math.min(n-1,cur[0]+m[0])),Math.max(0,Math.min(n-1,cur[1]+m[1]))]}else if(e.key=='Enter'||e.key==' '){if(!c.classList.contains('fin'))toque(cur.slice())}else return;e.preventDefault();K.removeAttribute('hidden');K.setAttribute('x',cur[0]*10);K.setAttribute('y',cur[1]*10)};
  q('pista').onclick=function(){var f=d.puestas.map(function(p,i){return i}).filter(function(i){return!hechas[i]}),i=f[Math.floor(Math.random()*f.length)],p=d.puestas[i],m=document.createElementNS('http://www.w3.org/2000/svg','circle');pistas++;corre=true;m.setAttribute('cx',p.s[0]*10+5);m.setAttribute('cy',p.s[1]*10+5);m.setAttribute('r',4.6);R.appendChild(m);setTimeout(function(){m.remove()},4000);
    if(menuda())R.parentNode.scrollLeft=(p.s[0]+.5)/n*R.getBoundingClientRect().width-R.parentNode.clientWidth/2;dice((o.modo=='pistas'||o.modo=='hueco'?'Una palabra de '+p.e.w.length+' letras':p.e.v)+' empieza en el círculo.')};
  q('envia').onclick=function(){al.envia(dice)}}
var API={pinta:pinta,empieza:empieza,para:function(){if(quita)quita();quita=null}};
if(typeof module!='undefined'&&module.exports)module.exports=API;else raiz.Jugar=API;
})(this);
