// Página para profes: enlace, QR, código e imagen con enlace de cada juego. Configuración en window.PROFES
(function(){
'use strict';
const C=window.PROFES,$=i=>document.getElementById(i),f=$('elige'),val=n=>f.querySelector('input[name='+n+']:checked')?.value;
let tarea=1+Math.floor(Math.random()*9999),enlace='';
const JUEGA=v=>v&&!/estudiar|ruleta/.test(v);
function escribe(){const x=C.lista[f.mapa.value];
  for(const i of f.querySelectorAll('input[name=juego]')){const no=i.value&&!x.m.includes(i.value);i.disabled=no;i.parentNode.hidden=no;if(no&&i.checked)$('juego-todos').checked=true}
  const v=val('juego'),n=val('n');$('capa').hidden=!x.k||!v;if(x.k)[...$('capa').querySelectorAll('label')].forEach((l,i)=>{l.hidden=!x.k[i];if(x.k[i])l.querySelector('span').textContent=x.k[i]});
  $('cuantas').hidden=$('iguales').hidden=!JUEGA(v);const igual=JUEGA(v)&&$('igual').checked;$('otras').hidden=!igual;$('num').textContent=tarea;
  const k=x.k&&v?'_'+val('capa'):'',a=v?igual?'#tarea='+v+'.'+n+'.'+tarea+k:'#solo='+v+'.'+(JUEGA(v)?n:0)+k:'';
  enlace=C.url+'juegos/'+x.u+'/'+a;$('enlace').value=enlace;$('probar').href='../juegos/'+x.u+'/'+a;
  $('codigo').value='<iframe src="'+C.url+'insertar/'+x.u+'/'+a+'" title="'+x.t+'" width="100%" height="720" style="border:0;max-width:980px" loading="lazy" allow="clipboard-write"></iframe>';
  $('imagen').value='<a href="'+enlace+'"><img src="'+C.url+x.i+'" alt="'+x.t+'" width="480"></a>';$('vista').src='../'+x.i;$('vista').alt=x.t;
  const q=qrcode(0,'M');q.addData(enlace);q.make();const l=q.getModuleCount();let d='';for(let i=0;i<l;i++)for(let j=0;j<l;j++)if(q.isDark(i,j))d+='M'+j+' '+i+'h1v1h-1z';
  $('qr').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 '+(l+6)+' '+(l+6)+'" width="800" height="800" shape-rendering="crispEdges" role="img" aria-label="Código QR del enlace"><path fill="#fff" d="M-3-3h'+(l+6)+'v'+(l+6)+'H-3z"/><path d="'+d+'"/></svg>'}
f.addEventListener('change',escribe);
$('otras').onclick=()=>{tarea=1+Math.floor(Math.random()*9999);escribe()};
document.querySelectorAll('[data-copia]').forEach(b=>{const t=b.textContent;let r;b.onclick=()=>{const c=$(b.dataset.copia);c.select();const ok=()=>{b.textContent='Copiado';clearTimeout(r);r=setTimeout(()=>b.textContent=t,2200)};navigator.clipboard?navigator.clipboard.writeText(c.value).then(ok,()=>{}):document.execCommand('copy')&&ok()}});
$('bajaqr').onclick=()=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=800;c.getContext('2d').drawImage(i,0,0,800,800);const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='qr-'+C.lista[f.mapa.value].u+'.png';a.click()};i.src='data:image/svg+xml,'+encodeURIComponent($('qr').innerHTML)};
const de=()=>{const o=location.hash.slice(1)&&document.getElementById(location.hash.slice(1));if(o&&o.tagName=='OPTION')f.mapa.value=o.value;escribe()};addEventListener('hashchange',de);de();
})();
