/* Una hoja es {w,h,l:[…]} en décimas de milímetro. Sale en SVG (pantalla e impresora) o en PDF. */
(function(raiz){
'use strict';
var W='278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
var WB='278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);
function ancho(s,t,b){var a=0,T=b?WB:W,d=s.normalize('NFD');for(var i=0;i<d.length;i++){var c=d.charCodeAt(i);if(c>=0x300&&c<0x370)continue;a+=c>31&&c<127?T[c-32]:c==0xd7||c==0xf7?584:c==0xb7?278:c==0xbf?611:c==0xa1?333:556}return a*t/1000}
function r1(v){return Math.round(v*10)/10}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
/* parte un texto en renglones que caben */
function renglones(s,t,max,b){var o=[],l='';s.split(' ').forEach(function(p){var n=l?l+' '+p:p;if(l&&ancho(n,t,b)>max){o.push(l);l=p}else l=n});if(l)o.push(l);return o}
/* copia unas piezas a otra escala y sitio (para las soluciones pequeñas) */
function encaja(l,k,x,y){return l.map(function(e){var n=Object.assign({},e);['x','x1','x2'].forEach(function(p){if(p in n)n[p]=n[p]*k+x});['y','y1','y2'].forEach(function(p){if(p in n)n[p]=n[p]*k+y});['w','h','z','g'].forEach(function(p){if(p in n)n[p]=n[p]*k});if(n.xs)n.xs=n.xs.map(function(v){return v*k+x});if(n.p)n.p=n.p.map(function(q){return q.map(function(v,i){return v*k+(i%2?y:x)})});return n})}
/* piezas: x texto · f fila de letras centradas · l línea · r rectángulo · p trazos [[x,y,x,y…],…] */
/* dibujos de animales (dibujos.js): uno por hoja en el SVG y uno por documento en el PDF, y luego se repiten */
function dibujo(k){return(raiz.DIBUJOS||require('./dibujos.js')).d[k]}
function claves(l){var v={};l.forEach(function(e){if(e.t=='g')v[e.k]=1});return Object.keys(v)}
function aSVG(H,x){var s=claves(H.l).map(function(k){return'<path id="d-'+k+'" d="'+dibujo(k)+'"/>'}).join('');if(s)s='<defs>'+s+'</defs>';H.l.forEach(function(e){
  if(e.t=='x')s+='<text x="'+r1(e.x)+'" y="'+r1(e.y)+'" font-size="'+r1(e.z)+'"'+(e.al=='c'?' text-anchor="middle"':e.al=='d'?' text-anchor="end"':'')+(e.b?' font-weight="700"':'')+(e.c&&e.c!='#111'?' fill="'+e.c+'"':'')+'>'+esc(e.s)+'</text>';
  else if(e.t=='f')s+='<text text-anchor="middle" x="'+e.xs.map(r1).join(' ')+'" y="'+r1(e.y)+'" font-size="'+r1(e.z)+'"'+(e.b?' font-weight="700"':'')+'>'+esc(e.s)+'</text>';
  else if(e.t=='g')s+='<use href="#d-'+e.k+'" transform="translate('+r1(e.x)+' '+r1(e.y)+') scale('+Math.round(e.z/.3)/1000+')"/>';
  else if(e.t=='l')s+='<path d="M'+r1(e.x1)+' '+r1(e.y1)+'L'+r1(e.x2)+' '+r1(e.y2)+'" stroke="'+e.c+'" stroke-width="'+r1(e.g)+'"/>';
  else if(e.t=='r')s+='<rect x="'+r1(e.x)+'" y="'+r1(e.y)+'" width="'+r1(e.w)+'" height="'+r1(e.h)+'" fill="'+(e.re||'none')+'"'+(e.c?' stroke="'+e.c+'" stroke-width="'+r1(e.g)+'"':'')+'/>';
  else if(e.t=='p')s+='<path d="'+e.p.map(function(q){var d='';for(var i=0;i<q.length;i+=2)d+=(i?'L':'M')+r1(q[i])+' '+r1(q[i+1]);return d}).join('')+'" fill="none" stroke="'+e.c+'" stroke-width="'+r1(e.g)+'"/>'});
  return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+H.w+' '+H.h+'" font-family="Helvetica,Arial,sans-serif" fill="#111" stroke-linejoin="round" stroke-linecap="round"'+(x||'')+'><rect width="'+H.w+'" height="'+H.h+'" fill="#fff"/>'+s+'</svg>'}
var CP={0x2019:0x92,0x2018:0x91,0x201c:0x93,0x201d:0x94,0x2013:0x96,0x2014:0x97,0x2026:0x85,0x20ac:0x80,0x2212:0x96};
function cod(s){var o='';for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(CP[c])c=CP[c];else if(c>255){var b=s[i].normalize('NFD').charCodeAt(0);c=b<256?b:63}o+=c==40||c==41||c==92?'\\'+String.fromCharCode(c):String.fromCharCode(c)}return o}
function rgb(h){return[1,3,5].map(function(i){return Math.round(parseInt((h.length==4?'#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:h).substr(i,2),16)/255*1000)/1000}).join(' ')}
function trazo(H){var s='1 j 1 J\n';H.l.forEach(function(e){
  function pinta(t,x){s+='BT /'+(e.b?'F2':'F1')+' '+r1(e.z)+' Tf '+rgb(e.c||'#111')+' rg 1 0 0 -1 '+r1(x)+' '+r1(e.y)+' Tm ('+cod(t)+') Tj ET\n'}
  if(e.t=='x'){var a=e.al?ancho(e.s,e.z,e.b):0;pinta(e.s,e.x-(e.al=='c'?a/2:a))}
  else if(e.t=='f')e.xs.forEach(function(x,i){pinta(e.s[i],x-ancho(e.s[i],e.z,e.b)/2)});
  else if(e.t=='g')s+='q '+rgb('#111')+' rg '+(e.z/300).toFixed(4)+' 0 0 '+(e.z/300).toFixed(4)+' '+r1(e.x)+' '+r1(e.y)+' cm /D'+e.k+' Do Q\n';
  else if(e.t=='l')s+=rgb(e.c)+' RG '+r1(e.g)+' w '+r1(e.x1)+' '+r1(e.y1)+' m '+r1(e.x2)+' '+r1(e.y2)+' l S\n';
  else if(e.t=='r')s+=(e.re?rgb(e.re)+' rg ':'')+(e.c?rgb(e.c)+' RG '+r1(e.g)+' w ':'')+r1(e.x)+' '+r1(e.y)+' '+r1(e.w)+' '+r1(e.h)+' re '+(e.re&&e.c?'B':e.re?'f':'S')+'\n';
  else if(e.t=='p'){s+=rgb(e.c)+' RG '+r1(e.g)+' w ';e.p.forEach(function(q){for(var i=0;i<q.length;i+=2)s+=r1(q[i])+' '+r1(q[i+1])+(i?' l ':' m ')});s+='S\n'}});return s}
function trazos(k){var o='',x=0,y=0,x0=0,y0=0;dibujo(k).replace(/([Mlqcz])([^Mlqcz]*)/g,function(_,c,n){var v=(n.match(/-?\d+/g)||[]).map(Number),p=function(i){return[x+v[i],y+v[i+1]]},q=function(a){return r1(a[0])+' '+r1(a[1])+' '},a,b,f;
  if(c=='z'){o+='h\n';x=x0;y=y0}else if(c=='M'){x=x0=v[0];y=y0=v[1];o+=q([x,y])+'m\n'}else{f=p(v.length-2);if(c=='l')o+=q(f)+'l\n';else{a=p(0);b=p(2);if(c=='q'){b=[f[0]+2*(a[0]-f[0])/3,f[1]+2*(a[1]-f[1])/3];a=[x+2*(a[0]-x)/3,y+2*(a[1]-y)/3]}o+=q(a)+q(b)+q(f)+'c\n'}x=f[0];y=f[1]}});return o+'f'}
function aPDF(hojas,op){op=op||{};var K=72/254,ob=['',''],pag=[];function mete(s){ob.push(s);return ob.length}
  ['Helvetica','Helvetica-Bold'].forEach(function(f){mete('<</Type/Font/Subtype/Type1/BaseFont/'+f+'/Encoding/WinAnsiEncoding>>')});
  var dib={};hojas.forEach(function(H){claves(H.l).forEach(function(k){if(dib[k])return;var c=trazos(k),f='';if(op.comprime){c=op.comprime(c);f='/Filter/FlateDecode'}dib[k]=mete('<</Type/XObject/Subtype/Form/BBox[-2 -2 302 302]/Length '+c.length+f+'>>\nstream\n'+c+'\nendstream')})});
  hojas.forEach(function(H){var ph=H.h*K,c='q '+K.toFixed(6)+' 0 0 '+(-K).toFixed(6)+' 0 '+ph.toFixed(2)+' cm\n'+trazo(H)+'Q',f='';if(op.comprime){c=op.comprime(c);f='/Filter/FlateDecode'}
    /* el nombre de la web, abajo, se puede pulsar en el PDF */
    var w=(H.l||[]).filter(function(x){return x.s=='hojasparaimprimir.com'})[0],an='';if(w)an='/Annots['+mete('<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect['+[(w.x-ancho(w.s,w.z)-12)*K,(H.h-w.y-22)*K,(w.x+12)*K,(H.h-w.y+w.z+14)*K].map(function(v){return v.toFixed(2)}).join(' ')+']/A<</S/URI/URI(https://hojasparaimprimir.com/'+(op.enlace||'')+')>>>>')+' 0 R]';
    var st=mete('<</Length '+c.length+f+'>>\nstream\n'+c+'\nendstream');pag.push(mete('<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+(H.w*K).toFixed(2)+' '+ph.toFixed(2)+']/Resources<</Font<</F1 3 0 R/F2 4 0 R>>'+(function(q){return q.length?'/XObject<<'+q.map(function(k){return'/D'+k+' '+dib[k]+' 0 R'}).join('')+'>>':''})(claves(H.l))+'>>/Contents '+st+' 0 R'+an+'>>'))});
  ob[0]='<</Type/Catalog/Pages 2 0 R/Lang(es)/ViewerPreferences<</DisplayDocTitle true/PrintScaling/None>>>>';ob[1]='<</Type/Pages/Count '+pag.length+'/Kids['+pag.map(function(p){return p+' 0 R'}).join(' ')+']>>';
  var inf=mete('<</Title('+cod(op.titulo||'Hojas')+')/Creator(Hojas para imprimir)>>'),s='%PDF-1.5\n%\xe2\xe3\xcf\xd3\n',pos=[];
  ob.forEach(function(b,i){pos.push(s.length);s+=(i+1)+' 0 obj\n'+b+'\nendobj\n'});var x=s.length;
  return s+'xref\n0 '+(ob.length+1)+'\n0000000000 65535 f \n'+pos.map(function(p){return('000000000'+p).slice(-10)+' 00000 n \n'}).join('')+'trailer\n<</Size '+(ob.length+1)+'/Root 1 0 R/Info '+inf+' 0 R>>\nstartxref\n'+x+'\n%%EOF'}
function aBytes(s){var b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;return b}
/* solo en el navegador: PDF comprimido, descarga e impresora */
function comprime(s){return new Response(new Blob([aBytes(s)]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer().then(function(a){a=new Uint8Array(a);var o='';for(var i=0;i<a.length;i+=8192)o+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return o})}
function aBlob(h,titulo){var fin=function(s){return new Blob([aBytes(s)],{type:'application/pdf'})};if(typeof CompressionStream=='undefined')return Promise.resolve(fin(aPDF(h,{titulo:titulo})));
  var t=[];aPDF(h,{comprime:function(s){t.push(s);return''}});return Promise.all(t.map(comprime)).then(function(c){var i=0;return fin(aPDF(h,{titulo:titulo,comprime:function(){return c[i++]}}))})}
function guarda(b,n){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},6e4)}
/* la página solo se esconde al imprimir cuando ya hay hoja (clase «conhoja») */
var boton=0;function llena(h){document.getElementById('impreso').innerHTML=h.map(function(x){return aSVG(x)}).join('');var P=h[0],s=document.getElementById('tam')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'tam'}));s.textContent='@page{size:'+P.w/10+'mm '+P.h/10+'mm;margin:0}#impreso svg{width:'+P.w/10+'mm;height:'+(P.h/10-.2)+'mm}';document.documentElement.classList.add('conhoja')}
function imprime(h){llena(h);boton=1;print()}
/* imprimir desde el menú del navegador o con Ctrl+P: se hacen entonces las hojas. Si no hay ninguna, sale la página normal */
function alImprimir(f){addEventListener('beforeprint',function(){if(boton){boton=0;return}var h;try{h=f()}catch(e){}if(h&&h.length)llena(h);else{document.documentElement.classList.remove('conhoja');document.getElementById('impreso').innerHTML='';var s=document.getElementById('tam');if(s)s.textContent=''}})}
/* de seguido, sin pausas; a los 4 segundos imprime las que haya */
function seguidas(n,una){var l=[],t=Date.now();while(l.length<n&&Date.now()-t<4000)l.push(una(l.length));return l}
/* la hoja como imagen, sin el pie y sin los bordes blancos, para pegarla en otra ficha */
function aImagen(h){return new Promise(function(ok,no){var pie=h.h-130,k=2000/h.w,im=new Image(),u=URL.createObjectURL(new Blob([aSVG({w:h.w,h:h.h,l:h.l.filter(function(e){return!(e.t=='x'&&e.y>pie)})},' width="'+Math.round(h.w*k)+'" height="'+Math.round(h.h*k)+'"')],{type:'image/svg+xml'}));
  im.onerror=function(){URL.revokeObjectURL(u);no('imagen')};im.onload=function(){try{var c=document.createElement('canvas'),w=c.width=Math.round(h.w*k),al=c.height=Math.round(h.h*k),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,al);x.drawImage(im,0,0,w,al);URL.revokeObjectURL(u);var d=new Uint32Array(x.getImageData(0,0,w,al).data.buffer),a=w,b=0,p=al,q=0;for(var i=0;i<d.length;i++)if((d[i]&255)<245||(d[i]>>8&255)<245||(d[i]>>16&255)<245){var X=i%w,Y=(i-X)/w;if(X<a)a=X;if(X>b)b=X;if(Y<p)p=Y;if(Y>q)q=Y}
    if(b<a)return no('vacía');a=Math.max(0,a-30);p=Math.max(0,p-30);var r=document.createElement('canvas');r.width=Math.min(w,b+31)-a;r.height=Math.min(al,q+31)-p;r.getContext('2d').drawImage(c,-a,-p);r.toBlob(function(z){z?ok(z):no('imagen')},'image/png')}catch(e){no(e)}};im.src=u})}
/* en casi toda América se imprime en carta */
function carta(){return'MX CO CL VE US PR GT CR PA DO SV HN NI PH CA'.split(' ').indexOf(((navigator.language||'').split('-')[1]||'').toUpperCase())>=0}
var API={aBlob:aBlob,aImagen:aImagen,guarda:guarda,imprime:imprime,alImprimir:alImprimir,seguidas:seguidas,carta:carta,aSVG:aSVG,aPDF:aPDF,aBytes:aBytes,ancho:ancho,renglones:renglones,encaja:encaja};
if(typeof module!='undefined'&&module.exports)module.exports=API;else raiz.Hoja=API;
})(this);
