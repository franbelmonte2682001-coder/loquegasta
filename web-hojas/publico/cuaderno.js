/* Página de un tema: se marcan varias hojas y salen juntas, con las soluciones al final. */
(function(){
'use strict';
var C=window.TEMA,$=function(i){return document.getElementById(i)},F=$('panel'),num=azar(),tarea=0;
function azar(){return 10000+Math.floor(Math.random()*90000)}
function avisa(t){$('aviso').textContent=t||'';$('aviso').hidden=!t}
function marcadas(){return C.h.filter(function(h){return document.querySelector('[name=elige][value="'+h.b+'"]').checked})}
/* lo que hay que dibujar: una entrada por folio */
function plan(){var k=+F.veces.value,l=[],fi=[],s=0;marcadas().forEach(function(h){var o=Object.assign({},h.o,{papel:F.papel.value});if(h.t=='bingo')o.cartones=k;o=Juegos.prepara(h.t,o,window.PALABRAS);
    var n=h.t=='bingo'?Juegos.total(h.t,o):k,mem={};for(var i=0;i<n;i++)l.push({t:h.t,o:o,i:i,mem:mem});if(h.t=='bingo'&&o.fichas)fi=fi.concat(Juegos.bombo(o));if(o.sol)s+=n});
  if(C.mezcla)l.sort(function(a,b){return a.i-b.i});
  l.forEach(function(x,i){if(x.t!='bingo'){x.i=i;x.o=Object.assign({},x.o,{hojas:l.length})}});return{l:l,fi:fi,sol:F.sol&&F.sol.checked?Math.ceil(s/(s==1?1:4)):0}}
function cuenta(){var p=plan(),n=p.l.length+p.fi.length+p.sol,m=marcadas().length;$('cuantas').textContent=m?'Has marcado '+m+': '+n+(n==1?' folio':' folios')+(p.sol?', con las soluciones al final':p.fi.length?', con las fichas para cantar':''):'Marca alguna hoja de abajo.';$('imprime').disabled=$('baja').disabled=!m;avisa()}
function junta(rs,p){var s=p.sol?rs.filter(function(r){return r.sol}):[];return rs.concat(p.fi,s.length?Juegos.soluciones(s,p.l[0].o,num):[])}
Hoja.alImprimir(function(){var p=plan();return junta(Hoja.seguidas(p.l.length,function(i){var x=p.l[i];return Juegos.una(x.t,x.o,num,x.i,x.mem)}),p)});
/* a trozos, para que el móvil no se pare */
function todas(){var p=plan(),rs=[],yo=++tarea;return new Promise(function(ok,no){(function sigue(){if(yo!=tarea)return no('otra');try{var t=Date.now();while(rs.length<p.l.length&&Date.now()-t<60){var x=p.l[rs.length];rs.push(Juegos.una(x.t,x.o,num,x.i,x.mem))}
    if(rs.length<p.l.length){avisa('Preparando la hoja '+rs.length+' de '+p.l.length+'…');setTimeout(sigue,0);return}
    avisa();ok(junta(rs,p))}catch(e){no(e)}})()})}
function falla(e){if(e!='otra')avisa('No se ha podido preparar. Vuelve a intentarlo.')}
$('imprime').onclick=function(){todas().then(Hoja.imprime).catch(falla)};
$('baja').onclick=function(){todas().then(function(h){return Hoja.aBlob(h,C.h1)}).then(function(b){Hoja.guarda(b,C.b+'-'+num+'.pdf')}).catch(falla)};
document.addEventListener('change',function(e){if(e.target.form==F){num=azar();tarea++;cuenta()}});
F.addEventListener('submit',function(e){e.preventDefault()});
if(Hoja.carta()&&F.papel.value=='A4')F.papel.value='carta';
cuenta();
})();
