// Tres juegos: lluvia de palabras, carrera contra tu récord y caza la tecla.
(function(){
const J=document.querySelector('#juego');if(!J)return;
const M=window.Motor,W=window.Palabras,K=window.Teclado,tipo=J.dataset.juego,cam=J.querySelector('.campo'),ent=J.querySelector('input'),msg=J.querySelector('.cartel'),bot=J.querySelector('.jugar'),pun=J.querySelector('.puntos');
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('meca.'+k))??d}catch(e){return d}},pon=(k,v)=>{try{localStorage.setItem('meca.'+k,JSON.stringify(v))}catch(e){}};
let on=false,raf=0,fin;const marca=(k,v)=>{const a=lee('j.'+k,0);if(v>a)pon('j.'+k,v);return Math.max(a,v)};
function cartel(h,b){msg.innerHTML=h;msg.parentNode.hidden=false;bot.textContent=b||'Jugar otra vez';on=false;cancelAnimationFrame(raf);ent.blur()}
function arranca(){msg.parentNode.hidden=true;ent.value='';on=true;ent.focus({preventScroll:true});juegos[tipo]()}
bot.addEventListener('click',arranca);cam.addEventListener('click',()=>on&&ent.focus({preventScroll:true}));
const limpia=s=>s.trim().toLowerCase();
const juegos={
 lluvia(){cam.querySelectorAll('.gota').forEach(g=>g.remove());let v=[],puntos=0,vidas=3,t0=performance.now(),ult=t0,sale=0;const H=()=>cam.clientHeight;
  const cuenta=()=>pun.innerHTML=`<b>${puntos}</b> palabras · ${'■'.repeat(vidas)}${'□'.repeat(3-vidas)}<span class="sr">${vidas} vidas</span>`;cuenta();
  ent.oninput=()=>{const t=limpia(ent.value),i=v.findIndex(g=>g.w==t);if(i>=0){v[i].el.remove();v.splice(i,1);puntos++;ent.value='';cuenta()}
    v.forEach(g=>g.el.innerHTML=t&&g.w.startsWith(t)?`<u>${t}</u>${g.w.slice(t.length)}`:g.w)};
  const paso=t=>{if(!on)return;const dt=Math.min(60,t-ult);ult=t;const nivel=1+puntos/12;sale-=dt;
    if(sale<=0){const largo=Math.min(5+puntos/6,11),c=W.PALABRAS.filter(w=>w.length<=largo&&w.length>2&&!v.some(g=>g.w[0]==w[0]));const w=c[Math.floor(Math.random()*c.length)];
      const el=document.createElement('span');el.className='gota';el.textContent=w;cam.append(el);el.style.left=Math.random()*Math.max(0,cam.clientWidth-el.offsetWidth-16)+8+'px';v.push({w,el,y:-30});sale=Math.max(900,2600/Math.sqrt(nivel))}
    for(const g of v.slice()){g.y+=dt*H()/11000*Math.sqrt(nivel);g.el.style.transform=`translateY(${g.y}px)`;if(g.y>H()-34){g.el.remove();v.splice(v.indexOf(g),1);vidas--;cuenta();if(!vidas){const r=marca('lluvia',puntos);cartel(`<b>${puntos}</b> palabras<br>Tu récord: ${r}`);v.forEach(x=>x.el.remove());return}}}
    raf=requestAnimationFrame(paso)};raf=requestAnimationFrame(paso)},
 carrera(){const rec=lee('j.carrera',0),rival=rec||120;let texto='';const fr=M.baraja(W.FRASES);while(texto.length<170)texto+=(texto?' ':'')+fr.pop();const P=new M.Practica(texto);
  cam.innerHTML=`<div class="pista"><span>Tú</span><i id="yo"></i></div><div class="pista"><span>${rec?'Tu récord: '+rec:'Rival: 120'}</span><i id="el"></i></div><p class="frase-j"></p>`;const f=cam.querySelector('.frase-j'),yo=cam.querySelector('#yo'),el=cam.querySelector('#el');
  const pinta=()=>{const v=P.val;let b=0;while(b<v.length&&v[b]==texto[b])b++;f.innerHTML=`<s></s><em></em><mark></mark><span></span>`;const n=v.length;f.children[0].textContent=texto.slice(0,b);f.children[1].textContent=texto.slice(b,n);f.children[2].textContent=texto[n]||'';f.children[3].textContent=texto.slice(n+1);
    yo.style.left=b/texto.length*100+'%';return b};pinta();pun.textContent='Corre en cuanto escribas la primera letra.';let sal=0;
  ent.oninput=ev=>{let v=ent.value;if(ev.isComposing&&'´`¨^~'.includes(v.slice(-1)))v=v.slice(0,-1);P.escribe(v,performance.now());const b=pinta();if(!sal){sal=performance.now();raf=requestAnimationFrame(paso)}
    if(b>=texto.length&&on){const d=P.datos();const gana=d.ppm>rival;marca('carrera',d.ppm);cartel(`${gana?'Has ganado':'Esta vez no'}<br><b>${d.ppm}</b> pulsaciones por minuto`)}};
  const paso=t=>{if(!on)return;const s=(performance.now()-sal)/60000;el.style.left=Math.min(100,s*rival/texto.length*100)+'%';pun.textContent=Math.round(P.bien/Math.max(s,.02))+' pulsaciones por minuto';raf=requestAnimationFrame(paso)}},
 caza(){const t0=performance.now(),D=60000,pos='asdfjklñghqwertyuiopzxcvbnm';let puntos=0,mal=0,c='',sale=0;const dis=lee('teclado','es');cam.innerHTML='<p class="letrota"></p>'+K.dibuja(dis);const g=cam.querySelector('.letrota');
  const nueva=()=>{const n=Math.min(pos.length,8+puntos);let x;do x=pos[Math.floor(Math.random()*n)];while(x==c);c=x;g.textContent=c.toUpperCase();sale=performance.now();cam.querySelectorAll('.va').forEach(e=>e.classList.remove('va'))};nueva();
  ent.oninput=()=>{const v=ent.value.slice(-1).toLowerCase();ent.value='';if(!v||!on)return;if(v==c){puntos++;nueva()}else{mal++;g.classList.remove('tiembla');void g.offsetWidth;g.classList.add('tiembla')}};
  const paso=()=>{if(!on)return;const r=D-(performance.now()-t0);pun.innerHTML=`<b>${puntos}</b> letras · ${Math.max(0,Math.ceil(r/1000))} s`;if(performance.now()-sale>1500)cam.querySelector(`[data-k="${K.pasos(c,dis)[0].k}"]`)?.classList.add('va');
    if(r<=0){const rec=marca('caza',puntos);cartel(`<b>${puntos}</b> letras, ${mal} ${mal==1?'fallo':'fallos'}<br>Tu récord: ${rec}`);return}raf=requestAnimationFrame(paso)};raf=requestAnimationFrame(paso)}};
})();
