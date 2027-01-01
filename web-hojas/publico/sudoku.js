/* Sudokus para jugar. pinta() y raya() también las usa build.js. La partida se guarda solo en el aparato. */
(function(raiz){
'use strict';
function pinta(g){var h=g.map(function(v,i){var f=Math.floor(i/9),c=i%9;return'<div role="gridcell" class="'+(v?'da':'')+(c%3==2&&c<8?' ld':'')+(f%3==2&&f<8?' lb':'')+'" tabindex="'+(i?-1:0)+'" aria-label="Fila '+(f+1)+', columna '+(c+1)+(v?': '+v:'')+'">'+(v||'')+'</div>'}),o='';for(var f=0;f<81;f+=9)o+='<div role="row">'+h.slice(f,f+9).join('')+'</div>';return o}
/* el sudoku del día: el lunes fácil y el domingo extremo */
var SEM=['extremo','facil','facil','medio','medio','dificil','experto'];
function deldia(d,ext){var n=d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate(),k=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),v=SEM[d.getDay()];return{f:n,nivel:v,n:v=='extremo'?ext[Math.floor(k/7)%ext.length]:n}}
var API={pinta:pinta,deldia:deldia,SEM:SEM};
if(typeof module!='undefined'&&module.exports){module.exports=API;return}
var C=raiz.SUDOKU,$=function(i){return document.getElementById(i)},B=$('tab'),K=casillas(),T=Juegos.tb(9),NOM={facil:'fácil',medio:'medio',dificil:'difícil',experto:'experto',extremo:'extremo'},DIAS='domingo lunes martes miércoles jueves viernes sábado'.split(' ');
var M=lee(),P=null,sel=-1,notas=false,pasos=[],reloj,seguro=0,mal={};
function lee(){var m;try{m=JSON.parse(localStorage.getItem('sudokus'))}catch(x){}m=m&&typeof m=='object'?m:{};m.p=m.p||{};m.mejor=m.mejor||{};m.dias=m.dias||{};return m}
function guarda(){try{localStorage.setItem('sudokus',JSON.stringify(M))}catch(x){}}
function casillas(){return[].slice.call(B.querySelectorAll('[role=gridcell]'))}
function dice(t){$('dice').textContent=t}
function hora(s){return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function clave(d){return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()}
function resta(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d}
function otro(){return C.nivel=='extremo'?C.ext[Math.floor(Math.random()*C.ext.length)]:10000+Math.floor(Math.random()*890000)}
function papel(){var p=((navigator.language||'').split('-')[1]||'').toUpperCase();return'MX CO CL VE US PR GT CR PA DO SV HN NI PH CA'.split(' ').indexOf(p)<0?'A4':'carta'}
function hoja(){return Juegos.una('sudoku',{papel:papel(),lado:9,nivel:P.nivel,porhoja:1,hojas:1,nombre:false,titulo:'Sudoku '+NOM[P.nivel]},P.n,0,{})}
var pes=document.querySelector('.nivs [aria-current]');pes.parentNode.scrollLeft=pes.offsetLeft-pes.parentNode.offsetLeft-60;
/* k: dónde se guarda (el nivel o el día) */
function abre(k,nivel,n){var q=M.p[k];P=q&&q.n==n&&q.nivel==nivel&&q.v&&q.v.length==81&&q.no&&q.no.length==81?q:{n:n,nivel:nivel,v:Array(81).fill(0),no:Array(81).fill(0),t:0,pi:0};var S=hoja().dato[0];P.k=k;M.p[k]=P;Object.defineProperty(P,'S',{value:S,enumerable:false,configurable:true,writable:true});
  pasos=[];mal={};sel=-1;notas=false;B.innerHTML=pinta(S.g);K=casillas();
  /* se queda con la partida de cada nivel y las de los últimos días */
  Object.keys(M.p).filter(function(x){return+x}).sort().slice(0,-10).forEach(function(x){delete M.p[x]});
  todo();guarda();clearInterval(reloj);reloj=setInterval(function(){if(!P.fin&&!document.hidden&&P.ya){P.t++;$('crono').textContent=hora(P.t);if(P.t%5==0)guarda()}},1000);
  dice(P.fin?'Este ya lo tienes resuelto, en '+hora(P.t)+'.':P.v.some(Boolean)?'Aquí lo dejaste. Se guarda solo.':(C.dia?'Nivel '+NOM[nivel]+'. ':'')+'Toca una casilla y luego un número.')}
function val(i){return P.S.g[i]||P.v[i]}
function todo(){var s=sel<0?0:val(sel),cu=Array(10).fill(0);
  K.forEach(function(e,i){var v=val(i),c=e.classList,h='';cu[v]++;if(!P.S.g[i]){if(v)h=v;else if(P.no[i]){h='<i>';for(var k=1;k<10;k++)h+='<s>'+(P.no[i]>>k&1?k:'')+'</s>';h+='</i>'}if(e.innerHTML!=h)e.innerHTML=h;e.setAttribute('aria-label','Fila '+(Math.floor(i/9)+1)+', columna '+(i%9+1)+(v?': '+v+', tuyo':P.no[i]?', con notas':', vacía'))}
    c.toggle('sel',i==sel);c.toggle('ve',sel>=0&&i!=sel&&T.p[sel].indexOf(i)>=0);c.toggle('ig',!!s&&v==s&&i!=sel);c.toggle('mal',!!mal[i]);e.tabIndex=i==(sel<0?0:sel)?0:-1;e.setAttribute('aria-selected',i==sel)});
  [].forEach.call($('pad').children,function(b,i){b.disabled=!!P.fin||cu[i+1]>8});$('notas').setAttribute('aria-pressed',notas);$('deshace').disabled=!pasos.length||!!P.fin;['notas','borra','pista','comprueba'].forEach(function(x){$(x).disabled=!!P.fin});
  $('van').textContent='Quedan '+cu[0];$('crono').textContent=hora(P.t);B.classList.toggle('fin',!!P.fin);$('otro').textContent=C.dia?'Jugar otro':'Otro sudoku';seguro=0}
function apunta(){pasos.push([P.v.slice(),P.no.slice()]);if(pasos.length>200)pasos.shift();P.ya=1}
function pon(n){if(P.fin)return;if(sel<0){dice('Primero toca una casilla vacía.');return}if(P.S.g[sel])return;
  if(notas&&n){if(P.v[sel])return;apunta();P.no[sel]^=1<<n}
  else{if(!n&&!P.v[sel]&&!P.no[sel])return;apunta();P.v[sel]=P.v[sel]==n?0:n;if(!n)P.no[sel]=0;if(P.v[sel])limpia(sel,n)}
  delete mal[sel];todo();guarda();acaba()}
/* al poner un número, se borra de las notas de su fila, columna y cuadro */
function limpia(i,n){P.no[i]=0;T.p[i].forEach(function(q){P.no[q]&=~(1<<n)})}
function fallos(){return K.map(function(_,i){return i}).filter(function(i){return P.v[i]&&P.v[i]!=P.S.s[i]})}
function acaba(){for(var i=0;i<81;i++)if(!val(i))return;var f=fallos();if(f.length){dice('Está lleno, pero '+(f.length==1?'hay un número mal.':'hay '+f.length+' números mal.')+' Pulsa «Comprobar» para verlos.');return}
  P.fin=1;sel=-1;var t='¡Resuelto en '+hora(P.t)+'!'+(P.pi?P.pi==1?' Con una pista.':' Con '+P.pi+' pistas.':'');
  if(C.dia){M.dias[P.k]=M.dias[P.k]||(P.k==clave(new Date())?2:1);var r=racha();t+=r>1?' Llevas '+r+' días seguidos. Mañana hay otro.':' Mañana hay otro.'}
  else if(!P.pi){var m=M.mejor[P.nivel];if(!m||P.t<m){M.mejor[P.nivel]=P.t;t+=m?' Es tu mejor tiempo.':''}else t+=' Tu mejor tiempo es '+hora(m)+'.'}
  guarda();todo();dice(t);if(C.dia)semana()}
/* solo cuentan los días resueltos en su fecha */
function racha(){var n=0,i=M.dias[clave(resta(0))]==2?0:1;while(M.dias[clave(resta(i))]==2){n++;i++}return n}
function semana(){var h='';for(var i=6;i>=0;i--){var d=resta(i),k=clave(d),x=M.dias[k];h+='<button type="button" value="'+i+'" aria-pressed="'+(P.k==k)+'" aria-label="'+DIAS[d.getDay()]+' '+d.getDate()+(x?', resuelto':'')+'"'+(x?' class="he"':'')+'><span>'+DIAS[d.getDay()][0].toUpperCase()+'</span>'+d.getDate()+'</button>'}$('semana').innerHTML=h;var r=racha(),e=API.deldia(new Date(P.k/1e4,Math.floor(P.k/100)%100-1,P.k%100,12),C.ext);$('racha').textContent=DIAS[new Date(P.k/1e4,Math.floor(P.k/100)%100-1,P.k%100,12).getDay()].replace(/^./,function(c){return c.toUpperCase()})+', nivel '+NOM[e.nivel]+'.'+(r?' Racha: '+r+(r==1?' día.':' días.'):'')}
function dia(i){var e=API.deldia(resta(i),C.ext);abre(e.f,e.nivel,e.n);semana()}
B.addEventListener('click',function(e){var c=e.target.closest('[role=gridcell]');if(!c||P.fin)return;sel=K.indexOf(c);todo()});
B.addEventListener('focusin',function(e){var i=K.indexOf(e.target);if(i>=0&&i!=sel&&!P.fin&&e.target.matches(':focus-visible')){sel=i;todo()}});
document.addEventListener('keydown',function(e){if(e.ctrlKey||e.metaKey||e.altKey){if(e.key=='z'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('deshace').click()}return}if(!P||P.fin)return;
  var m={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];if(m){var s=sel<0?0:sel;if(sel<0&&!B.contains(document.activeElement))return;if(m==-1&&s%9==0||m==1&&s%9==8||s+m<0||s+m>80){e.preventDefault();return}sel=s+m;e.preventDefault();K[sel].focus();todo();return}
  if(/^[1-9]$/.test(e.key))pon(+e.key);else if(e.key=='Backspace'||e.key=='Delete'||e.key=='0'){if(sel>=0)e.preventDefault();pon(0)}else if(e.key=='n'||e.key=='N')$('notas').click()});
$('pad').onclick=function(e){var b=e.target.closest('button');if(b)pon(+b.value)};
$('notas').onclick=function(){notas=!notas;todo();dice(notas?'Notas: los números se apuntan en pequeño.':'Notas quitadas.')};
$('borra').onclick=function(){pon(0)};
$('deshace').onclick=function(){var x=pasos.pop();if(!x||P.fin)return;P.v=x[0];P.no=x[1];mal={};todo();guarda()};
$('pista').onclick=function(){var v=K.map(function(_,i){return i}).filter(function(i){return val(i)!=P.S.s[i]});if(!v.length)return;var i=v.indexOf(sel)>=0?sel:v[Math.floor(Math.random()*v.length)];apunta();P.pi++;P.v[i]=P.S.s[i];limpia(i,P.v[i]);sel=i;delete mal[i];todo();guarda();dice('Aquí va un '+P.v[i]+'.');acaba()};
$('comprueba').onclick=function(){var f=fallos();mal={};f.forEach(function(i){mal[i]=1});todo();dice(!P.v.some(Boolean)?'Todavía no has puesto ninguno.':f.length?f.length==1?'Hay un número mal: está en rojo.':'Hay '+f.length+' números mal: están en rojo.':'Todo lo que has puesto está bien.')};
$('otro').onclick=function(){if(C.dia){location.href=C.otro;return}if(!P.fin&&P.v.filter(Boolean).length>4&&!seguro){this.textContent='¿Dejar este?';seguro=1;var b=this;setTimeout(function(){if(seguro){seguro=0;b.textContent='Otro sudoku'}},4000);return}abre(C.nivel,C.nivel,otro())};
$('envia').onclick=function(){var u=location.href.split('#')[0]+(C.dia?'':'#n='+P.n),t=P.fin?'Lo he resuelto en '+hora(P.t)+'. ¿Lo haces más rápido?':'¿Te atreves con este sudoku?';function copia(){return navigator.clipboard.writeText(u).then(function(){dice('Enlace copiado. Quien lo abra jugará al mismo sudoku.')})}function no(){prompt('Copia este enlace:',u)}
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:'Sudoku',text:t,url:u}).catch(function(x){if(x.name!='AbortError')copia().catch(no)});else if(navigator.clipboard)copia().catch(no);else no()};
$('imprime').onclick=function(){var h=hoja();$('impreso').innerHTML=Hoja.aSVG(h);var s=$('tam')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'tam'}));s.textContent='@page{size:'+h.w/10+'mm '+h.h/10+'mm;margin:0}#impreso svg{width:'+h.w/10+'mm;height:'+(h.h/10-.2)+'mm}';print()};
if(C.dia){$('semana').onclick=function(e){var b=e.target.closest('button');if(b)dia(+b.value)};dia(0);
  /* si la página se queda abierta de un día para otro */
  var hoy=clave(new Date());document.addEventListener('visibilitychange',function(){if(!document.hidden&&clave(new Date())!=hoy){hoy=clave(new Date());dia(0)}})}
else{var n=/^#n=(\d{1,6})$/.exec(location.hash),q=M.p[C.nivel];if(n)history.replaceState(null,'',location.pathname);abre(C.nivel,C.nivel,n&&+n[1]?+n[1]:q&&!q.fin&&q.n>0&&q.n<1e6?q.n:otro())}
addEventListener('pagehide',guarda);
})(this);
