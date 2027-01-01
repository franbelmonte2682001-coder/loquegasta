// Mecanografía con canciones: cada sílaba que escribes toca la nota que le corresponde. El sonido se crea aquí, no se descarga nada.
(function(){
const J=document.querySelector('#canta'),K=window.Teclado,N=window.PAGINA.canciones;if(!J)return;const $=s=>J.querySelector(s);
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('meca.'+k))??d}catch(e){return d}},pon=(k,v)=>{try{localStorage.setItem('meca.'+k,JSON.stringify(v))}catch(e){}};
const ent=$('input'),verso=$('.verso'),luego=$('.luego'),rollo=$('.rollo'),dedo=$('.dedo'),msg=$('.cartel'),tapa=$('.tapa'),bot=$('.jugar'),oir=$('.oir'),son=$('#son'),dis=lee('teclado','es');
let c=0,i=0,n=0,t0=0,bien=0,mal=0,toques=[],ctx,reloj=[];$('.zona-teclado').innerHTML=K.dibuja(dis);son.checked=lee('sonido',true);
son.addEventListener('change',()=>pon('sonido',son.checked));
function abre(){try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();if(ctx.state=='suspended')ctx.resume()}catch(e){}}
function suena(m,d=.45){if(!son.checked||!ctx)return;const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d+.02)}
const calla=()=>{reloj.forEach(clearTimeout);reloj=[];oir.textContent='Escuchar cómo te ha quedado'};
const hechas=()=>lee('canta',[]),marca=()=>J.querySelectorAll('.series li').forEach((l,k)=>l.className=k==c?'es':hechas().includes(k)?'ya':'');
function notas(){const v=N[c].v[i],a=Math.min(...N[c].v.flatMap(x=>x.m));rollo.innerHTML=v.m.map(m=>`<i style="bottom:${(m-a)*5}px"></i>`).join('')}
function pinta(){const v=N[c].v[i];verso.innerHTML=[...v.t].map((x,k)=>`<span class="${k<n?'si':k==n?'aqui':''}">${x==' '?'&nbsp;':x}</span>`).join('').replace(/(&nbsp;<\/span>)/g,'$1<wbr>');luego.textContent=N[c].v[i+1]?.t||'';
 [...rollo.children].forEach((b,k)=>b.className=v.s[k]<n?'si':'');J.querySelectorAll('.va').forEach(t=>t.classList.remove('va'));
 const q=K.pasos(v.t[n],dis);if(!q)return;q.forEach(p=>[p.k,p.s].forEach(k=>k&&J.querySelector(`[data-k="${k}"]`)?.classList.add('va')));dedo.textContent='Dedo: '+K.DEDOS[K.DE[q[0].k]]}
function empieza(foco){calla();i=n=bien=mal=t0=0;toques=[];ent.value='';ent.lang=verso.lang=luego.lang=N[c].en?'en':'es';tapa.hidden=true;J.classList.remove('fin');marca();notas();pinta();if(foco){abre();ent.focus({preventScroll:true})}}
function acaba(){const s=(performance.now()-t0)/1000,ppm=Math.round(bien/s*60),ac=Math.round(100*bien/(bien+mal)),h=hechas();if(!h.includes(c)){h.push(c);pon('canta',h)}
 J.querySelectorAll('.va').forEach(t=>t.classList.remove('va'));dedo.textContent='';ent.blur();J.classList.add('fin');marca();
 msg.innerHTML=`${ppm} pulsaciones por minuto, ${ac} % de aciertos.`;oir.hidden=false;bot.textContent='Siguiente canción';setTimeout(()=>{tapa.hidden=false;bot.dataset.sig=1},500)}
ent.addEventListener('input',ev=>{const v=ent.value,t=N[c].v[i].t;if(ev.isComposing&&'´`¨^~'.includes(v.slice(-1)))return;
 if(v!==t.slice(0,v.length)){ent.value=t.slice(0,n);mal++;const s=verso.children[0]&&verso.querySelectorAll('span')[n];if(s){s.classList.remove('tiembla');void s.offsetWidth;s.classList.add('tiembla')}return}
 if(v.length<=n){ent.value=t.slice(0,n);return}
 if(!t0)t0=performance.now();for(let k=n;k<v.length;k++){bien++;const j=N[c].v[i].s.indexOf(k);if(j>=0){const m=N[c].v[i].m[j];suena(m);toques.push([performance.now(),m])}}
 n=v.length;if(n<t.length)return pinta();
 i++;n=0;ent.value='';if(i<N[c].v.length){notas();return pinta()}i--;n=t.length;pinta();acaba()});
bot.addEventListener('click',()=>{if(bot.dataset.sig){c=(c+1)%N.length;delete bot.dataset.sig}empieza(true)});
oir.addEventListener('click',()=>{abre();if(reloj.length)return calla();let t=0;toques.forEach(([x,m],k)=>{if(k)t+=Math.min(900,x-toques[k-1][0]);reloj.push(setTimeout(()=>suena(m),t))});reloj.push(setTimeout(calla,t+500));oir.textContent='Parar'});
$('.escena').addEventListener('click',e=>{if(!e.target.closest('button'))ent.focus({preventScroll:true})});
$('.series').addEventListener('click',e=>{const b=e.target.closest('button');if(b){c=+b.dataset.i;delete bot.dataset.sig;empieza(true)}});
empieza();tapa.hidden=false})();
