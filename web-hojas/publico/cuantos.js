/* Calculadora de cartones: cuántos hacen falta y cuánto dura la partida. La usan la página y build.js */
(function(G){
'use strict';
/* valor para n cartones, entre los dos medidos más cercanos (en escala logarítmica, que es como cambia) */
function mide(D,clase,n){var N=D.n,T=D[clase],i=0;n=Math.max(1,Math.min(1000,n));while(i<N.length-2&&N[i+1]<=n)i++;var a=N[i],b=N[i+1],k=Math.log(n/a)/Math.log(b/a);return T[i].map(function(v,j){var x=v+(T[i+1][j]-v)*k;return j==4?x:Math.round(x)})}
function minutos(s){var m=Math.max(1,Math.round(s/60));return m==1?'1 minuto':m+' minutos'}
function folios(n){return Math.ceil(n/4)}
function datos(D,f){var n=f.personas*f.cada,m=Math.min(1000,n),x=mide(D,f.bolas,m),t=x[2]*f.ritmo;return{n:m,pasa:n>1000,folios:folios(m),linea:x[0],de:x[1],bingo:x[2],a:x[3],dos:m>1?Math.round(100/x[4]):0,tiempo:minutos(t),hora:Math.floor(3720/(t+120)),bolas:+f.bolas}}
function mil(n){return n>999?String(n).replace(/(\d)(\d{3})$/,'$1.$2'):String(n)}
function pinta(r){var d='';for(var i=1;i<=r.bolas;i++)d+=i==r.linea?'<i class="l"><b>'+i+'</b></i>':i==r.bingo?'<i class="f"><b>'+i+'</b></i>':i<r.bingo?'<i class="s"></i>':'<i></i>';
  return'<p class="gran"><span><b>'+mil(r.n)+'</b> '+(r.n==1?'cartón':'cartones')+'</span><span><b>'+mil(r.folios)+'</b> '+(r.folios==1?'folio':'folios')+'</span><span><b>'+r.tiempo.split(' ')[0]+'</b> '+r.tiempo.split(' ')[1]+'</span></p>'+
  (r.pasa?'<p class="res">Aquí salen 1.000 cartones como mucho. La cuenta es para 1.000.</p>':'')+
  '<div class="puntos" aria-hidden="true">'+d+'</div>'+
  '<p class="lee"><span class="m l"></span><b>Línea</b> con '+r.linea+' bolas cantadas.</p><p class="lee"><span class="m f"></span><b>Bingo</b> con '+r.bingo+'. En 8 de cada 10 partidas, entre '+r.de+' y '+r.a+'.</p>'+
  '<p class="lee">'+(r.dos?'Dos cartones acaban a la vez en 1 de cada '+r.dos+' partidas. ':'')+'En una hora '+(r.hora==1?'cabe 1 partida':'caben '+r.hora+' partidas')+', con dos minutos entre una y otra.</p>'}
G.Cuantos={datos:datos,pinta:pinta,mide:mide,mil:mil};
if(typeof module!='undefined'&&module.exports){module.exports=G.Cuantos;return}
var D=window.PARTIDAS,$=function(i){return document.getElementById(i)},F=$('panel'),num=azar(),tarea=0,R;
function azar(){return 10000+Math.floor(Math.random()*90000)}
function avisa(t){$('aviso').textContent=t||'';$('aviso').hidden=!t}
function entero(e,tope){var v=parseInt(e.value,10);return v>0?Math.min(tope,v):0}
/* el bombo recibe el mismo número de hoja y el mismo ritmo, detrás de #, que no llega al servidor */
function cuenta(){var p=entero(F.personas,1000);tarea++;avisa(p?'':'Escribe cuántas personas sois.');$('imprime').disabled=$('baja').disabled=!p;if(!p)return;
  R=Cuantos.datos(D,{personas:p,cada:+F.cada.value,bolas:F.bolas.value,ritmo:+F.ritmo.value});$('sale').innerHTML=pinta(R);$('imprime').lastChild.textContent='Imprimir '+mil(R.n)+(R.n==1?' cartón':' cartones');
  $('canta').href=$('canta').href.split('#')[0]+'#b='+btoa(JSON.stringify([num,{clase:F.bolas.value,letra:'normal'},+F.ritmo.value])).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
/* a trozos, para que el móvil no se pare */
function pide(){return Juegos.prepara('bingo',{clase:F.bolas.value,cartones:R.n,letra:'normal',titulo:'',papel:Hoja.carta()?'carta':'A4'},window.PALABRAS)}
Hoja.alImprimir(function(){if($('imprime').disabled)return;var o=pide(),mem={};return Hoja.seguidas(Juegos.total('bingo',o),function(i){return Juegos.una('bingo',o,num,i,mem)})});
function todas(){var o=pide(),n=Juegos.total('bingo',o),mem={},rs=[],yo=++tarea;return new Promise(function(ok,no){(function sigue(){if(yo!=tarea)return no('otra');try{var t=Date.now();while(rs.length<n&&Date.now()-t<60)rs.push(Juegos.una('bingo',o,num,rs.length,mem));
    if(rs.length<n){avisa('Preparando la hoja '+rs.length+' de '+n+'…');setTimeout(sigue,0);return}avisa();ok(rs)}catch(e){no(e)}})()})}
function falla(e){if(e!='otra')avisa('No se ha podido preparar. Vuelve a intentarlo.')}
$('imprime').onclick=function(){todas().then(Hoja.imprime).catch(falla)};
$('baja').onclick=function(){todas().then(function(h){return Hoja.aBlob(h,'Cartones de bingo')}).then(function(b){Hoja.guarda(b,'bingo-'+F.bolas.value+'-bolas-'+R.n+'-cartones-'+num+'.pdf')}).catch(falla)};
F.addEventListener('input',cuenta);F.addEventListener('submit',function(e){e.preventDefault()});
cuenta();
})(typeof window!='undefined'?window:globalThis);
