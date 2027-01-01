// La pantalla donde se practica: test, lecciones, textos y repaso.
(function(){
const C=window.PAGINA,K=window.Teclado,M=window.Motor,W=window.Palabras,$=(s,r)=>(r||document).querySelector(s);
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('meca.'+k))??d}catch(e){return d}},pon=(k,v)=>{try{localStorage.setItem('meca.'+k,JSON.stringify(v))}catch(e){}};
document.querySelectorAll('[data-leccion]').forEach(a=>{if(lee('hechas',[]).includes(+a.dataset.leccion))a.classList.add('hecha')});
const caja=$('#practica');if(!caja)return;
const pant=$('.pantalla',caja),txt=$('.texto',caja),ent=$('textarea',caja),aviso=$('.aviso',caja),res=$('.resultado',caja),zona=$('.zona-teclado',caja);
const tactil=matchMedia('(hover:none) and (pointer:coarse)').matches;
let dis=lee('teclado','es'),P,spans=[],reloj=0,fin=false,serie=0,seg=C.seg||0,ops={facil:!!C.facil};
const LETRA_MALA='´`¨^~';

function mete(t){const f=document.createDocumentFragment();for(const pal of t.split(/(?<= )/)){const w=document.createElement('span');w.className='pal';for(const c of pal){const s=document.createElement('span');s.textContent=c;if(c==' ')s.className='esp';w.append(s);spans.push(s)}f.append(w)}txt.append(f)}
const arregla=t=>(ops.facil?M.facil(t):t).replace(/\s*\n+\s*/g,' ').trim();
let bolsa=[];function frase(){if(!bolsa.length)bolsa=M.baraja(W.FRASES);return arregla(bolsa.pop())+' '}
function texto(){
  if(C.modo=='leccion')return C.series[serie];
  if(C.modo=='propio')return C.texto||'';
  if(C.modo=='texto')return arregla(C.texto);
  if(C.modo=='repaso'){const l=repite();return l.length?M.repaso(l,W.PALABRAS,24):''}
  let t='';while(t.length<500)t+=frase();return t}
function repite(){const e=$('#letras');return e?[...new Set(e.value.toLowerCase().replace(/[^a-zñáéíóúü]/g,''))]:[]}
function empieza(foco){clearInterval(reloj);reloj=0;fin=false;txt.textContent='';spans=[];P=new M.Practica(texto());mete(P.texto);ent.value='';ent.disabled=false;res.hidden=true;caja.classList.remove('acabado');txt.scrollTop=0;
  if(C.modo=='leccion')$('.series',caja).querySelectorAll('li').forEach((l,i)=>{l.className=i<serie?'ya':i==serie?'es':''});
  pinta(0);cuenta();aviso.textContent=P.texto?'Listo. Empieza a escribir.':'Elige al menos una letra.';if(foco)ent.focus({preventScroll:true})}
function pinta(desde){const v=P.val;for(let i=desde;i<Math.min(spans.length,Math.max(v.length,pinta.u||0)+2);i++){const s=spans[i],b=s.textContent==' '?'esp':'';s.className=b+(i<v.length?(v[i]==P.texto[i]?' si':' no'):i==v.length?' aqui':'')}pinta.u=v.length;
  const s=spans[v.length];if(s){const y=s.offsetTop-s.offsetHeight*1.1;if(Math.abs(txt.scrollTop-y)>s.offsetHeight*.6)txt.scrollTop=Math.max(0,y)}
  guia(P.texto[v.length])}
function guia(c){zona.querySelectorAll('.va').forEach(t=>t.classList.remove('va'));const d=$('.dedo',caja);if(!c||fin){d.textContent='';return}
  const p=K.pasos(c,dis);if(!p){d.textContent='';return}
  const pend=p.length>1&&ent.dataset.muerta?p.slice(1):p.slice(0,1);
  for(const x of pend){for(const k of[x.k,x.s])if(k)zona.querySelector(`[data-k="${k}"]`)?.classList.add('va')}
  const u=pend[0];d.textContent=(c==' '?'Espacio':c)+': '+(p.length>1&&pend.length&&u==p[0]?'primero la tilde, ':'')+K.DEDOS[K.DE[u.k]]+(u.s?' y Mayús':'')}
function cuenta(){const t=P.t0?(performance.now()-P.t0):0,d=P.t0?P.datos(seg?t:0):{ppm:0,acierto:100};
  $('.v-t',caja).textContent=seg?reljo(Math.max(0,seg-Math.floor(t/1000))):P.texto.length?Math.round(P.val.length/P.texto.length*100)+' %':'0 %';
  $('.v-p',caja).textContent=t<2000&&!fin?'–':d.ppm;$('.v-a',caja).textContent=P.t0?d.acierto+' %':'–'}
const reljo=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
ent.addEventListener('input',ev=>{if(fin)return;let v=ent.value.replace(/\n/g,' ');
  ent.dataset.muerta='';if(ev.isComposing&&LETRA_MALA.includes(v.slice(-1))&&v.length){v=v.slice(0,-1);ent.dataset.muerta=1}
  const antes=P.val;let i=0;while(i<v.length&&i<antes.length&&v[i]==antes[i])i++;
  P.escribe(v,performance.now());if(P.t0&&!reloj){aviso.textContent='';reloj=setInterval(paso,200)}
  if(C.modo=='test'&&P.texto.length-P.val.length<250){const t=frase();P.mas(t);mete(t)}
  pinta(Math.max(0,i-1));if(!seg&&P.hecho&&!ev.isComposing)acaba();else cuenta()});
let componiendo=false;ent.addEventListener('compositionstart',()=>{componiendo=true});
ent.addEventListener('compositionend',()=>{componiendo=false;ent.dataset.muerta='';if(!fin)setTimeout(()=>{if(componiendo||fin)return;P.escribe(ent.value.replace(/\n/g,' '),performance.now());pinta(Math.max(0,P.val.length-2));if(!seg&&P.hecho&&!fin)acaba()})});
ent.addEventListener('keydown',e=>{if(e.key=='Dead'){ent.dataset.muerta=1;guia(P.texto[P.val.length])}if(e.key=='Enter')e.preventDefault()});
ent.addEventListener('paste',e=>e.preventDefault());ent.addEventListener('drop',e=>e.preventDefault());
ent.addEventListener('focus',()=>caja.classList.add('dentro'));ent.addEventListener('blur',()=>caja.classList.remove('dentro'));
// al abrirse el teclado del móvil, sube el texto para que no quede tapado
window.visualViewport?.addEventListener('resize',()=>{if(!caja.classList.contains('dentro')||visualViewport.height>600)return;const t=txt.getBoundingClientRect().top-visualViewport.offsetTop;if(t<0||t>visualViewport.height*.4)scrollBy(0,t-16)});
pant.addEventListener('click',()=>{if(!fin)ent.focus({preventScroll:true})});
function paso(){if(seg&&performance.now()-P.t0>=seg*1000)acaba();else cuenta()}
function acaba(){if(fin)return;fin=true;clearInterval(reloj);const d=P.datos(seg?seg*1000:0);ent.disabled=true;caja.classList.add('acabado');cuenta();$('.v-p',caja).textContent=d.ppm;guia();
  const L=lee('letras',{});for(const c in d.letras){const a=L[c]||[0,0];L[c]=[a[0]+d.letras[c][0],a[1]+d.letras[c][1]]}pon('letras',L);
  const marcas=lee('marcas',[]),antes=marcas.filter(m=>m.m==C.modo&&m.s==seg&&m.a>=90),mejor=Math.max(0,...antes.map(m=>m.p));
  if(d.bien>19){marcas.push({f:Date.now(),m:C.modo,s:seg,p:d.ppm,a:d.acierto,d:d.seg});pon('marcas',marcas.slice(-200))}
  const mal=M.peores(d.letras,5);let frase='';
  if(d.acierto<90)frase='Baja el ritmo. Con menos fallos irás más rápido.';else if(mejor&&d.ppm>mejor)frase=`Tu mejor marca. Antes tenías ${mejor}.`;else if(mejor)frase=`Tu mejor marca sigue siendo ${mejor}.`;else frase='Ya tienes tu primera marca.';
  let sig='';
  if(C.modo=='leccion'){const pasa=d.acierto>=92;frase=pasa?(serie<2?'Bien. Vamos con lo siguiente.':'Lección terminada.'):'Repítela hasta llegar al 92 % de aciertos.';
    if(pasa&&serie==2){const h=lee('hechas',[]);if(!h.includes(C.n)){h.push(C.n);pon('hechas',h)}}
    sig=pasa?(serie<2?'<button class="b si" data-a="serie">Seguir</button>':C.sig?`<a class="b si" href="${C.sig[0]}">Lección ${C.n+1}: ${C.sig[1]}</a>`:`<a class="b si" href="${C.test}">Hacer un test de 1 minuto</a>`):''}
  else if(mal.length&&C.modo!='repaso')sig=`<a class="b" href="${C.repaso}#${encodeURIComponent(mal.join(''))}">Practicar ${mal.join(' ').toUpperCase()}</a>`;
  if(C.modo=='test'&&seg>=60&&d.acierto>=90)sig+=`<a class="b" href="${C.certificado}">Diploma</a>`;
  res.innerHTML=`<p class="marca-g"><b>${d.ppm}</b> pulsaciones por minuto</p><p>${d.pal} palabras por minuto · ${d.acierto} % de aciertos · ${d.fallos} ${d.fallos==1?'fallo':'fallos'}</p><p class="frase">${frase}</p><div class="botones">${C.modo=='leccion'&&/data-a="serie"|class="b si"/.test(sig)?sig+'<button class="b" data-a="otra">Repetir</button>':`<button class="b si" data-a="otra">Otra vez</button>${sig}`}</div>`;res.hidden=false;
  setTimeout(()=>res.querySelector('.si')?.focus({preventScroll:true}),400);dibujaMarcas()}
res.addEventListener('click',e=>{const a=e.target.dataset.a;if(a=='otra')empieza(true);if(a=='serie'){serie++;empieza(true)}});
$('.reinicia',caja).addEventListener('click',()=>empieza(true));
caja.querySelectorAll('[data-seg]').forEach(b=>b.addEventListener('click',()=>{seg=+b.dataset.seg;caja.querySelectorAll('[data-seg]').forEach(x=>x.setAttribute('aria-pressed',x==b));empieza(true)}));
const cf=$('#facil');if(cf){cf.checked=ops.facil;cf.addEventListener('change',()=>{ops.facil=cf.checked;bolsa=[];empieza(true)})}
const dt=$('#dis');function tecl(){zona.innerHTML=K.dibuja(dis)}if(dt){dt.value=dis;dt.addEventListener('change',()=>{dis=dt.value;pon('teclado',dis);tecl();empieza(true)})}
if($('.series',caja))$('.series',caja).addEventListener('click',e=>{const l=e.target.closest('button');if(l){serie=+l.dataset.i;empieza(true)}});
const le=$('#letras');if(le){const h=decodeURIComponent(location.hash.slice(1)),g=M.peores(lee('letras',{}),5).join('');le.value=(h||g||'ñqpbv').slice(0,12);$('#deDonde').textContent=h?'Las que has fallado ahora.':g?'Las que más fallas hasta hoy.':'Aún no tenemos datos tuyos. Prueba con estas o cámbialas.';le.addEventListener('input',()=>empieza())}
function dibujaMarcas(){const c=$('#marcas');if(!c)return;const m=lee('marcas',[]).filter(x=>x.m!='leccion'&&x.m!='repaso').slice(-20);if(m.length<2){c.hidden=true;return}
  const max=Math.max(...m.map(x=>x.p),50),n=m.length;c.hidden=false;c.querySelector('.barras').innerHTML=m.map(x=>`<li style="height:${Math.max(6,Math.round(x.p/max*100))}%"><span>${x.p}</span></li>`).join('');c.querySelector('.sr').textContent='Tus últimas marcas: '+m.map(x=>x.p).join(', ')}
// el texto del usuario: se queda en la página, no se envía ni se guarda
const pr=$('#propio');if(pr){const zona=$('#tuyo'),av=$('#propio-aviso');pr.addEventListener('submit',e=>{e.preventDefault();const v=$('#mio').value,t=M.limpia(v);if(!t){av.textContent='Pega o escribe algo primero.';$('#mio').focus();return}
  av.textContent='';C.texto=t;$('#corte').textContent=v.length>M.TOPE&&t.length>M.TOPE*.9?'Es muy largo: hemos cogido el principio.':'';zona.hidden=false;empieza();zona.scrollIntoView();ent.focus({preventScroll:true})});
  $('#cambia').addEventListener('click',()=>{zona.hidden=true;$('#mio').focus();pr.scrollIntoView({block:'center'})})}
tecl();empieza(!pr&&!tactil&&!location.hash&&!window.PAGINA.marco);dibujaMarcas();
})();
