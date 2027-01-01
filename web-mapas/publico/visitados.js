// Mapa de países y provincias visitados: marcar tocando o escribiendo, contar, guardar en el aparato, imprimir y bajar. Configuración en window.VISITA
(function(){
'use strict';
const C=window.VISITA,$=i=>document.getElementById(i),campo=$('lienzo'),orden=$('orden'),NS='http://www.w3.org/2000/svg',quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const s=(t,a)=>{const e=document.createElementNS(NS,t);for(const i in a)e.setAttribute(i,a[i]);return e};
const val=n=>document.querySelector('input[name='+n+']:checked')?.value,llano=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const datos={},trae=k=>datos[k]?Promise.resolve(datos[k]):fetch(C.base+C.mapas[k].id+'.json').then(r=>{if(!r.ok)throw r;return r.json()}).then(d=>datos[k]=d);
/* lo marcado: países y provincias por separado; 1, he estado; 2, quiero ir */
let M={p:{},s:{}};const lee=()=>{try{const g=JSON.parse(localStorage.getItem('visitados'));if(g&&g.p&&g.s)M=g}catch(_){}},guarda=()=>{try{localStorage.setItem('visitados',JSON.stringify(M));return true}catch(_){return false}};lee();
let k='mundo',m,svg,R,W,H,e0,e,cx,cy,paso=0;const suyo=()=>M[C.mapas[k].de];

/* ---- el mapa: se acerca, se aleja y se arrastra, como en los juegos ---- */
function mide(){const b=campo.getBoundingClientRect();W=b.width;H=b.height;e0=Math.min(W/m.w,H/m.h)}
function ajusta(){e=Math.max(e0,Math.min(e0*16,e));const a=W/e/2,b=H/e/2;cx=a*2>=m.w?m.w/2:Math.max(a*.75,Math.min(m.w-a*.75,cx));cy=b*2>=m.h?m.h/2:Math.max(b*.75,Math.min(m.h-b*.75,cy));
  svg.setAttribute('viewBox',[cx-a,cy-b,a*2,b*2].map(v=>v.toFixed(1)).join(' '));campo.style.touchAction=e>e0*1.02?'none':'pan-y';
  for(const r of R){const d=r.a*e*e<(R.length>99?16:40);r.g.setAttribute('r',d?(R.length>99?Math.min(5.5,(W<520?2:3)*e/e0):5.5)/e:0)}
  for(const p of svg.trz)p.setAttribute('patternTransform','rotate('+p.ang+') scale('+1/e+')');$('lejos').disabled=e<=e0*1.02}
function ve(x,y,z){const n=++paso,a=[cx,cy,Math.log(e)],b=[x,y,Math.log(z)],t0=performance.now();if(quieto){cx=x;cy=y;e=z;return ajusta()}
  const f=t=>{if(n!=paso)return;let p=Math.min(1,Math.max(0,(t-t0)/380));p=1-(1-p)**3;cx=a[0]+(b[0]-a[0])*p;cy=a[1]+(b[1]-a[1])*p;e=Math.exp(a[2]+(b[2]-a[2])*p);ajusta();if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const LAPIZ={1:'#4c9f38',2:'#e0a800'};
function monta(){R=m.regiones.filter(r=>r.n);svg=s('svg',{role:'group','aria-label':C.mapas[k].titulo});const d=s('defs',{});
  svg.trz=[1,2].map((t,j)=>{const p=s('pattern',{id:'l-'+t,width:20,height:20,patternUnits:'userSpaceOnUse'});p.append(s('path',{d:'M0 0h20v20H0z',fill:'#fff'}),s('path',{d:'M0 0h20v20H0z',fill:LAPIZ[t],opacity:.4}),s('path',{d:'M0 2.6C6 2 14 3.4 20 2.6M0 7.4C7 8 13 6.7 20 7.4M0 12.5C6 11.9 14 13 20 12.5M0 17.4C7 18 13 16.8 20 17.4',fill:'none',stroke:LAPIZ[t],'stroke-width':3.3,opacity:.82}));p.ang=[-40,-55][j];d.append(p);return p});svg.append(d);
  if(m.contexto)svg.append(s('path',{d:m.contexto,class:'cx'}));for(const b of m.marcos||[])svg.append(s('rect',{x:b[0],y:b[1],width:b[2],height:b[3],class:'mc'}));
  const a=s('g',{}),b=s('g',{});for(const r of m.regiones){const p=s('path',{d:r.d,class:r.n?'z':'cx b'});a.append(p);if(!r.n)continue;r.p=p;r.g=s('circle',{cx:r.x,cy:r.y,class:'z'});p.zona=r.g.zona=r;b.append(r.g)}
  svg.append(a,b);campo.replaceChildren(svg);mide();e=e0;cx=m.w/2;cy=m.h/2;paso++;pinta();ajusta()}
function pinta(){const v=suyo();for(const r of R)for(const x of[r.p,r.g])x.style.fill=v[r.id]?'url(#l-'+v[r.id]+')':'';
  document.querySelectorAll('#listas [data-id]').forEach(b=>{const t=M[b.dataset.de][b.dataset.id]||0;b.className=t?'v'+t:'';b.setAttribute('aria-pressed',!!t);b.title=t?['','He estado','Quiero ir'][t]:''});
  document.querySelectorAll('#listas details').forEach(d=>{const l=[...d.querySelectorAll('[data-id]')];d.querySelector('summary i').textContent=l.filter(b=>b.className=='v1').length+' de '+l.length})}
function toca(x,y){const t=document.elementsFromPoint(x,y).find(q=>q.zona)?.zona,c=campo.getBoundingClientRect();let q=null,dm=18;
  for(const r of R)if(r.a*e*e<170){const d=Math.hypot((r.x-cx)*e+W/2-(x-c.left),(r.y-cy)*e+H/2-(y-c.top));if(d<dm){dm=d;q=r}}
  return !t||!q?t||q:dm<6?q:t}
/* donde hay varios países a menos de un dedo, primero se acerca */
function apreta(x,y){const c=campo.getBoundingClientRect(),z=R.length>99&&e<e0*2.5;if(!z)return false;return R.filter(r=>Math.hypot((r.x-cx)*e+W/2-(x-c.left),(r.y-cy)*e+H/2-(y-c.top))<(W<520?13:9)).length>1}
const P=new Map();let ini=null;
campo.addEventListener('pointerdown',v=>{if(!m||!svg)return;P.set(v.pointerId,[v.clientX,v.clientY]);ini=P.size==1?[v.clientX,v.clientY]:null;try{campo.setPointerCapture(v.pointerId)}catch(_){}});
campo.addEventListener('pointermove',v=>{const a=P.get(v.pointerId);if(!a)return;const n=[v.clientX,v.clientY];
  if(P.size==1){if(ini&&Math.hypot(n[0]-ini[0],n[1]-ini[1])<7)return;ini=null;if(e>e0*1.02){paso++;cx-=(n[0]-a[0])/e;cy-=(n[1]-a[1])/e;ajusta()}}
  else{const o=[...P].find(q=>q[0]!=v.pointerId)[1],d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(n[0]-o[0],n[1]-o[1]);if(d0>4)acerca(d1/d0,(n[0]+o[0])/2,(n[1]+o[1])/2)}
  P.set(v.pointerId,n)});
const suelta=v=>{if(!P.delete(v.pointerId)||v.type!='pointerup'||!ini)return;const[x,y]=ini;ini=null;
  if(apreta(x,y)){const c=campo.getBoundingClientRect();ve(cx+(x-c.left-W/2)/e,cy+(y-c.top-H/2)/e,e0*(W<520?5:3.5));return di('Aquí hay varios muy juntos. Toca ahora el tuyo.')}
  const r=toca(x,y);if(r)elige(r.id,r.nombre)};
campo.addEventListener('pointerup',suelta);campo.addEventListener('pointercancel',suelta);
function acerca(z,x,y){const c=campo.getBoundingClientRect(),dx=x-c.left-W/2,dy=y-c.top-H/2,v=e;paso++;e=Math.max(e0,Math.min(e0*16,e*z));cx+=dx/v-dx/e;cy+=dy/v-dy/e;ajusta()}
campo.addEventListener('wheel',v=>{if(!v.ctrlKey||!svg)return;v.preventDefault();acerca(Math.exp(-v.deltaY/120),v.clientX,v.clientY)},{passive:false});
$('cerca').onclick=()=>svg&&ve(cx,cy,Math.min(e0*16,e*1.8));$('lejos').onclick=()=>svg&&(e/1.8<e0*1.1?ve(m.w/2,m.h/2,e0):ve(cx,cy,e/1.8));
addEventListener('resize',()=>{if(!svg)return;const z=e/e0;mide();e=e0*z;ajusta()});

/* ---- la cuenta ---- */
const di=t=>{const b=document.createElement('b');b.textContent=t;orden.replaceChildren(b)};
function cuenta(){const v=suyo(),T=R.filter(r=>!C.aparte.includes(r.nombre)),de=t=>R.filter(r=>v[r.id]==t),hay=de(1).filter(r=>T.includes(r)).length,ex=de(1).filter(r=>!T.includes(r)).map(r=>r.nombre);return{hay,de:T.length,por:hay?Math.max(1,Math.round(hay/T.length*100)):0,ex,ir:de(2).length,que:C.mapas[k].que}}
const frase=c=>c.hay+' de '+c.de+' '+c.que+(c.hay?', el '+c.por+' %':'')+(c.ex.length?', y '+c.ex.join(' y '):'');
function rotulo(quien){const c=cuenta();if(!c.hay&&!c.ir&&!c.ex.length)return di(quien?quien+' borrado.':C.mapas[k].pide);
  const b=document.createElement('b');b.textContent=frase(c)+'.';orden.replaceChildren(...quien?[quien+'. ']:[],b,c.ir?' Quieres ir a '+c.ir+'.':'')}
function elige(id,n,de){const v=M[de||C.mapas[k].de],t=+val('lapiz');if(v[id]==t)delete v[id];else v[id]=t;const ok=guarda();pinta();rotulo(v[id]?n:n+', borrado');if(!ok)orden.append(' Tu navegador no deja guardarlo: baja la imagen antes de salir.')}
$('listas').addEventListener('click',v=>{const b=v.target.closest('[data-id]');if(b&&m)elige(b.dataset.id,b.textContent)});

/* ---- escribir el nombre ---- */
const busca=$('busca'),sale=$('sale');const halla=()=>{const t=llano(busca.value);if(!t||!m)return[];const o=C.otros||{};
  return R.map(r=>{const l=[r.nombre,...(o[r.nombre]||[])].map(llano);return[r,l.some(q=>q==t)?0:l.some(q=>q.startsWith(t))?1:l.some(q=>q.includes(' '+t))?2:9]}).filter(q=>q[1]<9).sort((a,b)=>a[1]-b[1]||a[0].nombre.localeCompare(b[0].nombre,'es')).map(q=>q[0]).slice(0,5)};
function apunta(r){elige(r.id,r.nombre);busca.value='';ofrece();busca.focus()}
function ofrece(){const l=halla();sale.replaceChildren(...l.map(r=>{const b=document.createElement('button');b.type='button';b.textContent=r.nombre;b.onclick=()=>apunta(r);return b}));if(!l.length&&busca.value.trim())sale.textContent='No está. Prueba a escribirlo de otra forma.'}
busca.addEventListener('input',ofrece);$('escribe').addEventListener('submit',v=>{v.preventDefault();const l=halla();if(l[0])apunta(l[0])});

/* ---- imprimir y guardar ---- */
const titulo=()=>{const c=cuenta();return c.hay||c.ex.length?C.mapas[k].mio+': '+frase(c):C.mapas[k].mio};
function hoja(){const v=suyo(),c=cuenta(),T={1:'#9ad46f',2:'#ffdc62'},q={};for(const i in v)q[i]=T[v[i]];
  const h=Hoja.hoja(m,{titulo:titulo(),credito:C.mapas[k].credito,marca:C.marca,ficha:false,mar:Object.keys(v).length?1:0,pinta:q});
  /* los que no se ven de pequeños llevan un punto */
  const ox=100,oy=m.w>m.h?250:260,pies=h.l.splice(-2);for(const r of R)if(v[r.id]&&r.a<260)h.l.push({t:'c',x:r.x,y:r.y,r:9,re:'#222222',dx:ox,dy:oy},{t:'c',x:r.x,y:r.y,r:6.5,re:T[v[r.id]],dx:ox,dy:oy});
  if(c.ir){h.l.push({t:'r',x:h.w-640,y:128,w:40,h:40,re:T[1],c:'#222',w2:2},{t:'x',x:h.w-588,y:161,s:'He estado',z:34,al:'i',c:'#111',f:'n'},{t:'r',x:h.w-340,y:128,w:40,h:40,re:T[2],c:'#222',w2:2},{t:'x',x:h.w-288,y:161,s:'Quiero ir',z:34,al:'i',c:'#111',f:'n'})}
  h.l.push(...pies);return h}
const nombre=x=>C.mapas[k].archivo+'.'+x,baja=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
const aprieta=t=>new Response(new Blob([Hoja.aBytes(t)]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer().then(a=>{a=new Uint8Array(a);let o='';for(let i=0;i<a.length;i+=8192)o+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return o});
async function pdf(){const h=[hoja()],o={titulo:titulo(),marca:C.marca,papel:val('papel')};let t;if(typeof CompressionStream=='undefined')t=Hoja.aPDF(h,m,o);else{const l=[];Hoja.aPDF(h,m,{...o,comprime:x=>(l.push(x),'')});const c=await Promise.all(l.map(aprieta));let i=0;t=Hoja.aPDF(h,m,{...o,comprime:()=>c[i++]})}return new Blob([Hoja.aBytes(t)],{type:'application/pdf'})}
const foto=()=>new Promise((ok,no)=>{const h=hoja(),i=new Image;i.onerror=no;i.onload=()=>{const c=document.createElement('canvas');c.width=h.w*.8;c.height=h.h*.8;c.getContext('2d').drawImage(i,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(),'image/png')};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(Hoja.aSVG(h,m,' width="'+h.w+'" height="'+h.h+'"'))});
const falla=()=>di('No se ha podido preparar. Vuelve a intentarlo.');
$('baja').onclick=()=>m&&pdf().then(b=>baja(b,nombre('pdf'))).catch(falla);
/* en el móvil se abre la hoja de compartir; si no la hay, se descarga */
const tactil=matchMedia('(pointer:coarse)').matches,puede=f=>{try{return tactil&&navigator.canShare&&navigator.canShare({files:[f]})}catch(_){return false}};
if(puede(new File(['x'],'a.png',{type:'image/png'})))$('foto').textContent='Enviar imagen';
$('foto').onclick=()=>m&&foto().then(b=>{const f=new File([b],nombre('png'),{type:'image/png'});if(!puede(f))return baja(b,f.name);return navigator.share({files:[f]}).catch(x=>{if(x.name!='AbortError')baja(b,f.name)})}).catch(falla);
function llena(pa){$('impreso').innerHTML=Hoja.aSVG(hoja(),m);const t=$('tam')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'tam'}));t.textContent='@page{size:'+pa+' '+(m.w>m.h?'landscape':'portrait')+';margin:0}'}
let ha=0;addEventListener('beforeprint',()=>{if(m)llena(/^mural/.test(val('papel'))?'A4':val('papel'));ha=1});
$('imprime').onclick=()=>{if(!m)return;const pa=val('papel');if(/^mural/.test(pa))return pdf().then(b=>baja(b,nombre('pdf'))).catch(falla);llena(pa);ha=0;print();setTimeout(()=>{if(!ha||tactil)$('ayuda').hidden=false},300)};
document.querySelectorAll('input[name=papel]').forEach(i=>i.addEventListener('change',()=>{$('imprime').firstChild.textContent=/^mural/.test(i.value)?'Bajar los '+i.value.slice(5)+' folios':'Imprimir'}));

/* borrar pide un segundo toque */
let seguro=0;$('borra').onclick=function(){if(!m)return;if(!seguro){seguro=setTimeout(()=>{seguro=0;this.textContent='Borrar todo'},4000);this.textContent='¿Seguro? Toca otra vez para borrar';return}clearTimeout(seguro);seguro=0;this.textContent='Borrar todo';M[C.mapas[k].de]={};guarda();pinta();rotulo()};

/* ---- cambiar de mapa ---- */
function abre(q){k=q;const c=C.mapas[k];busca.value='';sale.replaceChildren();$('rot').textContent='¿No lo encuentras? Escribe '+(c.de=='s'?'la provincia':'el país');document.querySelectorAll('#listas>div').forEach(d=>d.hidden=d.dataset.de!=c.de);
  return trae(k).then(d=>{if(k!=q)return;m=d;monta();rotulo()}).catch(()=>di('No se ha podido cargar el mapa. Recarga la página.'))}
document.querySelectorAll('input[name=mapa]').forEach(i=>i.addEventListener('change',()=>{history.replaceState(null,'',i.value=='mundo'?location.pathname:'#'+i.value);abre(i.value)}));
const h0=location.hash.slice(1);if(C.mapas[h0])document.querySelector('input[name=mapa][value='+h0+']').checked=true;abre(val('mapa'));
addEventListener('storage',v=>{if(v.key=='visitados'){lee();if(svg){pinta();rotulo()}}});
})();
