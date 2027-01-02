// Ensayo de mecanografía de oposición: se copia un texto sin ayudas y se cuentan brutas, fallos y netas como en cada convocatoria.
(function(){
const limpia=s=>s.replace(/\r/g,'').replace(/[\u201c\u201d«»]/g,'"').replace(/[\u2018\u2019]/g,"'").replace(/[\u2013\u2014]/g,'-').replace(/\u2026/g,'...').replace(/\u00a0/g,' ').replace(/ *\n[\n ]*/g,'\n').normalize('NFC');
// Distancia con inversiones entre lo tecleado y el principio del texto. Lo que no dio tiempo a copiar no es fallo.
function compara(src,tec){const n=tec.length,m=Math.min(src.length,n+700),W=m+1,via=new Uint8Array((n+1)*W);let a=new Int32Array(W),b=new Int32Array(W),z=new Int32Array(W);/* z: fila anterior, b: la de antes, a: la nueva */
 for(let j=1;j<=m;j++){z[j]=j;via[j]=3}
 for(let i=1;i<=n;i++){a[0]=i;via[i*W]=2;const t=tec[i-1];
  for(let j=1;j<=m;j++){const s=src[j-1];let c=z[j-1]+(t===s?0:1),v=t===s?0:1;if(z[j]+1<c){c=z[j]+1;v=2}if(a[j-1]+1<c){c=a[j-1]+1;v=3}if(i>1&&j>1&&t===src[j-2]&&tec[i-2]===s&&t!==s&&b[j-2]+1<c){c=b[j-2]+1;v=4}a[j]=c;via[i*W+j]=v}
  [b,z,a]=[z,a,b];
 }
 let j=0;for(let k=1;k<=m;k++)if(z[k]<z[j]||z[k]==z[j]&&via[n*W+k]!=3)j=k;const fallos=z[j],trozos=[];let i=n;
 while(i||j){const v=via[i*W+j];if(v==0){trozos.push([0,tec[i-1]]);i--;j--}else if(v==1){trozos.push([1,tec[i-1],src[j-1]]);i--;j--}else if(v==2){trozos.push([2,tec[i-1]]);i--}else if(v==3){trozos.push([3,src[j-1]]);j--}else{trozos.push([1,tec.slice(i-2,i),src.slice(j-2,j)]);i-=2;j-=2}}
 return{fallos,trozos:trozos.reverse()}}
const cuantas=(s,r)=>(s.match(r)||[]).length;
// min: minutos reales. Las normas son de diez minutos; en ensayos más cortos se reparten en proporción.
function normas(tec,fallos,min){const n=tec.length,may=cuantas(tec,/[A-ZÁÉÍÓÚÜÑ]/g),til=cuantas(tec,/[áéíóúÁÉÍÓÚ]/g),doble=cuantas(tec,/[A-ZÁÉÍÓÚÜÑáéíóú;:]/g),sig=cuantas(tec,/[;:!"$%&\/()=?¿*_>]/g),par=cuantas(tec,/\n/g),d=x=>Math.max(0,Math.floor(x/min+1e-9));
 const r={};let b=n+doble;r.cortes={bruta:d(b),neta:d(b-5*fallos),pide:250,max:fallos<=b*.03};
 b=n;r.ccyl={bruta:d(b),neta:d(b-5*fallos),pide:250,max:fallos<=b*.03};
 b=n+may+sig+til+par;r.navarra={bruta:d(b),neta:d(b-5*fallos),pide:200,max:fallos<10*min};
 r.astillero={bruta:d(n),neta:d(n-10*Math.max(0,fallos-min)),pide:270,max:true};
 r.almeria={bruta:d(n),neta:d(n),pide:250,max:true};
 for(const k in r)r[k].pasa=r[k].max&&r[k].neta>=r[k].pide;return r}
if(typeof module!='undefined'){module.exports={compara,normas,limpia};return}
const J=document.querySelector('#examen');if(!J)return;const $=s=>J.querySelector(s),D=window.PAGINA,pon=(s,t)=>{$(s).textContent=t};
const hoja=$('.papel'),area=$('textarea'),res=$('.resultado'),fin=$('.fin');let cual=0,seg=600,k=0,t0=0,reloj;
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const arriba=()=>{const y=$('.atril').getBoundingClientRect();if(y.bottom>innerHeight-60)scrollBy(0,y.top-10)};
function texto(){hoja.innerHTML='';D.textos[k].split('\n').forEach(p=>{const e=document.createElement('p');e.textContent=p;hoja.append(e)});hoja.scrollTop=0}
function nuevo(foco){clearInterval(reloj);t0=0;area.value='';area.readOnly=false;res.hidden=true;fin.disabled=true;pon('.v-t',mmss(seg));pon('.aviso','');texto();
 J.querySelectorAll('.series li').forEach((l,i)=>l.className=i==cual?'es':'');J.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.seg==seg));pon('.norma',D.bases[cual].b+': '+D.bases[cual].p+' por minuto en 10 minutos. '+D.bases[cual].f);if(foco){area.focus({preventScroll:true});arriba()}}
function acaba(){clearInterval(reloj);if(!t0)return;const min=Math.min(seg,(Date.now()-t0)/1000)/60;t0=0;area.readOnly=true;area.blur();fin.disabled=true;
 const tec=limpia(area.value).trim(),c=compara(D.textos[k],tec),N=normas(tec,c.fallos,min),b=D.bases[cual],x=N[b.id];res.hidden=false;pon('.v-t','0:00');
 if(tec.length<40||min<.2){res.innerHTML='<p class="frase">Has escrito muy poco para dar una cifra. Prueba otra vez.</p>';return}
 const por=(c.fallos/tec.length*100).toFixed(1).replace('.',','),fila=D.bases.map(y=>{const v=N[y.id];return`<tr${y.id==b.id?' class="es"':''}><th scope="row">${y.b}</th><td>${v.neta}</td><td>${v.pide}</td><td>${v.pasa?'Llegas':v.neta>=v.pide?'Demasiados fallos':'Te faltan '+(v.pide-v.neta)}</td></tr>`}).join('');
 res.innerHTML=`<p class="marca-g"><b>${x.neta}</b> ${b.id=='almeria'?'pulsaciones':'netas'} por minuto</p><p class="frase">${x.pasa?'Con esto pasarías el mínimo de '+b.b+'.':x.neta>=x.pide?'Velocidad de sobra, pero demasiados fallos: '+b.b+' te dejaría fuera.':'Para '+b.b+' te faltan '+(x.pide-x.neta)+'.'}</p><p>${x.bruta} brutas por minuto y ${c.fallos} ${c.fallos==1?'fallo':'fallos'} (${por} %).</p><table class="notas"><caption>El mismo ensayo, con las normas de cada una</caption><thead><tr><th scope="col">Oposición</th><th scope="col">Tienes</th><th scope="col">Piden</th><th scope="col"></th></tr></thead><tbody>${fila}</tbody></table>${min<9.9?'<p class="chica">Todas son pruebas de 10 minutos: en un ensayo más corto suele salir una cifra más alta.</p>':''}<details><summary>Ver mis fallos en el texto</summary><p class="copia"></p></details><p class="botones"><button type="button" class="b si otro">Otro texto</button></p>`;
 const q=res.querySelector('.copia');let ult=null,cl=-1;for(const[v,a,s]of c.trozos){const ch=a.replace('\n','¶\n');if(v!=cl||v==1){ult=document.createElement(v==0?'span':v==3?'ins':'del');if(v==1)ult.title='Era: '+s;q.append(ult);cl=v}ult.textContent+=ch}
 res.querySelector('.otro').addEventListener('click',()=>{k=(k+1)%D.textos.length;nuevo(true);J.scrollIntoView()});res.scrollIntoView({block:'nearest'})}
area.addEventListener('input',()=>{if(!t0&&area.value&&!area.readOnly){t0=Date.now();fin.disabled=false;res.hidden=true;arriba();reloj=setInterval(()=>{const q=Math.max(0,Math.ceil(seg-(Date.now()-t0)/1000));pon('.v-t',mmss(q));if(!q)acaba()},250)}
 hoja.scrollTop=area.value.length/D.textos[k].length*hoja.scrollHeight-hoja.clientHeight*.35;if(area.value.length>=D.textos[k].length)acaba()});
['paste','drop'].forEach(x=>area.addEventListener(x,e=>{e.preventDefault();pon('.aviso','Aquí no se puede pegar: hay que teclearlo.')}));
fin.addEventListener('click',acaba);$('.reinicia').addEventListener('click',()=>nuevo(true));
$('.series').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cual=+b.dataset.i;nuevo(true)}});$('.tiempos').addEventListener('click',e=>{const b=e.target.closest('button');if(b){seg=+b.dataset.seg;nuevo(true)}});
nuevo()})();
