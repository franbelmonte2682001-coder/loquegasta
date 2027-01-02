/* Los creadores. Cada uno: (opciones, azar, número de hoja, memoria) -> {l: piezas de la hoja, sol: piezas de la solución}
   El mismo número de hoja con las mismas opciones da siempre la misma hoja. */
(function(raiz){
'use strict';
var H=raiz.Hoja||require('./hoja.js');
var PAPEL={A4:[2100,2970],carta:[2159,2794],oficio:[2159,3400]},TINTA='#111',GRIS='#8a8a8a';
function azar(n){var a=n>>>0;function f(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  f.n=function(k){return Math.floor(f()*k)};f.baraja=function(v){v=v.slice();for(var i=v.length-1;i>0;i--){var j=f.n(i+1),t=v[i];v[i]=v[j];v[j]=t}return v};return f}
function semilla(n,i){var h=2166136261;(n+'/'+i).split('').forEach(function(c){h=Math.imul(h^c.charCodeAt(0),16777619)});return h>>>0}
function X(x,y,s,z,al,b,c){return{t:'x',x:x,y:y,s:s,z:z,al:al,b:b,c:c||TINTA}}
function R(x,y,w,h,g,re){return{t:'r',x:x,y:y,w:w,h:h,c:TINTA,g:g,re:re}}
function L(x1,y1,x2,y2,g,c){return{t:'l',x1:x1,y1:y1,x2:x2,y2:y2,g:g,c:c||TINTA}}
/* título y, si se pide, nombre y fecha. Devuelve dónde empieza lo demás */
function cabeza(l,o,w){var y=150,z=62,t=o.titulo||'';if(t){while(H.ancho(t,z,1)>w-220&&z>30)z-=2;l.push(X(w/2,y+20,t,z,'c',1));y+=75}
  if(o.nombre){l.push(X(110,y+30,'Nombre',30),L(235,y+34,w-640,y+34,2,GRIS),X(w-600,y+30,'Fecha',30),L(w-500,y+34,w-110,y+34,2,GRIS));y+=85}return y}
function pie(l,o,w,h,t){l.push(X(110,h-70,t||'',24,null,0,'#666'),X(w-110,h-70,'hojasparaimprimir.com',24,'d',0,'#666'))}

/* ---------- SOPA DE LETRAS ---------- */
function limpia(s){return s.toUpperCase().replace(/Ñ/g,'\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u0001/g,'Ñ').replace(/[^A-ZÑ]/g,'')}
var FEAS='PUTA PUTO POLLA COÑO MIERDA CULO TETA PENE SEXO VERGA CACA PEDO CABRON JODER FOLLA MARICA ZORRA NAZI PINGA CONCHA CHINGA PENDEJ IDIOTA VAGINA PORNO NEGRATA MATAR PICHA NALGA'.split(' ');
var DIR=[[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1],[-1,-1],[-1,1]],LETRAS='EEEEAAAAOOOISSRRNNLDCTUMPBGVYQHFZJX';
function busca(g,n,w,cb){var k=w.length;for(var y=0;y<n;y++)for(var x=0;x<n;x++)if(g[y*n+x]==w[0])for(var d=0;d<8;d++){var a=DIR[d],ex=x+a[0]*(k-1),ey=y+a[1]*(k-1);if(ex<0||ey<0||ex>=n||ey>=n)continue;var i=1;while(i<k&&g[(y+a[1]*i)*n+x+a[0]*i]==w[i])i++;if(i==k)cb(x,y,d)}}
function sopa(o,rnd){
  var vistas={},P=o.lista.map(function(e){return{v:e[0],p:e[1],w:limpia(e[0])}}).filter(function(e){if(e.w.length<3||vistas[e.w])return false;return vistas[e.w]=1});
  var n=o.lado,cuantas=Math.min(o.cuantas,P.length);
  if(o.propias)P.forEach(function(e){n=Math.max(n,Math.min(30,e.w.length))});
  if(o.modo=='pistas')P=P.filter(function(e){return e.p});
  P=P.filter(function(e){return e.w.length<=n});
  var nd={recta:1,facil:2,media:4,dificil:8}[o.dir]||4,g,puestas,mejor=null;
  for(var v=0;v<40;v++){
    var elegidas=[];(o.propias?P:rnd.baraja(P)).forEach(function(e){if(elegidas.length<cuantas&&!elegidas.some(function(q){return q.w.indexOf(e.w)>=0||e.w.indexOf(q.w)>=0||q.w==e.w.split('').reverse().join('')}))elegidas.push(e)});
    elegidas.sort(function(a,b){return b.w.length-a.w.length});g=new Array(n*n).fill('');puestas=[];
    elegidas.forEach(function(e){var k=e.w.length,op=[],cruz=[];for(var t=0;t<260;t++){var di=rnd.n(nd),a=DIR[di],x=rnd.n(n),y=rnd.n(n),ex=x+a[0]*(k-1),ey=y+a[1]*(k-1);if(ex<0||ey<0||ex>=n||ey>=n)continue;var c=0,i=0;for(;i<k;i++){var q=g[(y+a[1]*i)*n+x+a[0]*i];if(q){if(q!=e.w[i])break;c++}}if(i<k||c==k)continue;(c?cruz:op).push([x,y,di]);if(op.length+cruz.length>5)break}
      var s=cruz.length&&rnd()<.6?cruz[0]:op[0]||cruz[0];if(!s)return;for(var j=0;j<k;j++)g[(s[1]+DIR[s[2]][1]*j)*n+s[0]+DIR[s[2]][0]*j]=e.w[j];puestas.push({e:e,s:s})});
    var lio=0;FEAS.forEach(function(f){busca(g,n,f,function(){if(!puestas.some(function(p){return p.e.w.indexOf(f)>=0||p.e.w.split('').reverse().join('').indexOf(f)>=0}))lio=1})});
    puestas.forEach(function(p){var c=0;busca(g,n,p.e.w,function(){c++});if(c>(p.e.w.split('').reverse().join('')==p.e.w?2:1))lio=1});
    if(!mejor||puestas.length-lio>mejor.v)mejor={g:g,p:puestas,v:puestas.length-lio};if(puestas.length==elegidas.length&&!lio)break}
  var fijo=mejor.g;puestas=mejor.p;
  /* relleno: que ninguna palabra salga dos veces ni se forme una fea por casualidad */
  g=fijo.map(function(c){return c||LETRAS[rnd.n(LETRAS.length)]});
  for(var r=0;r<400;r++){var mal=null;
    puestas.forEach(function(p){if(mal)return;var w=p.e.w,rev=w.split('').reverse().join('')==w;busca(g,n,w,function(x,y,d){if(mal)return;var a=DIR[d],s=p.s,k=w.length-1;if(x==s[0]&&y==s[1]&&d==s[2])return;if(rev&&x==s[0]+DIR[s[2]][0]*k&&y==s[1]+DIR[s[2]][1]*k&&d==(s[2]+4)%8)return;mal=suelta(x,y,a,w.length)})});
    if(!mal)FEAS.forEach(function(w){if(!mal)busca(g,n,w,function(x,y,d){if(!mal)mal=suelta(x,y,DIR[d],w.length)})});
    if(!mal)break;g[mal[0]]=LETRAS[rnd.n(LETRAS.length)]}
  function suelta(x,y,a,k){for(var i=0;i<k;i++){var q=(y+a[1]*i)*n+x+a[0]*i;if(!fijo[q])return[q]}return null}
  puestas.sort(function(a,b){return a.e.v.localeCompare(b.e.v,'es')});
  /* dibujo */
  var pw=PAPEL[o.papel][0],ph=PAPEL[o.papel][1],l=[],y0=cabeza(l,o,pw)+30,an=pw-220,G=o.letra=='grande',bloque=[],alto;
  var di=o.modo=='hueco'?function(p,i){return(i+1)+'. '+hueco(o.tema,p.e.v)}:function(p){return o.caja=='min'?p.e.v:p.e.v.toUpperCase()},caja=function(s){return o.caja=='min'?s.toLowerCase():s};
  if(o.modo=='pistas'){var z=G?44:38;for(;;){var cw=(an-60)/2,cols=[[],[]],alt=[0,0];puestas.forEach(function(p,i){var rs=H.renglones((i+1)+'. '+p.e.p+' ('+p.e.w.length+')',z,cw);var c=i<Math.ceil(puestas.length/2)?0:1;rs.forEach(function(s,j){cols[c].push([s,alt[c]+j*z*1.25])});alt[c]+=rs.length*z*1.25+z*.3});alto=Math.max(alt[0],alt[1]);if(alto<ph*.4||z<22)break;z-=2}
    bloque=[];cols.forEach(function(c,i){c.forEach(function(s){bloque.push(X(110+i*(cw+60),s[1]+z,s[0],z))})})}
  else{var z2=G?o.curso?66:48:puestas.length>60?29:puestas.length>30?33:puestas.length>22?38:44,may=Math.max.apply(0,puestas.map(function(p,i){return H.ancho(di(p,i),z2)}).concat(1)),nc=Math.max(1,Math.min(puestas.length>60?6:G?3:4,Math.floor(an/(may+30)))),fil=Math.ceil(puestas.length/nc),paso=z2*1.42;alto=fil*paso;puestas.forEach(function(p,i){bloque.push(X(110+Math.floor(i/fil)*(an/nc),(i%fil)*paso+z2,di(p,i),z2))})}
  var sit=ph-150-y0-alto-70,cel=Math.min(an/n,sit/n,G?o.curso?240:170:120),lado=cel*n,gx=(pw-lado)/2,gy=y0+Math.max(0,(sit-lado)/3),letra=[];
  for(var f=0;f<n;f++){var xs=[];for(var c=0;c<n;c++)xs.push(gx+(c+.5)*cel);letra.push({t:'f',xs:xs,y:gy+(f+.5)*cel+cel*.22,z:cel*.64,s:caja(g.slice(f*n,f*n+n).join(''))})}
  l=l.concat([R(gx-12,gy-12,lado+24,lado+24,5)],letra,H.encaja(bloque,1,0,gy+lado+70));pie(l,o,pw,ph,o.cod);
  var cap=puestas.map(function(p){var s=p.s,a=DIR[s[2]],k=p.e.w.length-1;return L(gx+(s[0]+.5)*cel,gy+(s[1]+.5)*cel,gx+(s[0]+a[0]*k+.5)*cel,gy+(s[1]+a[1]*k+.5)*cel,cel*.72,'#cfcfcf')});
  var sol=[R(gx-12,gy-12,lado+24,lado+24,5)].concat(cap,letra);
  return{l:l,sol:H.encaja(sol,1,-gx+12,-gy+12),sw:lado+24,sh:lado+24,resp:o.modo=='pistas'||o.modo=='hueco'?puestas.map(function(p,i){return(i+1)+'. '+p.e.v}):null,dato:{n:n,g:g,puestas:puestas,pedidas:cuantas}}}

/* ---------- BINGO ---------- */
function carton90(rnd){for(;;){var c=[1,1,1,1,1,1,1,1,1],q=6;while(q){var i=rnd.n(9);if(c[i]<3){c[i]++;q--}}
    for(var t=0;t<60;t++){var f=[0,0,0],m=[[],[],[]];c.forEach(function(k,j){rnd.baraja([0,1,2]).slice(0,k).forEach(function(r){f[r]++;m[r].push(j)})});if(f[0]==5&&f[1]==5&&f[2]==5){var g=[[],[],[]];c.forEach(function(k,j){var a=j?j*10:1,b=j==8?90:j*10+9,ns=[];for(var v=a;v<=b;v++)ns.push(v);ns=rnd.baraja(ns).slice(0,k).sort(function(x,y){return x-y});for(var r=0;r<3;r++)g[r][j]=m[r].indexOf(j)>=0?ns.shift():null});return g}}}}
function carton75(rnd){var g=[[],[],[],[],[]];for(var c=0;c<5;c++){var ns=[];for(var v=1;v<=15;v++)ns.push(c*15+v);ns=rnd.baraja(ns);for(var r=0;r<5;r++)g[r][c]=ns[r]}g[2][2]='*';return g}
function encasilla(l,s,x,y,w,h,z,b){s=String(s);var rs;for(;;z-=2){rs=H.renglones(s,z,w*.88,b);if(z<=14||(rs.length*z*1.1<h*.86&&rs.every(function(r){return H.ancho(r,z,b)<=w*.9})))break}rs.forEach(function(r,i){l.push(X(x+w/2,y+h/2+(i-(rs.length-1)/2)*z*1.1+z*.35,r,z,'c',b))})}
/* casilla con dibujo: ver es «dibujo», «nombre» o los dos */
function condibujo(l,o,s,x,y,w,h,ver){var k=o.dib[s];if(!k||ver=='nombre')return encasilla(l,s,x,y,w,h,Math.min(w,h)*.3,1);var m=Math.min(w,h),z=ver=='dibujo'?m*.84:m*.7,tz=m*.13,a=ver=='dibujo'?0:tz*1.25,y0=y+(h-z-a)/2;if(k[0]=='=')l.push(X(x+w/2,y0+z*.76,k.slice(1),z*.72,'c',1));else if(k[0]=='#')l.push({t:'r',x:x+w/2-z*.46,y:y0+z*.1,w:z*.92,h:z*.8,re:k,c:TINTA,g:4});else l.push({t:'g',k:k,x:x+(w-z)/2,y:y0,z:z});if(a){while(H.ancho(s,tz,1)>w*.94)tz-=1;l.push(X(x+w/2,y0+z+m*.135,s,tz,'c',1))}}
function bingo(o,rnd,nh,mem){
  var pw=PAPEL[o.papel][0],ph=PAPEL[o.papel][1],l=[],G=o.letra=='grande',pp,cw,ch,cols;
  if(o.clase=='90'){pp=G?3:4;cols=1}else{pp=G?1:4;cols=G?1:2}
  var fil=pp/cols,y0=110,hueco=60;cw=(pw-220-(cols-1)*hueco)/cols;ch=(ph-y0-150-(fil-1)*hueco)/fil;
  var gs=[];mem.usados=mem.usados||{};var de=nh*pp,hasta=Math.min(o.cartones,de+pp);
  for(var k=de;k<hasta;k++){var g,cl,t=0;do{if(o.clase=='90')g=carton90(rnd);else if(o.clase=='75')g=carton75(rnd);else{var n=o.lado,b=rnd.baraja(o.lista),i=0;g=[];for(var r=0;r<n;r++){g[r]=[];for(var c=0;c<n;c++)g[r][c]=n%2&&o.libre&&r==(n-1)/2&&c==r?'*':b[i]?b[i++][0]:''}}cl=g.map(function(f){return f.join(',')}).join(';')}while(mem.usados[cl]&&++t<50);mem.usados[cl]=1;gs.push(g);
    var x=110+((k-de)%cols)*(cw+hueco),y=y0+Math.floor((k-de)/cols)*(ch+hueco),fs=g.length,cs=g[0].length,cab=(o.titulo?cols==2?74:80:0),bing=o.clase=='75'?cols==2?90:150:0;
    var A=ch-34-cab-bing,ce=o.clase=='90'?[cw/9,A/3]:[Math.min(cw/cs,A/fs),0];if(!ce[1])ce[1]=ce[0];var gw=ce[0]*cs,gx=x+(cw-gw)/2,gy=y+cab+bing;
    if(o.titulo){var tz=cols==2?46:52;while(H.ancho(o.titulo,tz,1)>cw)tz-=2;l.push(X(x+cw/2,y+50,o.titulo,tz,'c',1))}
    if(bing)'BINGO'.split('').forEach(function(s,c){l.push({t:'r',x:gx+c*ce[0],y:gy-bing,w:ce[0],h:bing,re:TINTA,c:TINTA,g:3},X(gx+(c+.5)*ce[0],gy-bing*.27,s,bing*.7,'c',1,'#ffffff'))});
    g.forEach(function(f,r){for(var c=0;c<cs;c++){var v=f[c];if(v==null)l.push({t:'r',x:gx+c*ce[0],y:gy+r*ce[1],w:ce[0],h:ce[1],re:'#dedede',c:TINTA,g:3});else{l.push(R(gx+c*ce[0],gy+r*ce[1],ce[0],ce[1],3));if(v=='*')encasilla(l,'LIBRE',gx+c*ce[0],gy+r*ce[1],ce[0],ce[1],ce[0]*.24,1);else if(o.dib)condibujo(l,o,v,gx+c*ce[0],gy+r*ce[1],ce[0],ce[1],o.ver);else encasilla(l,v,gx+c*ce[0],gy+r*ce[1],ce[0],ce[1],Math.min(ce[0],ce[1])*(v>100?.45:typeof v=='number'||String(v).length<3?.56:.3),1)}}});
    l.push(R(gx,gy,gw,ce[1]*fs,8),X(gx,gy+ce[1]*fs+30,'Cartón '+(k+1),22,null,0,'#666'))}
  pie(l,o,pw,ph,o.cod);return{l:l,cartones:mem.usados,dato:gs}}
/* fichas para recortar y cantar */
function bombo(o){var pw=PAPEL[o.papel][0],ph=PAPEL[o.papel][1],F=[],i;if(o.clase=='90')for(i=1;i<=90;i++)F.push(i);else if(o.clase=='75')for(i=1;i<=75;i++)F.push('BINGO'[Math.floor((i-1)/15)]+' '+i);else F=o.lista.map(function(e){return e[1]||e[0]});
  var por=o.clase=='90'?90:o.clase=='75'?75:60,out=[];for(var d=0;d<F.length;d+=por){var T=F.slice(d,d+por),nc=T.length>60?(o.clase=='75'?5:9):T.length>24?5:4,nf=Math.ceil(T.length/nc),l=[];l.push(X(pw/2,150,'Recorta las fichas, mézclalas y ve cantando',40,'c',1));var w=(pw-220)/nc,h=Math.min(o.dib?440:260,(ph-360)/nf);T.forEach(function(s,k){var x=110+k%nc*w,y=200+Math.floor(k/nc)*h;l.push(R(x,y,w,h,2));if(o.dib)condibujo(l,o,s,x,y,w,h);else encasilla(l,s,x,y,w,h,Math.min(w,h)*.5,1)});pie(l,o,pw,ph,'');out.push({w:pw,h:ph,l:l})}return out}

/* ---------- SUDOKU ---------- */
function tablero(n){var bf={4:2,6:2,9:3}[n],bc=n/bf,pares=[],u=[];for(var i=0;i<n;i++){var f=[],c=[],b=[];for(var j=0;j<n;j++){f.push(i*n+j);c.push(j*n+i);b.push((Math.floor(i/bf)*bf+Math.floor(j/bc))*n+(i%bf)*bc+j%bc)}u.push(f,c,b)}for(var k=0;k<n*n;k++){var s={};u.forEach(function(q){if(q.indexOf(k)>=0)q.forEach(function(v){if(v!=k)s[v]=1})});pares[k]=Object.keys(s).map(Number)}return{n:n,bf:bf,bc:bc,u:u,p:pares,todo:(1<<n)-1}}
var TB={};function tb(n){return TB[n]||(TB[n]=tablero(n))}
function bits(m){var c=0;while(m){m&=m-1;c++}return c}
function candidatos(T,g){return g.map(function(v,i){if(v)return 0;var m=T.todo;T.p[i].forEach(function(q){if(g[q])m&=~(1<<g[q]-1)});return m})}
/* cuenta soluciones hasta un tope */
function resuelve(T,g,tope,rnd){g=g.slice();var sol=[];(function va(){var mb=99,mi=-1,mm=0;for(var i=0;i<g.length;i++)if(!g[i]){var m=T.todo;for(var k=0,p=T.p[i];k<p.length;k++)if(g[p[k]])m&=~(1<<g[p[k]]-1);var b=bits(m);if(b<mb){mb=b;mi=i;mm=m;if(b<2)break}}if(mi<0){sol.push(g.slice());return}if(!mb)return;var vs=[];for(var v=1;v<=T.n;v++)if(mm>>v-1&1)vs.push(v);if(rnd)vs=rnd.baraja(vs);for(var j=0;j<vs.length&&sol.length<tope;j++){g[mi]=vs[j];va()}g[mi]=0})();return sol}
/* 1: sale con casillas únicas · 2: hacen falta parejas y alineaciones · 3: ni con eso */
function nivel(T,g){g=g.slice();return avanza(T,g,candidatos(T,g))}
function avanza(T,g,c){var usa=1;function pon(i,b){g[i]=Math.log2(b)+1;c[i]=0;T.p[i].forEach(function(q){c[q]&=~b})}
  for(;;){var hay=false,i,k;for(i=0;i<g.length;i++)if(!g[i]&&bits(c[i])==1){pon(i,c[i]);hay=true}
    T.u.forEach(function(u){for(var b=1;b<=T.todo;b<<=1){var s=u.filter(function(q){return c[q]&b});if(s.length==1){pon(s[0],b);hay=true}}});
    if(hay)continue;if(g.every(Boolean))return usa;
    T.u.forEach(function(u){
      u.forEach(function(a,x){if(bits(c[a])!=2)return;for(var y=x+1;y<u.length;y++)if(c[u[y]]==c[a]){var m=c[a],b=u[y];u.forEach(function(q){if(q!=a&&q!=b&&c[q]&m){c[q]&=~m;hay=true}})}});
      for(var b=1;b<=T.todo;b<<=1){var s=u.filter(function(q){return c[q]&b});if(s.length>1)T.u.forEach(function(z){if(z!=u&&s.every(function(q){return z.indexOf(q)>=0}))z.forEach(function(q){if(u.indexOf(q)<0&&c[q]&b){c[q]&=~b;hay=true}})})}});
    if(!hay)return 3;usa=2}}
/* cuántas veces hay que probar un número y ver que falla para acabarlo; 99 si ni así */
function dureza(T,g){g=g.slice();var c=candidatos(T,g),veces=0;for(;;){if(avanza(T,g,c)<3||g.every(Boolean))return veces;var fuera=0;
  for(var b=2;b<=T.n&&!fuera;b++)for(var i=0;i<g.length&&!fuera;i++)if(!g[i]&&bits(c[i])==b)for(var m=1;m<=T.todo&&!fuera;m<<=1)if(c[i]&m){var h=g.slice(),k=c.slice();h[i]=Math.log2(m)+1;k[i]=0;T.p[i].forEach(function(q){k[q]&=~m});avanza(T,h,k);if(h.some(function(v,q){return!v&&!k[q]})){c[i]&=~m;fuera=1}}
  if(!fuera)return 99;veces++}}
var NIV={facil:{n:1,min:38},medio:{n:1,min:30},dificil:{n:2,min:0},experto:{n:3,min:0},extremo:{n:3,min:0,d:4}};
function unSudoku(n,niv,rnd){var T=tb(n),N=n==9?NIV[niv]:{n:1,min:{4:{facil:8,medio:7,dificil:5},6:{facil:20,medio:16,dificil:12}}[n][niv]||0};
  for(var t=0;t<150;t++){var s=resuelve(T,new Array(n*n).fill(0),1,rnd)[0],g=s.slice(),q=n*n;var o=rnd.baraja(g.map(function(_,i){return i}));for(var k=0;k<o.length&&q>N.min;k++){var v=g[o[k]];g[o[k]]=0;if(resuelve(T,g,2).length>1)g[o[k]]=v;else{q--;if(N.n==1&&nivel(T,g)!=1){g[o[k]]=v;q++}}}var r=nivel(T,g);if(r==N.n&&(N.n>1||q<=N.min+2)&&(!N.d||dureza(T,g)>=N.d))return{g:g,s:s,n:n,nivel:r,pistas:q}}
  return{g:g,s:s,n:n,nivel:r,pistas:q}}
function pintaSudoku(S,x,y,lado,sol){var T=tb(S.n),c=lado/S.n,l=[],i;for(i=1;i<S.n;i++){if(i%T.bf)l.push(L(x,y+i*c,x+lado,y+i*c,Math.max(1.5,lado*.002),'#555'));if(i%T.bc)l.push(L(x+i*c,y,x+i*c,y+lado,Math.max(1.5,lado*.002),'#555'))}for(i=0;i<=S.n;i++){if(i%T.bf==0)l.push(L(x,y+i*c,x+lado,y+i*c,lado*.007));if(i%T.bc==0)l.push(L(x+i*c,y,x+i*c,y+lado,lado*.007))}
  S.g.forEach(function(v,k){var w=sol?S.s[k]:v;if(w)l.push(X(x+(k%S.n+.5)*c,y+(Math.floor(k/S.n)+.5)*c+c*.22,String(w),c*.62,'c',v?1:0,v?TINTA:'#555'))});return l}
function sudoku(o,rnd){var pw=PAPEL[o.papel][0],ph=PAPEL[o.papel][1],l=[],pp=o.porhoja,cols=pp>3?2:1,fil=pp/cols,y0=cabeza(l,o,pw)+20,hu=pp==1?0:90,sitio=ph-y0-140,lado=Math.min((pw-220-(cols-1)*hu)/cols,(sitio-(fil)*hu)/fil),S=[],sol=[];
  var x0=(pw-cols*lado-(cols-1)*hu)/2,gy=(sitio-fil*lado)/(fil+(pp==1?1:0)),k2=1000/lado;
  for(var i=0;i<pp;i++){var s=unSudoku(o.lado,o.nivel,rnd),x=x0+i%cols*(lado+hu),y=y0+Math.floor(i/cols)*(lado+gy)+(pp==1?gy/3:44);S.push(s);l=l.concat(pintaSudoku(s,x,y,lado));if(pp>1)l.push(X(x,y-16,String(i+1),30,null,1));
    sol=sol.concat(pintaSudoku(s,i%cols*(lado+hu),Math.floor(i/cols)*(lado+hu)+40,lado,1));if(pp>1)sol.push(X(i%cols*(lado+hu),Math.floor(i/cols)*(lado+hu)+26,String(i+1),30,null,1))}
  pie(l,o,pw,ph,o.cod);return{l:l,sol:sol,sw:cols*lado+(cols-1)*hu,sh:fil*(lado+hu),dato:S}}

/* ---------- LABERINTO ---------- */
function laberinto(o,rnd){var pw=PAPEL[o.papel][0],ph=PAPEL[o.papel][1],l=[],y0=cabeza(l,o,pw)+70,an=pw-300,al=ph-y0-230,r;
  var mejor=null;for(var t=0;t<(o.lado>20?6:3);t++){r=o.forma=='circular'?labCirc(o.lado,rnd):labRect(o.lado,Math.round(o.lado*al/an),rnd);if(!mejor||r.camino.length>mejor.camino.length)mejor=r}r=mejor;
  var c,x,y,g,mu,ca,gr;if(o.forma=='circular'){var rad=Math.min(an,al)/2,cx=pw/2,cy=y0+rad+(al-2*rad)/3,q=rad/(r.ani+1);gr=Math.max(4,Math.min(12,q*.13));mu=muroCirc(r,cx,cy,q);ca=caminoCirc(r,cx,cy,q);var e=ca[0];l.push(X(e[0],e[1]-26,'Entrada',34,'c',1));g=q}
  else{c=Math.min(an/r.w,al/r.h);x=(pw-c*r.w)/2;y=y0+(al-c*r.h)/3;gr=Math.max(4,Math.min(14,c*.12));mu=[];ca=[];
    for(var f=0;f<=r.h;f++){var ini=-1;for(var k=0;k<=r.w;k++){var m=k<r.w&&(f==0?k!=0:f==r.h?k!=r.w-1:!(r.a[(f-1)*r.w+k]&2));if(m&&ini<0)ini=k;if(!m&&ini>=0){mu.push([x+ini*c,y+f*c,x+k*c,y+f*c]);ini=-1}}}
    for(k=0;k<=r.w;k++){ini=-1;for(f=0;f<=r.h;f++){m=f<r.h&&(k==0||k==r.w||!(r.a[f*r.w+k-1]&1));if(m&&ini<0)ini=f;if(!m&&ini>=0){mu.push([x+k*c,y+ini*c,x+k*c,y+f*c]);ini=-1}}}
    ca=[[x+c/2,y-c*.4]].concat(r.camino.map(function(i){return[x+(i%r.w+.5)*c,y+(Math.floor(i/r.w)+.5)*c]}),[[x+(r.w-.5)*c,y+r.h*c+c*.4]]);
    l.push(X(x,y-24-(o.lado<12?0:0),'Entrada',34,null,1),X(x+r.w*c,y+r.h*c+54,'Salida',34,'d',1))}
  var muros={t:'p',p:mu,c:TINTA,g:gr};l.push(muros);pie(l,o,pw,ph,o.cod);
  return{l:l,sol:H.encaja([{t:'p',p:[[].concat.apply([],ca)],c:'#9a9a9a',g:gr*2.2},muros],1,-100,-y0+60),sw:pw-200,sh:al+140,dato:r}}
function labRect(w,h,rnd){var a=new Array(w*h).fill(0),v=new Array(w*h).fill(0),pi=[0],pa=[];v[0]=1;while(pi.length){var i=pi[pi.length-1],x=i%w,y=Math.floor(i/w),op=[];if(x<w-1&&!v[i+1])op.push(i+1);if(x&&!v[i-1])op.push(i-1);if(y<h-1&&!v[i+w])op.push(i+w);if(y&&!v[i-w])op.push(i-w);if(!op.length){pi.pop();continue}var n=op[rnd.n(op.length)];v[n]=1;pa[n]=i;if(n==i+1)a[i]|=1;else if(n==i-1)a[n]|=1;else if(n==i+w)a[i]|=2;else a[n]|=2;if(rnd()<.06)pi.splice(rnd.n(pi.length),0,n);else pi.push(n)}
  var c=[w*h-1];while(c[0]!=0)c.unshift(pa[c[0]]);return{w:w,h:h,a:a,camino:c}}
/* anillos con más casillas hacia fuera; se entra por arriba y se acaba en el centro */
function labCirc(ani,rnd){var N=[1],k,i;for(k=1;k<=ani;k++){var b=N[k-1]==1?8:N[k-1];N[k]=2*Math.PI*k/b>1.9&&k>1?b*2:b}var id=function(k,i){return k+','+i},vec=function(k,i){var o=[];if(k){o.push([k,(i+1)%N[k]],[k,(i+N[k]-1)%N[k]],[k-1,k==1?0:Math.floor(i*N[k-1]/N[k])])}if(k<ani){var f=N[k+1]/N[k];for(var j=0;j<f;j++)o.push([k+1,i*f+j])}return o};
  var ab={},pa={},v={'0,0':1},pi=[[0,0]];while(pi.length){var u=pi[pi.length-1],op=vec(u[0],u[1]).filter(function(q){return!v[id(q[0],q[1])]});if(u[0]==0&&ab.centro)op=[];if(!op.length){pi.pop();continue}var n=op[rnd.n(op.length)];if(u[0]==0)ab.centro=1;v[id(n[0],n[1])]=1;pa[id(n[0],n[1])]=u;ab[id(u[0],u[1])+'|'+id(n[0],n[1])]=ab[id(n[0],n[1])+'|'+id(u[0],u[1])]=1;pi.push(n)}
  var c=[[ani,0]],z;while((z=c[c.length-1])[0]!=0)c.push(pa[id(z[0],z[1])]);return{ani:ani,N:N,ab:ab,camino:c}}
function polar(cx,cy,r,a){return[cx+r*Math.sin(a),cy-r*Math.cos(a)]}
function muroCirc(r,cx,cy,q){var m=[],k,i;for(k=0;k<=r.ani;k++){var sig=k<r.ani?r.N[k+1]:r.N[k],pa=2*Math.PI/sig,ac=null;for(i=0;i<sig;i++){var hay=k==r.ani?i!=0:!r.ab[(k==0?'0,0':k+','+Math.floor(i*r.N[k]/sig))+'|'+(k+1)+','+i],a0=i*pa;if(!hay){ac=null;continue}if(!ac){ac=polar(cx,cy,(k+1)*q,a0);m.push(ac)}for(var s=1;s<=6;s++)Array.prototype.push.apply(ac,polar(cx,cy,(k+1)*q,a0+pa*s/6))}
    if(k)for(i=0;i<r.N[k];i++)if(!r.ab[k+','+i+'|'+k+','+(i+1)%r.N[k]]){var a=(i+1)*2*Math.PI/r.N[k];m.push(polar(cx,cy,k*q,a).concat(polar(cx,cy,(k+1)*q,a)))}}return m}
function caminoCirc(r,cx,cy,q){var p=[polar(cx,cy,(r.ani+1.35)*q,Math.PI/r.N[r.ani])],an=null;r.camino.forEach(function(c){var a=c[0]?(c[1]+.5)*2*Math.PI/r.N[c[0]]:0;if(an&&an[0]==c[0]){var d=a-an[1];if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;for(var s=1;s<5;s++)p.push(polar(cx,cy,(c[0]+.5)*q,an[1]+d*s/5))}p.push(c[0]?polar(cx,cy,(c[0]+.5)*q,a):[cx,cy]);an=[c[0],a]});return p}

/* ---------- CUENTAS ---------- */
function llevadas(a,b){var c=0,n=0;while(a||b){var s=a%10+b%10+c;c=s>9?1:0;n+=c;a=Math.floor(a/10);b=Math.floor(b/10)}return n}
function prestadas(a,b){var n=0,p=0;while(a||b){var d=a%10-b%10-p;p=d<0?1:0;n+=p;a=Math.floor(a/10);b=Math.floor(b/10)}return n}
function cuentas(o,rnd){var Q=[],ya={},min=o.cifras==1?1:Math.pow(10,o.cifras-1),max=Math.pow(10,o.cifras)-1,t=0,tab=(o.tablas||[]).map(Number);
  while(Q.length<o.cuantas&&t++<60000){var op=o.op=='mixto'?rnd()<.5?'+':'−':o.op,a,b,r;
    if(op=='×'){a=tab[rnd.n(tab.length)]||2;b=1+rnd.n(10);r=a*b}else{a=min+rnd.n(max-min+1);b=min+rnd.n(max-min+1);if(op=='−'&&a<b){r=a;a=b;b=r}var ll=op=='+'?llevadas(a,b):prestadas(a,b);if(o.llevar=='no'&&ll||o.llevar=='si'&&!ll&&!(op=='−'&&o.cifras==1))continue;if(op=='−'&&a==b)continue;r=op=='+'?a+b:a-b}
    var k=op+a+','+b;if(ya[k]&&t<20000)continue;ya[k]=1;Q.push([a,op,b,r])}
  var pw=PAPEL[o.papel][0],ph=PAPEL[o.papel][1],l=[],y0=cabeza(l,o,pw)+50,ver=o.forma=='vertical'&&o.op!='×',nc=ver?(o.cuantas<9?4:o.cuantas>20||o.cifras<3?5:4):o.cuantas>24||o.op=='×'?3:2;if(!ver&&o.cifras>3)nc=2;var nf=Math.ceil(Q.length/nc),cw=(pw-220)/nc,h=Math.min(ver?o.cuantas<9?700:460:200,(ph-y0-170)/nf),z=ver?Math.min(o.cuantas<9?130:84,h*.23,cw/(o.cifras+2)/.6):Math.min(58,h*.42,cw/(o.cifras*2+6)/.56),sol=[];
  Q.forEach(function(q,i){var x=110+i%nc*cw,y=y0+Math.floor(i/nc)*h;function d(sal,s){if(ver){var xr=x+cw*.72;sal.push(X(xr,y+z,String(q[0]),z,'d'),X(xr,y+z*2.15,String(q[2]),z,'d'),X(xr-(o.cifras+.5)*z*.556-z*.35,y+z*2.15,q[1],z,'d'),L(xr-(o.cifras+1.4)*z*.556-z*.3,y+z*2.45,xr+z*.12,y+z*2.45,4));if(s)sal.push(X(xr,y+z*3.45,String(q[3]),z,'d',1))}
      else{var s1=q[0]+' '+q[1]+' '+q[2]+' =',an=H.ancho(s1,z);sal.push(X(x+10,y+h*.6,s1,z));if(s)sal.push(X(x+30+an,y+h*.6,String(q[3]),z,null,1));else sal.push(L(x+30+an,y+h*.6+8,x+Math.min(cw-50,30+an+z*2.4),y+h*.6+8,2.5,GRIS))}}d(l);d(sol,1)});
  pie(l,o,pw,ph,o.cod);return{l:l,sol:H.encaja(sol,1,-110,-y0+10),sw:pw-220,sh:nf*h,dato:Q}}

/* ---------- HOJAS ---------- */
var COLOR={gris:'#a9a9a9',azul:'#8fb4dc',negro:'#333333',rosa:'#e6a3bd'};
function papel(o){var pw=PAPEL[o.papel][0],ph=PAPEL[o.papel][1],l=[],c=COLOR[o.color]||COLOR.gris,i,d,x,y,mg=o.margen?100:0;
  if(o.clase=='cuadros'){d=o.mm*10;var nx=Math.floor((pw-2*mg+.01)/d),ny=Math.floor((ph-2*mg+.01)/d);x=(pw-nx*d)/2;y=(ph-ny*d)/2;var x2=x+nx*d,y2=y+ny*d;if(!o.margen){nx=Math.ceil(pw/d);ny=Math.ceil(ph/d);x=y=0;x2=pw;y2=ph}for(i=0;i<=nx;i++)l.push(L(x+i*d,y,x+i*d,y2,2,c));for(i=0;i<=ny;i++)l.push(L(x,y+i*d,x2,y+i*d,2,c));if(o.rayita)l.push(L(x+Math.round(300/d)*d,y,x+Math.round(300/d)*d,y2,4,'#d9534f'))}
  else if(o.clase=='milimetrado'){nx=Math.floor((pw-200)/100);ny=Math.floor((ph-240)/100);x=(pw-nx*100)/2;y=(ph-ny*100)/2;for(i=0;i<=nx*10;i++)l.push(L(x+i*10,y,x+i*10,y+ny*100,i%10?i%5?.7:1.5:3,c));for(i=0;i<=ny*10;i++)l.push(L(x,y+i*10,x+nx*100,y+i*10,i%10?i%5?.7:1.5:3,c));pie(l,o,pw,ph,'Cada cuadro grande mide 1 cm')}
  else if(o.clase=='pauta'){y=cabeza(l,o,pw)+60;d=o.mm*10;var paso=d*(o.lineas=='dos'?2.6:3.7),p=0;for(;y+paso<ph-120;y+=paso){p++;if(o.lineas=='cuatro'){l.push(L(110,y,pw-110,y,1.5,c),L(110,y+3*d,pw-110,y+3*d,1.5,c))}var b=o.lineas=='cuatro'?y+2*d:y+d*1.2,a=b-d;l.push(L(110,a,pw-110,a,2.4,c),L(110,b,pw-110,b,2.4,c));if(o.texto&&(o.repite!='primera'||p==1)){var z=d/.523,t=o.texto,w=H.ancho(t,z),n=Math.max(1,Math.floor((pw-220)/(w+z*.6)));if(o.repite=='principio')n=1;while(w>pw-240&&t.length>1){t=t.slice(0,-1);w=H.ancho(t,z)}for(i=0;i<n;i++)l.push(X(125+i*(w+z*.6),b,t,z,null,0,'#b5b5b5'))}}pie(l,o,pw,ph,'')}
  else{y=cabeza(l,o,pw);var pp=o.porhoja,cols=pp>2?2:1,fil=pp/cols,hu=70,la=Math.min((pw-220-(cols-1)*hu)/cols,(ph-y-150-(fil-1)*hu)/fil),x0=(pw-cols*la-(cols-1)*hu)/2,g2=fil>1?(ph-y-150-fil*la)/(fil-1):0,m=o.hasta;for(var k=0;k<pp;k++){var ox=x0+k%cols*(la+hu),oy=y+Math.floor(k/cols)*(la+g2)+(pp==1?(ph-y-150-la)/3:0),u=la/(2*m+1),cx=ox+la/2,cy=oy+la/2;for(i=-m;i<=m;i++)if(i)l.push(L(cx+i*u,cy-m*u,cx+i*u,cy+m*u,1.5,c),L(cx-m*u,cy+i*u,cx+m*u,cy+i*u,1.5,c));var f=Math.min(24,la*.018)+4,e=(m+.35)*u;l.push(L(cx-e,cy,cx+e,cy,4),L(cx,cy-e,cx,cy+e,4),{t:'p',p:[[cx+e-f,cy-f*.6,cx+e,cy,cx+e-f,cy+f*.6],[cx-f*.6,cy-e+f,cx,cy-e,cx+f*.6,cy-e+f]],c:TINTA,g:4});var zn=Math.min(30,u*.5);if(zn<13)zn=13;l.push(X(cx+e,cy-f,'x',zn*1.3,'c',1),X(cx+f+4,cy-e+f,'y',zn*1.3,null,1));if(o.numeros){var cd=u<26?5:u<40&&m>10?2:1;for(i=-m;i<=m;i++)if(i&&i%cd==0){l.push(X(cx+i*u,cy+zn*1.15,String(i).replace('-','−'),zn,'c'),X(cx-zn*.35,cy-i*u+zn*.35,String(i).replace('-','−'),zn,'d'))}}}pie(l,o,pw,ph,'')}
  return{l:l}}

/* ---------- REFRANES ---------- */
/* completar: se escribe el final · unir: los finales van desordenados a la derecha */
function refranes(o,rnd,nh,mem){var pw=PAPEL[o.papel][0],ph=PAPEL[o.papel][1],l=[],y0=cabeza(l,o,pw)+60,n=o.cuantas,z=n>8?58:70;
  /* en varias hojas seguidas no se repiten hasta gastar la lista */
  if(!mem.saca||mem.saca.length<n)mem.saca=rnd.baraja(o.lista);var Q=mem.saca.splice(0,n),h=(ph-y0-150)/n,sol=[],an=pw-220;
  if(o.modo=='unir'){var B=rnd.baraja(Q.map(function(_,i){return i}));if(n>1&&B.every(function(v,i){return v==i}))B.push(B.shift());var cw=an*.43,xd=pw-110-cw,zz=z-6;
    Q.forEach(function(q,i){var y=y0+i*h+h*.45;[[q[0]+'…',110],['… '+Q[B[i]][1],xd]].forEach(function(p){var r=H.renglones(p[0],zz,cw);r.forEach(function(s,k){l.push(X(p[1],y+(k-(r.length-1)/2)*zz*1.2,s,zz))})});l.push(R(110+cw+24,y-zz*.3-11,22,22,3),R(xd-46,y-zz*.3-11,22,22,3));sol.push(L(110+cw+46,y-zz*.3,xd-46,y0+B.indexOf(i)*h+h*.45-zz*.3,5,'#8a8a8a'))});sol=l.filter(function(e){return e.y>y0-20||e.y1>y0-20}).concat(sol)}
  else Q.forEach(function(q,i){var y=y0+i*h+z;l.push(X(110,y,(i+1)+'.  '+q[0]+(/,$/.test(q[0])?'':','),z));l.push(L(110,y+h*.5,pw-110,y+h*.5,3,GRIS));sol.push(X(110,y,(i+1)+'.  '+q[0]+',',z),X(110,y+h*.5-12,q[1]+'.',z,null,1))});
  pie(l,o,pw,ph,o.cod);return{l:l,sol:H.encaja(sol,1,-110,-y0+20),sw:an,sh:n*h,dato:Q}}

/* ---------- CRUCIGRAMA ---------- */
/* cruza las palabras: prueba muchas veces y se queda con el que más coloca y menos ocupa */
function cruza(W,rnd,cuantas,maxw,maxh,propias){var mejor=null,vueltas=propias?90:50;
  for(var v=0;v<vueltas;v++){var g={},P=[],x0=0,x1=-1,y0=0,y1=0,cola=(propias||W.length<=cuantas?rnd.baraja(W):rnd.baraja(W).slice(0,Math.min(W.length,cuantas*2))).sort(function(a,b){return b.w.length-a.w.length+(rnd()-.5)*4}),cr=0;
    var cabe=function(w,x,y,d){var n=0,dx=d?0:1,dy=d?1:0;if(g[(x-dx)+','+(y-dy)]||g[(x+dx*w.length)+','+(y+dy*w.length)])return 0;for(var i=0;i<w.length;i++){var X=x+dx*i,Y=y+dy*i,c=g[X+','+Y];if(c){if(c.l!=w[i]||c[d])return 0;n++}else if(g[(X+dy)+','+(Y+dx)]||g[(X-dy)+','+(Y-dx)])return 0}return n};
    var pon=function(e,x,y,d){for(var i=0;i<e.w.length;i++){var k=(d?x:x+i)+','+(d?y+i:y),c=g[k]||(g[k]={l:e.w[i]});c[d]=1}P.push({e:e,x:x,y:y,d:d});x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,d?x:x+e.w.length-1);y1=Math.max(y1,d?y+e.w.length-1:y)};
    var pri=cola.shift();pon(pri,0,0,pri.w.length>maxw?1:0);
    for(var sigue=1;sigue&&P.length<cuantas;){sigue=0;for(var q=0;q<cola.length&&P.length<cuantas;q++){var e=cola[q],bo=null;
      for(var s=0;s<P.length;s++)for(var i=0;i<P[s].e.w.length;i++)for(var j=0;j<e.w.length;j++)if(e.w[j]==P[s].e.w[i]){var d=P[s].d?0:1,x=P[s].d?P[s].x-j:P[s].x+i,y=P[s].d?P[s].y+i:P[s].y-j,a0=Math.min(x0,x),b0=Math.min(y0,y),a1=Math.max(x1,d?x:x+e.w.length-1),b1=Math.max(y1,d?y+e.w.length-1:y);
        if(a1-a0+1>maxw||b1-b0+1>maxh)continue;var n=cabe(e.w,x,y,d);if(!n)continue;var pt=n*12-(a1-a0+b1-b0)*2+rnd()*3;if(!bo||pt>bo.pt)bo={pt:pt,x:x,y:y,d:d,n:n}}
      if(bo){pon(e,bo.x,bo.y,bo.d);cr+=bo.n;cola.splice(q--,1);sigue=1}}}
    var nota=P.length*100+cr*6-(x1-x0+1)*(y1-y0+1)*.35-Math.abs(P.filter(function(p){return p.d}).length*2-P.length)*3;if(!mejor||nota>mejor.nota)mejor={nota:nota,g:g,P:P,x0:x0,y0:y0,w:x1-x0+1,h:y1-y0+1}}
  /* números de izquierda a derecha y de arriba abajo */
  var N={},n=0;mejor.P.sort(function(a,b){return a.y-b.y||a.x-b.x}).forEach(function(p){var k=p.x+','+p.y;p.n=N[k]||(N[k]=++n)});mejor.N=N;return mejor}
function crucigrama(o,rnd){var pw=PAPEL[o.papel][0],ph=PAPEL[o.papel][1],l=[],y0=cabeza(l,o,pw)+40,an=pw-220,al=ph-y0-140,vis={};
  var W=o.lista.map(function(e){return{v:e[0],p:e[1],w:limpia(e[0])}}).filter(function(e){if(e.w.length<2||e.w.length>20||vis[e.w])return false;return vis[e.w]=1});
  if(!W.length){pie(l,o,pw,ph,o.cod);return{l:l,sol:[],sw:an,sh:al,dato:{puestas:[],pedidas:0}}}
  var C=cruza(W,rnd,Math.min(o.cuantas,W.length),20,22,o.propias),G=o.letra=='grande',col=(an-70)/2,m;
  if(o.banco){var bz=G?42:34;H.renglones(C.P.map(function(p){return p.e.v.trim()}).sort(function(a,b){return a.localeCompare(b,'es')}).join(' · '),bz,an).forEach(function(t){y0+=bz*1.3;l.push(X(pw/2,y0-bz*.3,t,bz,'c'))});y0+=35;al=ph-y0-140}
  /* reparte el sitio entre la cuadrícula y las pistas */
  var pist=[0,1].map(function(d){return C.P.filter(function(p){return p.d==d}).map(function(p){var t=p.e.p||'Palabra de '+p.e.w.length+' letras';return p.n+'. '+t+(/\S\s+\S/.test(p.e.v)?' ('+p.e.v.trim().split(/\s+/).length+' palabras)':'')})});
  for(var z=G?60:50;z>=20;z-=2){var ls=pist.map(function(a){var r=[];a.forEach(function(t){H.renglones(t,z,col).forEach(function(s,i){r.push([s,i])})});return r}),hp=Math.max(ls[0].length,ls[1].length)*z*1.22+pist.reduce(function(x,a){return Math.max(x,a.length)},0)*z*.22+z*2,c=Math.min(120,an/C.w,(al-hp-50)/C.h);m={z:z,ls:ls,c:c};if(c>=(G?84:62)||z<=26&&c>=46)break}
  var c=Math.max(20,m.c),gx=(pw-c*C.w)/2,gy=y0,sol=[],nz=Math.max(16,c*.27);
  Object.keys(C.g).forEach(function(k){var q=k.split(',').map(Number),x=gx+(q[0]-C.x0)*c,y=gy+(q[1]-C.y0)*c;l.push(R(x,y,c,c,4,'#ffffff'));sol.push(R(x,y,c,c,4,'#ffffff'),X(x+c/2,y+c*.76,C.g[k].l,c*.62,'c',1));if(C.N[k]){l.push(X(x+c*.07,y+nz,String(C.N[k]),nz));sol.push(X(x+c*.07,y+nz*.85,String(C.N[k]),nz*.8))}});
  ['Horizontales','Verticales'].forEach(function(t,d){var x=110+d*(col+70),y=gy+C.h*c+50+m.z;l.push(X(x,y,t,m.z,null,1));y+=m.z*.5;m.ls[d].forEach(function(r){y+=m.z*(r[1]?1.18:1.4);l.push(X(x+(r[1]?m.z*1.1:0),y,r[0],m.z*(r[1]?.98:1)))})});
  pie(l,o,pw,ph,o.cod);return{l:l,sol:H.encaja(sol,1,-gx+4,-gy+4),sw:C.w*c+8,sh:C.h*c+8,dato:{puestas:C.P,pedidas:W.length,g:C.g,z:m.z,c:c}}}

/* la letra que hay que decidir, cambiada por una raya */
var HUECO={bv:/[BV]/g,gj:/[GJ](?=[EIÉÍ])/g,lly:/LL|Y/g,h:/^H?/,mn:/[MN](?=[PBVF])/g};
function hueco(t,v){return v.toUpperCase().replace(HUECO[t],'__')}
var HACE={crucigrama:crucigrama,refranes:refranes,sopa:sopa,bingo:bingo,sudoku:sudoku,laberinto:laberinto,cuentas:cuentas,papel:papel};
var CONSOL={crucigrama:1,refranes:1,sopa:1,sudoku:1,laberinto:1,cuentas:1};
/* cuántas hojas salen de lo pedido */
function total(T,o){if(T=='bingo'){var pp=o.clase=='90'?o.letra=='grande'?3:4:o.letra=='grande'?1:4;return Math.ceil(o.cartones/pp)}return T=='papel'?1:Math.max(1,o.hojas||1)}
function una(T,o,num,i,mem){o=Object.assign({},o);var n=total(T,o);o.cod='N.º '+num+(n>1?' · hoja '+(i+1):'');var P=PAPEL[o.papel],r=HACE[T](o,azar(semilla(num,i)),i,mem||{});r.w=P[0];r.h=P[1];return r}
/* junta las soluciones: de una en una o de cuatro en cuatro */
function soluciones(rs,o,num){var P=PAPEL[o.papel],pw=P[0],ph=P[1],pp=rs.length==1?1:4,out=[];for(var d=0;d<rs.length;d+=pp){var l=[X(pw/2,150,'Soluciones',54,'c',1)],cols=pp==1?1:2,fil=pp==1?1:2,an=(pw-220-(cols-1)*80)/cols,al=(ph-380-(fil-1)*80)/fil;rs.slice(d,d+pp).forEach(function(r,i){var hr=r.resp?pp==1?Math.ceil(r.resp.length/3)*42+30:Math.ceil(r.resp.length/2)*30+24:0,k=Math.min(an/r.sw,(al-50-hr)/r.sh,1),x=110+i%cols*(an+80)+(an-r.sw*k)/2,y=230+Math.floor(i/cols)*(al+80);if(rs.length>1)l.push(X(110+i%cols*(an+80),y,'Hoja '+(d+i+1),30,null,1));l=l.concat(H.encaja(r.sol,k,x,y+24));if(r.resp){var nc=pp==1?3:2,z=pp==1?30:21,f=Math.ceil(r.resp.length/nc);r.resp.forEach(function(s,j){l.push(X(110+i%cols*(an+80)+Math.floor(j/f)*an/nc,y+24+r.sh*k+z*1.6+(j%f)*z*1.4,s,z))})}});pie(l,o,pw,ph,'N.º '+num);out.push({w:pw,h:ph,l:l})}return out}
/* de lo elegido en la página a lo que entiende cada creador */
function lee(t){var v={};return(t||'').split(/[\n,;]+/).map(function(s){var i=s.indexOf(':');return(i<0?[s]:[s.slice(0,i),s.slice(i+1).trim()]).map(function(x){return x.trim().slice(0,90)})}).filter(function(e){var k=e[0].toLowerCase();if(!e[0]||v[k])return false;return v[k]=1}).slice(0,60)}
/* sopas para niños: lo que cambia en cada curso (i5, infantil de 5 años; p1 a p6, primaria) */
var CURSOS={i5:{lado:7,cuantas:5,corta:5,letra:'grande',dir:'recta'},p1:{lado:8,cuantas:6,corta:5,letra:'grande',dir:'facil'},p2:{lado:9,cuantas:8,corta:6,letra:'grande',dir:'facil'},p3:{lado:10,cuantas:10,corta:8,letra:'grande',dir:'facil'},p4:{lado:12,cuantas:12,corta:9,letra:'grande',dir:'media'},p5:{lado:13,cuantas:15,corta:10,letra:'normal',dir:'media'},p6:{lado:15,cuantas:18,corta:12,letra:'normal',dir:'dificil'}};
function prepara(T,o,PAL){o=Object.assign({},o);
  if(T=='sopa'){var cu=CURSOS[o.curso];if(cu)for(var cl in cu)o[cl]=cu[cl];if(o.tema=='mias')o.crea=1;if(o.tam){o.lado={p:9,m:12,g:15}[o.tam];o.cuantas={p:8,m:12,g:18}[o.tam]}
    if(o.crea){o.lista=lee(o.palabras).filter(function(e){return limpia(e[0]).length>2});o.propias=1;o.cuantas=60;var le=0,ma=0;o.lista.forEach(function(e){var k=limpia(e[0]).length;le+=k;ma=Math.max(ma,k)});o.lado=Math.min(30,Math.max(9,ma+1,Math.ceil(Math.sqrt(le*2))));if(o.modo=='pistas'&&!o.lista.some(function(e){return e[1]}))o.modo='palabras'}
    else if(o.tema=='todo'){if(o.mide)o.lado={10:11,15:13,20:15,30:18,50:22}[o.cuantas];o.lista=[];'animales frutas cuerpo naturaleza cocina casa deportes musica viajes oficios'.split(' ').forEach(function(k){o.lista=o.lista.concat(PAL[k].l)});if(!o.titulo)o.titulo=o.tam?'Sopa de letras':o.cuantas+' palabras'}
    else{o.lista=PAL[o.tema].l;if(!o.titulo)o.titulo=PAL[o.tema].n}
    if(o.corta){var todas=o.lista,co=o.corta;do o.lista=todas.filter(function(e){var k=limpia(e[0]).length;return k>2&&k<=co});while(o.lista.length<o.cuantas*(o.curso?1.5:0)&&co++<o.lado)}
    if(o.letra=='grande'&&!o.crea){o.lado=Math.min(o.lado,12);o.cuantas=Math.min(o.cuantas,12);o.lista=o.lista.filter(function(e){return limpia(e[0]).length<=10})}}
  if(T=='crucigrama'){o.lista=o.crea?lee(o.palabras).filter(function(e){return limpia(e[0]).length>1}):PAL[o.tema].l;o.propias=!!o.crea;if(o.crea)o.cuantas=60}
  if(T=='refranes')o.lista=PAL.refranes.l;
  if(T=='bingo'&&o.clase=='lista'){if(o.base=='propias')o.lista=lee(o.palabras);else if(o.base=='hasta'){o.lista=[];for(var q=1;q<=o.hasta;q++)o.lista.push([q,String(q)]);while(o.lado>2&&o.lado*o.lado>o.hasta*.62)o.lado--;if(!o.titulo)o.titulo='Bingo del 1 al '+o.hasta}else if(o.base=='animales'||o.base=='ingles'){if(o.base=='ingles')o.idi='en';var gr=(raiz.DIBUJOS||require('./dibujos.js')).l[o.cuales],en=o.idi=='en'?2:1;o.dib={};o.lista=gr.l.map(function(e){o.dib[e[en]]=e[0];return[e[en],e[en]]});while(o.lado>2&&o.lado*o.lado>o.lista.length*.65)o.lado--;if(!o.titulo)o.titulo=en==2?gr.e:gr.t}else o.lista=PAL[o.base].l;}
  return o}
var API={CURSOS:CURSOS,hueco:hueco,prepara:prepara,una:una,total:total,soluciones:soluciones,bombo:bombo,CONSOL:CONSOL,PAPEL:PAPEL,limpia:limpia,azar:azar,nivel:nivel,dureza:dureza,unSudoku:unSudoku,semilla:semilla,resuelve:resuelve,tb:tb,busca:busca,DIR:DIR,FEAS:FEAS,llevadas:llevadas,prestadas:prestadas};
if(typeof module!='undefined'&&module.exports)module.exports=API;else raiz.Juegos=API;
})(this);
