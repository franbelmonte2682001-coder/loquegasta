// Convertidor, dedos y diploma.
(function(){const $=s=>document.querySelector(s);
const a=$('#ppm'),b=$('#pal');if(a){a.oninput=()=>b.value=a.value?Math.round(a.value/5):'';b.oninput=()=>a.value=b.value?b.value*5:''}
const d=$('#dedos');if(d){const K=window.Teclado,s=$('#disd'),o=$('#cual'),pinta=()=>d.innerHTML=K.dibuja(s.value);s.onchange=pinta;pinta();d.onclick=e=>{const t=e.target.closest('[data-k]');if(!t)return;d.querySelectorAll('.va').forEach(x=>x.classList.remove('va'));const n=K.DE[t.dataset.k];d.querySelectorAll('[data-k]').forEach(x=>K.DE[x.dataset.k]==n&&x.classList.add('va'));o.textContent='Con el '+K.DEDOS[n]+' se pulsan las teclas marcadas.'}}
const c=$('#diploma');if(c){let m=[];try{m=(JSON.parse(localStorage.getItem('meca.marcas'))||[]).filter(x=>x.m=='test'&&x.s>=60&&x.a>=90)}catch(e){}
 const mejor=m.sort((x,y)=>y.p-x.p)[0],f=$('#f-dip');if(!mejor){f.hidden=true;$('#sin').hidden=false}else{const n=x=>x.toLocaleString('es');$('#d-ppm').textContent=n(mejor.p);$('#d-det').textContent=`${mejor.a} % de aciertos en un test de ${mejor.s/60} ${mejor.s==60?'minuto':'minutos'}`;$('#d-fecha').textContent=new Date(mejor.f).toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'});$('#nom').oninput=e=>$('#d-nom').textContent=e.target.value||'Tu nombre';$('#impr').onclick=()=>print()}}
})();
