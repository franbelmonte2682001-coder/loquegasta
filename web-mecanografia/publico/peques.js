// Mecanografía para niños: una palabra cada vez, sin reloj. Cada palabra descubre una fila del dibujo.
(function(){
const J=document.querySelector('#peque'),K=window.Teclado,N=window.PAGINA.niveles;if(!J)return;const $=s=>J.querySelector(s);
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('meca.'+k))??d}catch(e){return d}},pon=(k,v)=>{try{localStorage.setItem('meca.'+k,JSON.stringify(v))}catch(e){}};
const ent=$('input'),pal=$('.palota'),dib=$('.dibujo'),dedo=$('.dedo'),msg=$('.cartel'),tapa=$('.tapa'),bot=$('.jugar'),dis=lee('teclado','es');let nivel=0,i=0,n=0;
$('.zona-teclado').innerHTML=K.dibuja(dis);
const hechos=()=>lee('peques',[]),marca=()=>J.querySelectorAll('.series li').forEach((l,k)=>{l.className=k==nivel?'es':hechos().includes(k)?'ya':''});
function pinta(){const w=N[nivel].w[i];pal.innerHTML=[...w].map((c,k)=>`<span class="${k<n?'si':k==n?'aqui':''}">${c}</span>`).join('');J.querySelectorAll('.va').forEach(t=>t.classList.remove('va'));
 const p=K.pasos(w[n],dis)[0];J.querySelector(`[data-k="${p.k}"]`).classList.add('va');dedo.textContent='Dedo: '+K.DEDOS[K.DE[p.k]]}
function empieza(foco){i=0;n=0;ent.value='';tapa.hidden=true;dib.innerHTML=N[nivel].d.map(f=>`<div>${[...f].map(c=>`<i class="p-${c=='.'?'0':c}"></i>`).join('')}</div>`).join('');marca();pinta();if(foco)ent.focus({preventScroll:true})}
ent.addEventListener('input',ev=>{let v=ent.value.toLowerCase();if(ev.isComposing&&'´`¨^~'.includes(v.slice(-1)))return;const w=N[nivel].w[i];
 if(v!==w.slice(0,v.length)){ent.value=w.slice(0,n);const s=pal.children[n];s.classList.remove('tiembla');void s.offsetWidth;s.classList.add('tiembla');return}
 n=v.length;if(n<w.length)return pinta();
 dib.children[9-i].classList.add('ve');ent.value='';n=0;i++;if(i<10)return pinta();
 const h=hechos();if(!h.includes(nivel)){h.push(nivel);pon('peques',h)}J.querySelectorAll('.va').forEach(t=>t.classList.remove('va'));pal.textContent='';dedo.textContent='';
 msg.textContent=`¡Es ${N[nivel].es}!`;bot.textContent=nivel<4?'Siguiente dibujo':'Otra vez desde el principio';setTimeout(()=>{tapa.hidden=false;nivel=(nivel+1)%5},1100)});
bot.addEventListener('click',()=>empieza(true));$('.mesa').addEventListener('click',e=>{if(!e.target.closest('button'))ent.focus({preventScroll:true})});
$('.series').addEventListener('click',e=>{const b=e.target.closest('button');if(b){nivel=+b.dataset.i;empieza(true)}});
document.querySelector('#hoja-b').addEventListener('click',()=>print());
empieza();tapa.hidden=false})();
