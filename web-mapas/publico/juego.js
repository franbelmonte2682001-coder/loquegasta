// Juegos de mapas: estudiar, señalar, test, capitales, escribir, colocar y ruleta. Configuración en window.JUEGO
(function(){
'use strict';
const C=window.JUEGO,$=i=>document.getElementById(i),campo=$('lienzo'),orden=$('orden'),lado=$('lado'),NS='http://www.w3.org/2000/svg';
const COL=['#ffc94d','#9ad46f','#ff9c86','#c6abef','#ffe45e','#86cbee','#f3b06b'],quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const datos={};let m,svg,R,z,J,modo,turno=0,reto=null,aula=null,lugar=C.lugares[0][0],parte=0,eb,bx,by;
const h=(t,a,...k)=>{const e=document.createElement(t);for(const i in a||{})i.startsWith('on')?e[i]=a[i]:a[i]===false||a[i]==null||e.setAttribute(i,a[i]===true?'':a[i]);e.append(...k.flat().filter(x=>x!=null&&x!==false));return e};
const s=(t,a)=>{const e=document.createElementNS(NS,t);for(const i in a)e.setAttribute(i,a[i]);return e};
const azar=n=>()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const baraja=(l,r=Math.random)=>{l=[...l];for(let i=l.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[l[i],l[k]]=[l[k],l[i]]}return l};
const trae=id=>datos[id]?Promise.resolve(datos[id]):fetch(C.base+id+'.json').then(r=>{if(!r.ok)throw r;return r.json()}).then(d=>datos[id]=d);
const val=n=>document.querySelector('input[name='+n+']:checked')?.value;
/* la capital, si se puede preguntar: ni discutida ni con el mismo nombre */
const cap=r=>{const c=(r.capital||'').replace(lugar=='espana-comunidades'?' (sede)':'\0','');return c&&!c.includes('(')&&c!=r.nombre&&!r.nombre.endsWith(' de '+c)&&!r.nombre.startsWith(c+' ')?c:''};

/* ---- el mapa: se acerca, se aleja y se arrastra ---- */
let W,H,e0,e,cx,cy;
/* las partes de un continente: solo cuentan sus países y el mapa se acerca a ellos */
const dentro=r=>!parte||C.partes[parte][1].includes(r.id);
function encaja(){eb=e0;bx=m.w/2;by=m.h/2;if(!parte)return;let a=1e9,b=1e9,c=0,d=0;for(const r of R){const q=r.p.getBBox();if(q.width>m.w*.3){if(!r.cap)continue;const[x,y]=r.cap[0];a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x+70);d=Math.max(d,y);continue}a=Math.min(a,q.x);b=Math.min(b,q.y);c=Math.max(c,q.x+q.width);d=Math.max(d,q.y+q.height)}eb=Math.max(e0,Math.min(e0*5,W/(c-a)*.9,H/(d-b)*.9));bx=(a+c)/2;by=(b+d)/2}
/* el nombre va debajo de la marca, y encima si se saldría por abajo */
const baja=r=>(r.y+24/e>m.h?-17:17)/e;
function mide(){const b=campo.getBoundingClientRect();W=b.width;H=b.height;e0=Math.min(W/m.w,H/m.h)}
function ajusta(){e=Math.max(e0,Math.min(e0*14,e));const a=W/e/2,b=H/e/2;/* deja llevar al centro lo que está en el borde */cx=a*2>=m.w?m.w/2:Math.max(a*.75,Math.min(m.w-a*.75,cx));cy=b*2>=m.h?m.h/2:Math.max(b*.75,Math.min(m.h-b*.75,cy));
  svg.setAttribute('viewBox',[cx-a,cy-b,a*2,b*2].map(v=>v.toFixed(1)).join(' '));campo.style.touchAction=e>eb*1.02?'none':'pan-y';
  for(const r of R){if(r.punto)r.g.setAttribute('transform','translate('+r.x+' '+r.y+') scale('+(W<520?.74:1)/e+')');else r.g.setAttribute('r',r.a*e*e<(R.length>99?16:40)?(R.length>99?Math.min(5.5,(W<520?2:3)*e/e0):5.5)/e:0);if(r.t){r.t.setAttribute('font-size',12.5/e);if(r.punto)r.t.setAttribute('y',r.y+baja(r));if(!C.capas)r.t.style.display=r.fijo||r.w*e>r.nombre.length*5.2&&r.a*e*e>200?'':'none'}}
  if(C.capas){/* los nombres que se pisarían esperan a que se acerque el mapa */const l=[];for(const r of [...R].sort((a,b)=>(b.fijo||0)-(a.fijo||0))){if(!r.t)continue;const a=r.nombre.length*3.5/e,x=r.x,y=r.y+(r.punto?baja(r):0),k=r.fijo||!l.some(q=>Math.abs(q[0]-x)<q[2]+a&&Math.abs(q[1]-y)<14/e)&&!R.some(q=>q!=r&&q.punto&&Math.abs(q.x-x)<a+8/e&&Math.abs(q.y-y)<13/e);r.t.style.display=k?'':'none';if(k)l.push([x,y,a])}}
  for(const p of svg.trz)p.setAttribute('patternTransform','rotate('+p.ang+') scale('+1/e+')');
  $('lejos').disabled=e<=e0*1.02}
let paso=0;
function ve(x,y,k){const n=++paso,a=[cx,cy,Math.log(e)],b=[x,y,Math.log(k)],t0=performance.now();if(quieto){cx=x;cy=y;e=k;return ajusta()}
  const f=t=>{if(n!=paso)return;let p=Math.min(1,(t-t0)/380);p=1-(1-p)**3;cx=a[0]+(b[0]-a[0])*p;cy=a[1]+(b[1]-a[1])*p;e=Math.exp(a[2]+(b[2]-a[2])*p);ajusta();if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const todo=()=>ve(bx,by,eb);
/* si la zona es diminuta, el mapa se acerca solo */
function enfoca(r){const v=()=>Math.abs(e/eb-1)>.02||parte&&Math.hypot(cx-bx,cy-by)*e>9?todo():0;if(r.punto)return v();const l=Math.sqrt(r.a);if(l*eb>=26)return v();ve(r.x,r.y,Math.max(eb,Math.min(e0*5,Math.max(eb*1.6,34/l))))}
/* en el mapa de relieve: triángulo, montañas; cuadrado, llanuras; punto, cabos */
const MARCA={sierra:'M0 -9L10 7H-10Z',pico:'M0 -9L10 7H-10Z',llano:'M-7 -7H7V7H-7Z',cabo:'M0 -6A6 6 0 1 1 0 6A6 6 0 1 1 0 -6'};
function monta(d){/* los botones de acercar, en la esquina de abajo que no tape nada */{const a=.17*d.w,h=100*d.w/355;const t=f=>d.regiones.filter(r=>r.n&&r.y>d.h-h&&f(r)).length;$('cerca').parentNode.classList.toggle('izq',!!d.aparte||t(r=>r.x>d.w-a)>t(r=>r.x<a))}m=d;R=m.regiones.filter(r=>r.n&&dentro(r));/* Rusia no cabe entera al lado de sus vecinos: por partes, su nombre va en Moscú */for(const r of R)if(r.w>m.w*.3&&r.w<m.w&&r.cap){r.o=r.o||[r.x,r.y];[r.x,r.y]=parte?r.cap[0]:r.o}svg=s('svg',{role:'group','aria-label':'Mapa mudo'});lapices();
  if(m.contexto)svg.append(s('path',{d:m.contexto,class:'cx'}));for(const b of m.marcos||[])svg.append(s('rect',{x:b[0],y:b[1],width:b[2],height:b[3],class:'mc'}));
  const a=s('g',{class:C.capas?'fi':''}),b=s('g',{class:C.capas?'pt':''}),c=s('g',{class:'nm'}),l=s('g',{class:'li'}),an=s('g',{class:'an2'}),re=s('g',{class:'re'});
  (m.relieve||[]).forEach(q=>re.append(s('path',{d:q})));for(const q of m.rios||[])if(typeof q=='string')l.append(s('path',{d:q,class:'pas'}));
  for(const r of m.regiones){const p=s('path',{d:r.punto?MARCA[r.tipo]:r.d,class:r.n&&dentro(r)?'z ':'cx b'+(r.terr?' ve':'')+(r.fino?' fino':'')});(r.punto?b:r.linea?l:a).append(p);if(!r.n||!dentro(r))continue;r.p=p;
    /* un río es una raya: se deja tocar también un poco al lado */if(r.linea){const q=s('path',{d:r.d});q.zona=r;an.append(q)}if(C.capas)p.dataset.t=r.tipo;r.t=null;r.fijo=0;p.zona=r;p.setAttribute('role','button');p.setAttribute('aria-label','Zona '+r.n);if(r.punto){r.g=p;continue}r.g=s('circle',{cx:r.x,cy:r.y,class:'z '});r.g.zona=r;b.append(r.g)}
  svg.append(a,re,an,l,b,c);svg.nombres=c;campo.replaceChildren(svg);mide();encaja();e=eb;cx=bx;cy=by;paso++;ajusta();{/* en una parte, los botones van a la esquina con menos países; si empatan, abajo */const z=$('cerca').parentNode.classList;z.remove('alta');if(parte){const n=(d,a)=>R.filter(r=>{const x=(r.x-cx)*e*(d?1:-1),y=(r.y-cy)*e*(a?-1:1);return x>W/2-60&&y>H/2-112}).length,l=[[1,0],[0,0],[1,1],[0,1]].map(q=>[n(...q),q]).sort((a,b)=>a[0]-b[0])[0][1];z.toggle('izq',!l[0]);z.toggle('alta',!!l[1])}}}
const LAPIZ={ok:'#4c9f38',mal:'#dd3b35',no:'#dd3b35',casi:'#e0b400',foco:'#f08c00'};
const clase=(r,c)=>{for(const x of[r.p,r.g]){x.setAttribute('class','z '+(c||''));if(r.linea)x.style.stroke=LAPIZ[c]||'';else x.style.fill=LAPIZ[c]?r.punto?LAPIZ[c]:'url(#l-'+c+')':''}};
const conEl=r=>r.con||r.nombre,pregunta=r=>r.linea?'¿Qué río es?':r.tipo=='provincia'?'¿Qué provincia es?':C.capas?r.tipo=='cabo'?'¿Qué cabo es?':'¿Cómo se llama?':'¿Qué '+C.una+' es?';
function lapices(){const d=s('defs',{});svg.trz=Object.keys(LAPIZ).map((k,j)=>{const p=s('pattern',{id:'l-'+k,width:20,height:20,patternUnits:'userSpaceOnUse'});p.append(s('path',{d:'M0 0h20v20H0z',fill:'#fff'}),s('path',{d:'M0 0h20v20H0z',fill:LAPIZ[k],opacity:.32}),s('path',{d:'M0 2.6C6 2 14 3.4 20 2.6M0 7.4C7 8 13 6.7 20 7.4M0 12.5C6 11.9 14 13 20 12.5M0 17.4C7 18 13 16.8 20 17.4',fill:'none',stroke:LAPIZ[k],'stroke-width':3.3,opacity:.82}));p.ang=[-40,-55,-55,-35,-48][j];d.append(p);return p});svg.append(d)}
function rotula(r,fijo){if(r.t)r.t.remove();r.fijo=fijo;r.t=s('text',{x:r.x,y:r.y,class:r.linea?'az':''});r.t.textContent=r.nombre;svg.nombres.append(r.t);ajusta()}
function limpia(){for(const r of R){clase(r);if(r.t)r.t.remove();r.t=null;r.fijo=0;r.p.removeAttribute('tabindex')}}
function toca(x,y){const pide=modo=='ruleta'?S?.r:modo=='colocar'?J?.mano:J?.r,ts=document.elementsFromPoint(x,y).filter(q=>q.zona).map(q=>q.zona),t=C.capas&&!ts[0]?.punto&&ts.includes(pide)?pide:ts[0],c=campo.getBoundingClientRect();let q=null,dm=20;
  if(x<c.left||x>c.right||y<c.top||y>c.bottom)return null;
  for(const r of R)if(r.a*e*e<170){const d=Math.hypot((r.x-cx)*e+W/2-(x-c.left),(r.y-cy)*e+H/2-(y-c.top));if(d<dm){dm=d;q=r}}
  if(!t||!q)return t||q;
  /* entre dos zonas pegadas, vale la que se pregunta */
  return t==pide?t:q==pide&&dm<12||dm<6?q:t}
const P=new Map();let ini=null;
campo.addEventListener('pointerdown',v=>{if(!m||v.target.closest('.rul'))return;P.set(v.pointerId,[v.clientX,v.clientY]);ini=P.size==1?[v.clientX,v.clientY]:null;try{campo.setPointerCapture(v.pointerId)}catch(_){}});
campo.addEventListener('pointermove',v=>{const a=P.get(v.pointerId);if(!a)return;const n=[v.clientX,v.clientY];
  if(P.size==1){if(ini&&Math.hypot(n[0]-ini[0],n[1]-ini[1])<7)return;ini=null;if(e>e0*1.02){paso++;cx-=(n[0]-a[0])/e;cy-=(n[1]-a[1])/e;ajusta()}}
  else{const o=[...P].find(q=>q[0]!=v.pointerId)[1],d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(n[0]-o[0],n[1]-o[1]);if(d0>4)acerca(d1/d0,(n[0]+o[0])/2,(n[1]+o[1])/2)}
  P.set(v.pointerId,n)});
const suelta=v=>{if(P.delete(v.pointerId)&&v.type=='pointerup'&&ini){const r=toca(...ini);ini=null;if(r)elige(r)}};
campo.addEventListener('pointerup',suelta);campo.addEventListener('pointercancel',suelta);
function acerca(k,x,y){const c=campo.getBoundingClientRect(),dx=x-c.left-W/2,dy=y-c.top-H/2,v=e;paso++;e=Math.max(e0,Math.min(e0*14,e*k));cx+=dx/v-dx/e;cy+=dy/v-dy/e;ajusta()}
campo.addEventListener('wheel',v=>{if(!v.ctrlKey||!m)return;v.preventDefault();acerca(Math.exp(-v.deltaY/120),v.clientX,v.clientY)},{passive:false});
campo.addEventListener('keydown',v=>{if((v.key=='Enter'||v.key==' ')&&v.target.zona){v.preventDefault();elige(v.target.zona)}});
$('cerca').onclick=()=>m&&ve(cx,cy,Math.min(e0*14,e*1.8));$('lejos').onclick=()=>m&&(e/1.8<e0*1.1?ve(m.w/2,m.h/2,e0):ve(cx,cy,e/1.8));
addEventListener('resize',()=>{if(!m)return;const k=e/eb;mide();encaja();e=eb*k;ajusta()});

/* ---- la partida ---- */
/* «¡Bien!» y «No» van a boli rojo, como los pone el profe */
const di=(...k)=>{k=k.flat();const c=typeof k[0]=='string'&&k[0].match(/^(¡Bien!|No\.|Ahí no:) ?/);if(c)k.splice(0,1,h('i',{class:'boli'},c[1]),' ',k[0].slice(c[0].length));orden.replaceChildren(...k)},b=t=>h('b',{},t),boton=(t,f,c)=>h('button',{type:'button',class:c||'pr',onclick:f},t);
const luego=(f,t)=>{const n=turno;setTimeout(()=>n==turno&&f(),t)};
const sirve=()=>modo=='capitales'?R.filter(cap):R;
const guarda=()=>'marca.'+lugar+(parte?'-'+parte:'')+'.'+modo+'.'+J.total,lee=k=>{try{return+localStorage.getItem(k)||0}catch(_){return 0}};
function gomets(){const n=J.total,k=J.hechos;return n>20?null:h('div',{class:'gom','aria-hidden':'true'},[...Array(n)].map((_,i)=>h('i',{class:k[i]||(i==k.length&&J.r?'y':'')})))}
function cuenta(){return h('p',{class:'cta'},'Pregunta '+(J.total-J.cola.length)+' de '+J.total+(J.bien?'. Llevas '+J.bien+' bien':''))}
function pon(...k){lado.replaceChildren(...k.filter(Boolean),pie())}
function pie(){if(modo=='estudiar'||modo=='ruleta')return'';return h('div',{class:'pie'},boton('Empezar de nuevo',()=>{reto=null;empieza()},'txt'),aula?.s!=null&&!C.dentro?boton('Jugar por libre',()=>{location.href=location.pathname},'txt'):null)}
function empieza(l){turno++;limpia();quitaRuleta();if(!l)todo();
  if(modo=='estudiar')return estudia();if(modo=='ruleta')return sortea();
  const n=reto?reto.n:aula?aula.n||999:+val('n')||999,sem=reto?reto.s:aula?.s??Math.floor(Math.random()*1e6),t=l||baraja(sirve(),azar(sem)).slice(0,n);
  J={cola:t,total:t.length,bien:0,hechos:[],mal:[],sem,n,suelta:!!l,r:null};
  if(modo=='senalar'||modo=='colocar')for(const r of R)r.p.setAttribute('tabindex',0);
  modo=='colocar'?coloca():sigue()}
function sigue(){J.r=J.cola.shift();J.fallo=0;turno++;if(!J.r)return fin();const r=J.r;
  if(modo=='senalar'){di('Toca: ',b(r.nombre));return pon(cuenta(),gomets(),reta())}
  clase(r,'foco');enfoca(r);
  if(modo=='escribir'){di(pregunta(r));const i=h('input',{type:'text',id:'resp',autocomplete:'off',autocapitalize:'words',spellcheck:'false','aria-label':'Escribe el nombre'});
    pon(cuenta(),gomets(),h('form',{class:'esc',onsubmit:v=>{v.preventDefault();if(i.value.trim())escrito(i.value)}},i,h('button',{class:'si'},'Comprobar')),boton('No lo sé',()=>responde(false,'Es ',r),'txt'),reta());if(J.total-J.cola.length>1||matchMedia('(pointer:fine)').matches)i.focus({preventScroll:true});return}
  const deCap=modo=='capitales',txt=q=>deCap?cap(q):q.nombre;di(deCap?['Capital de ',b(r.nombre)]:pregunta(r));if(deCap)rotula(r,1);
  /* las opciones falsas salen primero de los vecinos */
  const ve=baraja(C.capas?R.filter(q=>q!=r&&q.tipo==r.tipo):(r.v||[]).map(n=>R.find(q=>q.n==n)).filter(q=>q&&txt(q))).slice(0,C.capas?3:2),ot=baraja(sirve().filter(q=>q!=r&&!ve.includes(q))),op=baraja([r,...ve,...ot].filter((q,i,l)=>l.findIndex(z=>txt(z)==txt(q))==i).slice(0,4));
  const g=h('div',{class:'ops'},op.map(q=>{const x=boton(txt(q),()=>{for(const y of g.children){y.disabled=true;if(y.q==r)y.classList.add('bien')}if(q!=r)x.classList.add('mal');responde(q==r,deCap?'Es '+cap(r)+', capital de ':'Es ',r)},'op');x.q=q;return x}));
  pon(cuenta(),gomets(),g,reta())}
function reta(){return aula?.s!=null?h('p',{class:'nota'},'Tarea '+aula.s+'. Toda la clase tiene estas mismas preguntas.'):reto?h('p',{class:'nota'},'Te han retado: '+reto.b+' de '+J.total+'. A ver si lo superas.'):null}
/* fin de una pregunta de test o de escribir */
function responde(ok,t,r,extra){J.hechos.push(ok?'b':'f');if(ok){J.bien++;clase(r,'ok')}else{J.mal.push(r);clase(r,'mal')}rotula(r,1);J.r=null;
  di(ok?'¡Bien! ':'No. ',t,b(t=='Es '?conEl(r):r.nombre),extra||'');turno++;if(ok)return luego(()=>{r.fijo=0;sigue()},extra?1900:1100);avanza(r)}
function avanza(r){const x=boton('Siguiente',()=>{r.fijo=0;sigue()},'si');[...lado.querySelectorAll('form,.txt')].forEach(q=>q.remove());lado.append(x);x.focus({preventScroll:true})}
const llano=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim().replace(/^(el|la|los|las) /,'');
const OTROS={chequia:['republica checa'],bizkaia:['vizcaya'],gipuzkoa:['guipuzcoa'],girona:['gerona'],lleida:['lerida'],ourense:['orense'],alava:['araba'],'islas baleares':['baleares','illes balears'],navarra:['nafarroa'],'paises bajos':['holanda'],'reino unido':['gran bretana','uk'],'estados unidos':['eeuu','ee uu','usa','estados unidos de america'],'ciudad del vaticano':['vaticano'],'cordillera cantabrica':['cantabrica'],'cordillera costero catalana':['costero catalana','cordilleras costero catalanas','sistema costero catalan','cordillera catalana'],'cordillera penibetica':['penibetica','sistema penibetico'],'cordillera subbetica':['subbetica','sistema subbetico'],'depresion del ebro':['valle del ebro'],'depresion del guadalquivir':['valle del guadalquivir'],'cabo de creus':['creus','cabo creus'],'cabo de finisterre':['finisterre','cabo finisterre','fisterra','cabo fisterra'],'cabo de gata':['gata','cabo gata'],'cabo de la nao':['nao','la nao','cabo nao','cabo la nao'],'estaca de bares':['cabo de estaca de bares','bares'],'macizo galaico':['galaico','macizo galaico leones'],'submeseta norte':['meseta norte'],'submeseta sur':['meseta sur'],teide:['pico del teide','pico teide'],misisipi:['mississippi'],misuri:['missouri'],luisiana:['louisiana'],texas:['tejas'],pensilvania:['pennsylvania'],hawai:['hawaii'],'nuevo hampshire':['new hampshire'],'distrito de columbia':['washington dc','washington d c'],birmania:['myanmar'],'timor oriental':['timor leste'],'r d del congo':['republica democratica del congo','rd congo','rdc','congo kinsasa'],'rep centroafricana':['republica centroafricana'],congo:['republica del congo','congo brazzaville'],esuatini:['suazilandia'],'comunidad de madrid':['madrid'],'comunidad valenciana':['valencia','pais valenciano'],'region de murcia':['murcia'],'pais vasco':['euskadi'],'castilla la mancha':['castilla mancha'],'emiratos arabes unidos':['emiratos','emiratos arabes'],'cabo verde':['cap verde'],bielorrusia:['belarus'],'macedonia del norte':['macedonia'],'santa cruz de tenerife':['tenerife'],catar:['qatar'],'arabia saudi':['arabia saudita'],'republica dominicana':['rep dominicana'],bosnia:[],'bosnia y herzegovina':['bosnia','bosnia herzegovina']};
function lejos(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=q}return p[b.length]}
function escrito(t){const r=J.r,a=llano(t),n=llano(r.nombre);if(a==n||(OTROS[n]||[]).includes(a))return responde(true,'Es ',r);
  const otro=R.find(q=>q!=r&&llano(q.nombre)==a);if(!otro&&n.length>4&&lejos(a,n)<=(n.length>9?2:1))return responde(true,'Se escribe ',r,'.');
  responde(false,'Es ',r,otro?'':'. Has puesto «'+t.trim()+'».')}
/* tocar una zona del mapa */
function elige(r){if(modo=='estudiar')return ficha(r);if(modo=='ruleta')return situa(r);if(!J)return;
  if(modo=='colocar')return deja(r);if(modo!='senalar'||!J.r)return;
  if(r==J.r){J.hechos.push(J.fallo?'f':'b');if(!J.fallo){J.bien++;clase(r,'ok')}else clase(r,'casi');rotula(r);di('¡Bien! Es ',b(conEl(r)));J.r=null;turno++;return luego(sigue,750)}
  if(r.p.getAttribute('class')!='z ')return di('Ese ya está hecho. Toca: ',b(J.r.nombre));
  if(!J.fallo++){J.mal.push(J.r);tiembla(r);return di('Eso es '+conEl(r)+'. Toca: ',b(J.r.nombre))}
  const q=J.r;J.hechos.push('f');J.r=null;turno++;clase(q,'mal');rotula(q,1);enfoca(q);di('Está aquí: ',b(q.nombre));avanza(q)}
function tiembla(r){clase(r,'no');setTimeout(()=>r.p.getAttribute('class')=='z no'&&clase(r),700)}
const NOTA=x=>x>=9?'¡Sobresaliente!':x>=7?'Notable':x>=6?'Bien':x>=5?'Suficiente':'A repasar';
function fin(){todo();const t='',k=guarda(),an=lee(k);di(t+'Has acertado ',b(J.bien+' de '+J.total),' a la primera.');let n=null;
  if(!J.suelta){if(reto)n=J.bien>reto.b?'Has superado el reto, que estaba en '+reto.b+'.':J.bien==reto.b?'Empate: el reto estaba en '+reto.b+'.':'El reto estaba en '+reto.b+'. Prueba otra vez.';
    else if(an)n=J.bien>an?'Es tu mejor marca. Antes tenías '+an+'.':'Tu mejor marca es '+an+' de '+J.total+'.';if(J.bien>an)try{localStorage.setItem(k,J.bien)}catch(_){}}
  const f=J.mal;pon(h('div',{class:'not','aria-hidden':'true'},b(J.bien+'/'+J.total),NOTA(J.bien/J.total*10)),gomets(),n&&h('p',{class:'nota'},n),f.length?h('div',{class:'rep'},h('p',{},'Para repasar:'),h('ul',{},f.map(r=>h('li',{},b(r.nombre),modo=='capitales'?' '+cap(r):'')))):null,
    f.length?boton('Repetir solo los fallos',()=>{reto=null;empieza(baraja(f))},'si'):boton('Jugar otra vez',()=>{reto=null;empieza()},'si'),J.suelta?null:aula?.s!=null?boton('Copiar mi resultado',resultado):boton('Retar a alguien',manda))}
/* tarea de clase: la nota la copia cada uno y se la manda a su profe */
function resultado(v){copia('Tarea '+aula.s+', '+C.nombre+(parte?', '+C.partes[parte][0]:'')+' ('+C.juegos[modo]+'): '+J.bien+' de '+J.total+' a la primera.',v.currentTarget,'Copiado, pégalo donde te diga tu profe')}
function copia(t,x,ok){const mal=()=>{const i=h('input',{class:'cop',readonly:true,value:t,'aria-label':'Copia este texto'});x.replaceWith(i);i.select()};try{navigator.clipboard.writeText(t).then(()=>x.textContent=ok,mal)}catch(_){mal()}}
function manda(v){const x=v.currentTarget,u=location.origin+location.pathname.replace('/insertar/','/juegos/')+'#reto='+[modo,J.n,J.sem,J.bien,...C.capas?[C.lugares.findIndex(q=>q[0]==lugar)]:parte?[parte]:[]].join('.'),t='He acertado '+J.bien+' de '+J.total+' en «'+C.nombre+(parte?', '+C.partes[parte][0]:'')+'». Te tocan las mismas preguntas. ¿Me superas?';
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)return navigator.share({text:t,url:u}).catch(()=>{});
  copia(t+' '+u,x,'Enlace copiado, pégalo donde quieras')}

/* ---- colocar los nombres ---- */
let coge=null;
function coloca(){J.quedan=J.cola;J.cola=[];J.mano=null;J.fallados=new Set;bandeja()}
function bandeja(){if(!J.quedan.length){turno++;di('¡Bien! Todos colocados.');pon();return luego(fin,700)}const v=J.quedan.slice(0,12);if(!v.includes(J.mano))J.mano=null;
  di(J.mano?['¿Dónde está ',b(J.mano.nombre),'?']:'Arrastra cada nombre a su sitio, o tócalo y luego toca el mapa.');
  pon(h('p',{class:'cta'},J.total-J.quedan.length+' de '+J.total+' colocados'),gomets(),h('div',{class:'ban'},v.map(r=>{const x=boton(r.nombre,()=>{J.mano=J.mano==r?null:r;bandeja()},'fich');x.setAttribute('aria-pressed',J.mano==r);x.onpointerdown=v=>agarra(v,r,x);return x})),reta())}
function agarra(v,r,x){const o=[v.clientX,v.clientY],sube=v.pointerType=='mouse'?0:34;let f=null,so=null;x.setPointerCapture(v.pointerId);
  const mueve=q=>{if(!f){if(Math.hypot(q.clientX-o[0],q.clientY-o[1])<8)return;f=h('div',{class:'vuela'},r.nombre);document.body.append(f);x.classList.add('va');/* entre dos países pegados cuenta el que se lleva en la mano */J.mano=r}
    f.style.transform='translate('+q.clientX+'px,'+(q.clientY-sube)+'px) translate(-50%,-100%)';const t=toca(q.clientX,q.clientY-sube);if(t!=so){if(so&&so.p.getAttribute('class')=='z so')clase(so);so=t;if(t&&t.p.getAttribute('class')=='z ')clase(t,'so')}};
  const acaba=q=>{x.onpointermove=x.onpointerup=x.onpointercancel=null;if(!f)return;f.remove();x.classList.remove('va');if(so&&so.p.getAttribute('class')=='z so')clase(so);coge=1;setTimeout(()=>coge=null,60);if(q.type=='pointerup'&&so)deja(so);else J.mano=null};
  x.onpointermove=mueve;x.onpointerup=acaba;x.onpointercancel=acaba}
lado.addEventListener('click',v=>{if(coge){v.stopPropagation();v.preventDefault()}},true);
function deja(r){const q=J.mano;if(!q)return J.quedan?.length&&di('Primero elige un nombre de la lista.');
  if(r==q){const f=J.fallados.has(q);J.hechos.push(f?'f':'b');clase(r,f?'casi':'ok');if(f)J.mal.push(q);else J.bien++;rotula(r);J.quedan=J.quedan.filter(x=>x!=q);J.mano=null;return bandeja()}
  J.fallados.add(q);if(r.p.getAttribute('class')=='z ')tiembla(r);bandeja();di('Ahí no: eso es '+conEl(r)+'. ¿Dónde está ',b(q.nombre),'?')}

/* ---- estudiar ---- */
function estudia(){J=null;for(const r of R){rotula(r);r.p.setAttribute('tabindex',0);r.p.setAttribute('aria-label',r.nombre)}di('Toca un sitio del mapa y te dice cuál es.');
  pon(h('p',{class:'nota'},'Acerca el mapa con los botones o con dos dedos y salen los nombres de los más pequeños.'),boton('Quiero jugar',()=>cambia('senalar'),'si'))}
let sel=null;function ficha(r){if(sel&&R.includes(sel)){clase(sel);rotula(sel)}sel=r;clase(r,'foco');rotula(r,1);const c=r.capital&&r.capital!=r.nombre?r.capital:'',v=(r.v||[]).map(n=>R.find(q=>q.n==n)?.nombre).filter(Boolean).sort((a,b)=>a.localeCompare(b,'es'));
  di(b(r.nombre),c?'. Capital: '+c:r.dato?'. '+r.dato:'');pon(v.length?h('p',{class:'nota'},'Limita con '+v.join(', ').replace(/, ([^,]*)$/,(_,u)=>(/^h?i(?!e)/i.test(u)?' e ':' y ')+u)+'.'):null,boton('Quiero jugar',()=>cambia('senalar'),'si'))}

/* ---- ruleta ---- */
let S=null,giro=0;
function quitaRuleta(){campo.querySelector('.rul')?.remove()}
/* con «Todo el mundo» se sortea entre todos los continentes; cada país, una vez */
function bombo(){const ids=C.mundo&&lugar=='todo'?C.lugares.slice(1).map(l=>l[0]):[lugar],vi=new Set,l=[];for(const i of ids)for(const r of datos[i].regiones)if(r.n&&dentro(r)&&!vi.has(r.id)){vi.add(r.id);l.push([i,r])}return l}
function sortea(){const q=val('que')||'nombre';S={quedan:baraja(bombo().filter(([,r])=>q=='nombre'||cap(r))),q,r:null,bien:0,puestos:0,salidos:[]};S.total=S.quedan.length;rueda()}
const dice=r=>S.q=='nombre'?r.nombre:cap(r);
function rueda(){turno++;S.r=null;quitaRuleta();if(!S.quedan.length){di('Ya han salido todos. Has colocado bien ',b(S.bien+' de '+S.total));return ruletaLado()}
  const l=S.quedan.slice(0,20),n=l.length,g=360/n,v=s('svg',{viewBox:'-210 -214 420 424','aria-hidden':'true'}),d=s('g',{class:'disco'}),pt=(a,r)=>[r*Math.sin(a*Math.PI/180),-r*Math.cos(a*Math.PI/180)].map(x=>x.toFixed(2)).join(' ');
  l.forEach(([,r],i)=>{const a=i*g-g/2;d.append(n==1?s('circle',{r:200,fill:COL[0]}):s('path',{d:'M0 0L'+pt(a,200)+'A200 200 0 0 1 '+pt(a+g,200)+'Z',fill:COL[i==n-1&&n%7==1?3:i%7]}));const t=s('text',{transform:'rotate('+(i*g-90)+')',x:176,'font-size':Math.min(17,200/dice(r).length)});t.textContent=dice(r);d.append(t)});
  v.append(d,s('path',{d:'M-15 -213H15L0 -180Z',fill:'#22262b'}));const x=boton('Girar',()=>gira(l,d,x,g),'gi'),w=h('div',{class:'rul'},h('div',{class:'cor'},v,x));campo.append(w);
  di(S.puestos||S.salidos.length?'Gira otra vez.':'Gira la ruleta y coloca en el mapa lo que salga.');ruletaLado()}
function gira(l,d,x,g){if(x.disabled)return;x.disabled=true;const i=Math.floor(Math.random()*l.length),ms=quieto?50:3600,a=360*5-i*g+(Math.random()-.5)*g*.7;turno++;di('Girando…');
  d.style.transition='transform '+ms+'ms cubic-bezier(.12,.72,.12,1)';d.getBoundingClientRect();d.style.transform='rotate('+a+'deg)';
  luego(()=>{const[id,r]=l[i];S.quedan=S.quedan.filter(q=>q[1]!=r);S.fallo=0;const dn=lugar=='todo'?C.lugares.find(q=>q[0]==id)[1]:'';di('Ha salido ',b(dice(r)));S.salidos.unshift(dice(r));ruletaLado(dice(r));
    luego(()=>{quitaRuleta();if(m!=datos[id])monta(datos[id]);S.r=r;for(const q of R)q.p.setAttribute('tabindex',0);di('Coloca en el mapa: ',b(dice(r)),dn?' ('+dn+')':'')},quieto?600:1300)},ms+80)}
function ruletaLado(sale){pon(sale?h('p',{class:'sale'},sale):null,h('p',{class:'cta'},'Quedan '+S.quedan.length+' de '+S.total+(S.puestos?'. Has colocado bien '+S.bien+' de '+S.puestos:'')),
  S.salidos.length?boton(S.quedan.length?'Volver a girar':'Empezar de nuevo',()=>{if(S.quedan.length)rueda();else{limpia();sortea()}},'si'):null,S.salidos.length>1?h('p',{class:'nota'},'Ya han salido: '+S.salidos.slice(sale?1:0,31).join(', ')+'.'):null)}
function situa(r){if(!S?.r)return;const q=S.r;if(r==q){S.puestos++;if(!S.fallo)S.bien++;clase(q,S.fallo?'casi':'ok');rotula(q);S.r=null;turno++;di('¡Bien! ',b(q.nombre),cap(q)?'. Capital: '+cap(q):'');ruletaLado();return luego(rueda,1700)}
  if(!S.fallo++){if(r.p.getAttribute('class')=='z ')tiembla(r);return di('Eso es '+conEl(r)+'. Coloca: ',b(dice(q)))}
  S.puestos++;S.r=null;turno++;clase(q,'mal');rotula(q,1);enfoca(q);di('Está aquí: ',b(q.nombre),cap(q)?'. Capital: '+cap(q):'');ruletaLado()}

/* ---- arranque ---- */
function cambia(x,sinHash){modo=x;const i=$('m-'+x);if(i)i.checked=true;if($('cuantas'))$('cuantas').hidden=x=='estudiar'||x=='ruleta'||!!R&&R.length<11;if(C.partes)$('n-20').parentNode.hidden=!!R&&R.length<21;if($('sorteo'))$('sorteo').hidden=x!='ruleta';if(!sinHash)history.replaceState(null,'',x=='senalar'||C.mundo?location.pathname:'#'+x);empieza();
  if(!sinHash&&!C.dentro&&innerWidth<921){const y=orden.getBoundingClientRect();if(y.top>innerHeight*.4||y.top<0)orden.scrollIntoView({block:'start',behavior:quieto?'auto':'smooth'})}}
document.addEventListener('change',v=>{const n=v.target.name;if(!m)return;if(n=='modo'){reto=null;cambia(v.target.value)}if(n=='n'){reto=null;empieza()}if(n=='que'){limpia();sortea()}if(n=='parte')ponParte(+v.target.value);if(n=='lugar'){reto=null;carga(v.target.value)}});
function ponParte(k){reto=null;parte=k;const i=$('parte-'+k);if(i)i.checked=true;monta(m);cambia(modo,1)}
document.querySelectorAll('[data-parte]').forEach(x=>x.onclick=()=>{if(!m)return;ponParte(+x.dataset.parte);document.querySelector('.jg').scrollIntoView({block:'start',behavior:quieto?'auto':'smooth'})});
function carga(id){lugar=id;const l=id=='todo'?C.lugares.slice(1).map(q=>q[0]):[id];di('Cargando el mapa…');turno++;return Promise.all(l.map(trae)).then(d=>{if(lugar!=id)return;monta(d[0]);cambia(modo,1)}).catch(x=>{console.error(x);di('No se ha podido cargar el mapa. Mira la conexión y recarga la página.')})}
const q=location.hash.match(/^#reto=(\w+)\.(\d+)\.(\d+)\.(\d+)(?:\.(\d))?$/),a=location.hash.slice(1);modo=C.modos[0];
if(q&&C.modos.includes(q[1])&&!/estudiar|ruleta/.test(q[1])){modo=q[1];reto={n:+q[2],s:+q[3],b:+q[4]};const i=$('n-'+(q[2]>99?0:q[2]));if(i)i.checked=true;const L=q[5]&&C.lugares[q[5]];if(L){lugar=L[0];$('lugar-'+lugar).checked=true}else if(C.partes?.[q[5]]){parte=+q[5];$('parte-'+parte).checked=true}}else if(C.modos.includes(a))modo=a;
/* #tarea=modo.preguntas.número: las mismas para toda la clase. #solo=modo.preguntas: ese juego, con preguntas distintas cada vez */
const cl=location.hash.match(/^#(?:tarea|solo)=(\w+)\.(\d+)(?:\.(\d+))?(?:_(\d))?$/);
if(cl&&C.modos.includes(cl[1])){modo=cl[1];aula={n:+cl[2],s:/^#tarea/.test(location.hash)&&!/estudiar|ruleta/.test(modo)&&cl[3]!=null?+cl[3]:null};document.body.classList.add('aula');const L=cl[4]&&C.lugares[cl[4]];if(L){lugar=L[0];const i=$('lugar-'+lugar);if(i)i.checked=true}else if(C.partes?.[cl[4]]){parte=+cl[4];$('parte-'+parte).checked=true}}
carga(lugar);addEventListener('hashchange',()=>{const x=location.hash.slice(1);if(/^(tarea|solo|reto)=/.test(x))return location.reload();if(C.modos.includes(x)&&x!=modo){reto=null;cambia(x,1)}});
})();
