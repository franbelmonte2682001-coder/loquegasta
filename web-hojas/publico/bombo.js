/* Bombo para cantar el bingo y comprobar cartones impresos. raya() también la usa build.js. La partida se guarda solo en el aparato. */
(function(raiz){
'use strict';
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
/* c: cómo es el bingo (las mismas opciones que la página de cartones). v: lo que hay en el cartón · d: lo que se canta · t: lo que se ve en la lista */
function bolas(c){var l=[],i;if(c.clase=='90'||c.clase=='75'){for(i=1;i<=+c.clase;i++)l.push({v:String(i),d:(c.clase=='75'?'BINGO'[Math.floor((i-1)/15)]+' ':'')+i,t:String(i)});return l}
  return c.lista.map(function(e){return{v:String(e[0]),d:String(e[1]||e[0]),t:/^(sumas|tablas)$/.test(c.base)?e[1]:String(e[0])}})}
function forma(c){return c.clase=='75'?'b75':c.clase=='90'||/^n\d/.test(c.base)?'nums':'pals'}
function raya(c,salen){var h=c.clase=='75'?'BINGO'.split('').map(function(x){return'<li class="ca">'+x+'</li>'}).join(''):'',b=bolas(c);
  if(c.clase=='75'){for(var f=0;f<15;f++)for(var k=0;k<5;k++)h+=uno(b[k*15+f])}else h+=b.map(uno).join('');
  function uno(x){return'<li data-v="'+esc(x.v).replace(/"/g,'&quot;')+'"'+(salen&&salen[x.v]?' class="ya"':'')+'>'+esc(x.t)+'</li>'}return h}
var API={bolas:bolas,raya:raya,forma:forma};
if(typeof module!='undefined'&&module.exports){module.exports=API;return}
var C=raiz.BOMBO,$=function(i){return document.getElementById(i)},F=$('panel'),PAL=raiz.PALABRAS,P=null,B=[],auto=0,seguro=0,habla='speechSynthesis'in window,luz=null;
var M=lee();
function lee(){try{var m=JSON.parse(localStorage.getItem('bombo'));return m&&typeof m=='object'?m:{}}catch(x){return{}}}
function guarda(){try{localStorage.setItem('bombo',JSON.stringify({p:P,voz:F.voz.checked,ritmo:F.ritmo.value}))}catch(x){}}
function dice(t){$('dice').textContent=t}
/* de lo elegido al bingo: q es una de C.tipos o «mias» */
function hazlo(o){return Juegos.prepara('bingo',o,PAL)}
function baraja(n){var a=[];for(var i=0;i<n;i++)a.push(i);for(i=n-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
function nueva(q,o,num){P={q:q,o:o,num:num||0,sale:[],i:0};return empieza()}
function empieza(){para();var c=hazlo(P.o);B=bolas(c);if(B.length<2){dice('Escribe al menos dos palabras, una en cada línea.');$('lista').innerHTML='';$('bola').textContent='';B=[];$('saca').disabled=true;return}
  if(P.sale.length!=B.length||P.sale.some(function(x){return!(x>=0&&x<B.length)})){P.sale=baraja(B.length);P.i=0}
  $('lista').className='lis '+forma(c);$('saca').disabled=false;$('cn').value='';$('carton').innerHTML='';$('hn').value=P.num||'';$('hoja-n').hidden=!!P.de;$('de').hidden=!P.de;if(P.de)$('de').textContent='De la hoja n.º '+P.num+'.';
  todo();guarda();dice(P.i>=B.length?'Ya han salido todas.':P.i?'Seguimos donde lo dejaste.':'Pulsa «Sacar bola» para empezar.')}
function salidas(){var s={};for(var k=0;k<P.i;k++)s[B[P.sale[k]].v]=k+1;return s}
function todo(){$('lista').innerHTML=raya(hazlo(P.o),salidas());var u=P.i?B[P.sale[P.i-1]]:null,b=$('bola');b.textContent=u?u.d:'';if(u&&P.o.dib&&pinta(b,u.d))b.className='dib';else b.className=u?u.d.length<4?'':u.d.length<9?'me':u.d.length<22&&!/[^ ]{9}/.test(u.d)?'pe':'mi':'no';
  var a=[];for(var k=P.i-2;k>=0&&a.length<5;k--)a.push('<li>'+esc(B[P.sale[k]].d)+'</li>');$('antes').innerHTML=a.join('');$('van').textContent=P.i+' de '+B.length;$('saca').disabled=P.i>=B.length;var L=$('lista').querySelector('.ult');if(L)L.classList.remove('ult');if(u)[].forEach.call($('lista').children,function(x){if(x.getAttribute('data-v')==u.v)x.classList.add('ult')});seguro=0;$('nueva').textContent='Empezar otra'}
/* los animales salen dibujados: dibujos.js se pide solo si hacen falta */
var DI=null;function pinta(b,n){if(!DI){DI={};var s=document.createElement('script');s.src='../../dibujos.js';s.onload=function(){var L=raiz.DIBUJOS.l;Object.keys(L).forEach(function(g){L[g].l.forEach(function(e){if(e[1])DI[e[1]]=e[0];DI[e[2]]=e[0]})});if(P&&P.i)todo()};document.head.appendChild(s)}var k=DI[n];if(!k)return 0;b.innerHTML=(k[0]=='='?'<b>'+k.slice(1)+'</b>':'<svg viewBox="-4 -4 308 308" aria-hidden="true">'+(k[0]=='#'?'<rect x="10" y="30" width="280" height="240" stroke="#111" stroke-width="6" fill="'+k+'"/>':'<path d="'+raiz.DIBUJOS.d[k]+'"/>')+'</svg>')+'<span>'+esc(n)+'</span>';return 1}
var LE={B:'be',I:'i',N:'ene',G:'ge',O:'o'},CI='cero uno dos tres cuatro cinco seis siete ocho nueve'.split(' ');
function canta(x){if(!habla||!F.voz.checked)return;var c=P.o,t=x.d,id=c.idi||'es';if(c.clase=='75')t=LE[x.d[0]]+', '+x.v;else if(/^\d\d$/.test(t))t=t+'. '+CI[t[0]]+', '+CI[t[1]];else t=t.replace(/ \+ /g,' más ').replace(/ × /g,' por ');
  try{var s=speechSynthesis,u=new SpeechSynthesisUtterance(t),v=s.getVoices().filter(function(q){return q.lang.slice(0,2).toLowerCase()==id});u.lang=v[0]?v[0].lang:id=='en'?'en-GB':'es-ES';var m=v.filter(function(q){return q.localService&&q.lang.toLowerCase()==(navigator.language||'').toLowerCase()})[0]||v.filter(function(q){return q.localService})[0]||v[0];if(m)u.voice=m;u.rate=.9;s.cancel();s.speak(u)}catch(e){}}
function saca(){if(!P||P.i>=B.length)return para();P.i++;var x=B[P.sale[P.i-1]];todo();var b=$('bola');b.classList.remove('cae');void b.offsetWidth;b.classList.add('cae');canta(x);dice(P.i>=B.length?'Era la última: han salido todas.':'');guarda();if($('carton').firstChild)mira(1);if(P.i>=B.length)para()}
function para(){clearInterval(auto);auto=0;$('saca').textContent='Sacar bola';if(luz){luz.release().catch(function(){});luz=null}}
$('saca').onclick=function(){if(auto){para();dice('Parado. Pulsa «Sacar bola» para seguir.');return}var s=+F.ritmo.value;saca();if(s&&P.i<B.length){auto=setInterval(saca,s*1000);this.textContent='Parar';if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){if(auto)luz=l;else l.release()},function(){})}};
$('nueva').onclick=function(){if(P.i&&P.i<B.length&&!seguro){para();this.textContent='¿Borrar esta?';seguro=1;var b=this;setTimeout(function(){if(seguro){seguro=0;b.textContent='Empezar otra'}},4000);return}P.sale=[];P.i=0;empieza()};
F.addEventListener('submit',function(e){e.preventDefault()});
F.addEventListener('change',function(e){var n=e.target.name;if(n=='voz'){if(!F.voz.checked&&habla)speechSynthesis.cancel();guarda()}else if(n=='ritmo'){para();guarda()}else if(n=='que')elige()});
var reloj;F.palabras.addEventListener('input',function(){clearTimeout(reloj);reloj=setTimeout(elige,500)});
function elige(){var q=F.que.value;$('mias').hidden=q!='mias';if(q=='mias')nueva(q,{clase:'lista',base:'propias',lado:4,libre:false,letra:'normal',papel:'A4',titulo:'',palabras:F.palabras.value});else nueva(q,Object.assign({},C.tipos[q]))}
/* comprobar: se vuelve a crear el cartón con su número de hoja y se tacha lo que ha salido */
function mira(calla){var k=parseInt($('cn').value,10),n=P.de?P.num:parseInt($('hn').value,10),Z=$('carton');if(!(k>0)||k>5000){if(!calla){Z.innerHTML='';dice('Escribe el número del cartón: está debajo, en pequeño.')}return}
  if(!(n>0)||n>999999){if(!calla){Z.innerHTML='';dice('Escribe también el número de hoja: está abajo a la izquierda, después de «N.º».')}return}
  var o=Object.assign({},hazlo(P.o),{cartones:k}),t=Juegos.total('bingo',o),g=Juegos.una('bingo',o,n,t-1,{}).dato,c=g[g.length-1],s=salidas(),falta=[],lin=[];
  c.forEach(function(f,i){var q=f.filter(function(v){return v!=null&&v!=='*'&&v!==''&&!s[v]});falta=falta.concat(q);if(!q.length)lin.push(i+1)});
  var r=!P.i?'Todavía no ha salido ninguna bola.':!falta.length?'¡Bingo! Ha salido todo.':(lin.length?(lin.length>1?'Líneas buenas: ':'Línea buena: ')+'fila '+lin.join(' y ')+'. ':'No hay línea. ')+(falta.length==1?'Para el bingo le falta uno: ':'Para el bingo le faltan '+falta.length+': ')+falta.slice(0,6).join(', ')+(falta.length>6?'…':'.');
  Z.innerHTML='<p class="res'+(P.i&&(!falta.length||lin.length)?' si':'')+'">'+esc(r)+'</p><table class="ct'+(P.o.clase=='90'?' n90':'')+'"><caption>Cartón '+k+'</caption>'+c.map(function(f){return'<tr>'+[].map.call(Array.from(f),function(v){return v==null?'<td class="va"></td>':'<td'+(v==='*'||s[v]?' class="ya"':'')+'>'+(v==='*'?'Libre':esc(v))+'</td>'}).join('')+'</tr>'}).join('')+'</table><p class="nota2">¿No es igual que el de papel? Entra en el bombo desde la página donde hiciste los cartones.</p>'}
$('comprueba').addEventListener('submit',function(e){e.preventDefault();para();mira()});
document.addEventListener('keydown',function(e){if(e.key!=' '||e.ctrlKey||e.metaKey||/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName))return;e.preventDefault();$('saca').click()});
var Q=$('grande'),Z=$('bombo');if(!Z.requestFullscreen)Q.hidden=true;else{Q.onclick=function(){if(document.fullscreenElement)document.exitFullscreen();else Z.requestFullscreen()};document.addEventListener('fullscreenchange',function(){Q.textContent=document.fullscreenElement?'Salir':'Pantalla completa'})}
addEventListener('pagehide',function(){para();if(habla)speechSynthesis.cancel()});
if(!habla)F.voz.parentNode.hidden=true;else speechSynthesis.getVoices();
if(M.voz===false)F.voz.checked=false;if(M.ritmo&&[].some.call(F.ritmo.options,function(o){return o.value==M.ritmo}))F.ritmo.value=M.ritmo;
/* se llega desde una página de cartones con su bingo y su número de hoja detrás de #, que no llega al servidor */
function llega(){var t=(/^#b=(.+)/.exec(location.hash)||[])[1];if(!t)return;history.replaceState(null,'',location.pathname);try{var v=JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,'+').replace(/_/g,'/'))))),o=v[1];if(!(v[0]>0&&v[0]<1e6)||!o||!/^(90|75|lista)$/.test(o.clase)||o.clase=='lista'&&o.base!='propias'&&!(PAL[o.base]&&PAL[o.base].l))return;
    var w={clase:o.clase,base:o.base,lado:Math.max(2,Math.min(6,+o.lado||4)),libre:!!o.libre,letra:o.letra=='grande'?'grande':'normal',papel:'A4',titulo:'',palabras:String(o.palabras||'').slice(0,6000)};if(o.dib)w.dib=1;if(o.idi=='en')w.idi='en';return{q:o.clase=='lista'?o.base=='propias'?'mias':o.base:o.clase,o:w,n:Math.floor(v[0]),r:v[2]}}catch(x){}}

var L=llega(),S=M.p,vale=S&&S.o&&Array.isArray(S.sale)&&S.i>=0;
try{if(vale&&(S.q=='mias'||C.tipos[S.q])&&(!L||S.num==L.n&&JSON.stringify(S.o)==JSON.stringify(L.o))){P=S;empieza()}else throw 0}catch(x){if(L){P={q:L.q,o:L.o,num:L.n,de:1,sale:[],i:0};empieza()}else nueva('90',Object.assign({},C.tipos['90']))}
if(L&&[].some.call(F.ritmo.options,function(o){return o.value==L.r}))F.ritmo.value=L.r;
if(C.tipos[P.q]||P.q=='mias')F.que.value=P.q;if(P.o.palabras)F.palabras.value=P.o.palabras;$('mias').hidden=P.q!='mias';
})(this);
