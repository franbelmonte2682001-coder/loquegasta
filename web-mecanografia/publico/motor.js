// Cuenta de una práctica: qué está bien, qué falla y a qué velocidad. Sin nada de pantalla, para poder probarlo.
(function(g){
const sinTilde=s=>s.replace(/[áéíóúüÁÉÍÓÚÜ]/g,c=>'aeiouuAEIOUU'['áéíóúüÁÉÍÓÚÜ'.indexOf(c)]);
const facil=s=>sinTilde(s).replace(/[¿¡]/g,'');
class Practica{
  constructor(texto){this.texto=texto;this.val='';this.t0=0;this.t1=0;this.teclas=0;this.fallos=0;this.letras={}}
  mas(t){this.texto+=t}
  // v: todo lo escrito hasta ahora; t: milisegundos
  escribe(v,t){v=v.slice(0,this.texto.length);
    if(!this.t0&&v.length)this.t0=t;
    let i=0;while(i<v.length&&i<this.val.length&&v[i]==this.val[i])i++;
    for(;i<v.length;i++){const q=this.texto[i],l=this.letras[q.toLowerCase()]||(this.letras[q.toLowerCase()]=[0,0]);this.teclas++;l[1]++;if(v[i]!=q){this.fallos++;l[0]++}}
    this.val=v;this.t1=t;return this}
  get bien(){let n=0;for(let i=0;i<this.val.length;i++)if(this.val[i]==this.texto[i])n++;return n}
  get hecho(){return this.val.length>=this.texto.length}
  // ms: tiempo que se cuenta (si no se dice, de la primera tecla a la última)
  datos(ms){const m=Math.max(ms||this.t1-this.t0,1000)/60000,b=this.bien;
    return{ppm:Math.round(b/m),pal:Math.round(b/m/5),acierto:this.teclas?Math.floor((this.teclas-this.fallos)/this.teclas*100):0,fallos:this.fallos,bien:b,seg:Math.round(m*60),letras:this.letras}}
}
const peores=(l,n)=>Object.entries(l).filter(([c,x])=>c!=' '&&x[0]>0&&x[1]>1).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]||b[1][0]-a[1][0]).slice(0,n||5).map(x=>x[0]);
function baraja(a,az){a=a.slice();az=az||Math.random;for(let i=a.length-1;i>0;i--){const j=Math.floor(az()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// Repaso con las letras que más se fallan
function repaso(letras,palabras,n){const p=palabras.map(w=>[w,[...w].filter(c=>letras.includes(c)).length/Math.sqrt(w.length)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,60).map(x=>x[0]);
  let r=[];while(r.length<(n||24)&&p.length)r=r.concat(baraja(p));return r.slice(0,n||24).join(' ')}
// Texto pegado por el usuario: quita lo que no se puede teclear (comillas curvas, guiones largos, saltos raros, emojis). Máximo, 6.000 letras.
const TOPE=6000;
function limpia(t){t=String(t).normalize('NFC').replace(/\r\n?|[\u2028\u2029\v\f]/g,'\n').replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g,'').replace(/[\t\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g,' ')
  .replace(/[“”„‟«»″]/g,'"').replace(/[‘’‚‛‹›′]/g,"'").replace(/[‐‑‒–—―−]/g,'-').replace(/…/g,'...').replace(/^[ ]*[•▪◦‣●■]+ */gm,'').replace(/ﬁ/g,'fi').replace(/ﬂ/g,'fl')
  .replace(/(\p{L})-\n(\p{Ll})/gu,'$1$2');
  t=[...t].map(c=>/[\n -~áéíóúüñçàèìòùâêîôûäëïöÁÉÍÓÚÜÑÇÀÈÌÒÙÂÊÎÔÛÄËÏÖ¿¡ºª€·¬°]/.test(c)?c:c.normalize('NFD').replace(/[^ -~]/g,'')).join('').replace(/\s+/g,' ').trim();
  if(t.length>TOPE){t=t.slice(0,TOPE+1);t=t.slice(0,Math.max(t.lastIndexOf(' '),TOPE/2))}
  return t}
const api={limpia,TOPE,Practica,peores,repaso,baraja,sinTilde,facil};
if(typeof module!='undefined')module.exports=api;else g.Motor=api;
})(this);
