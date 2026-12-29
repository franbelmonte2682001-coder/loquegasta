// Teclado español (España y Latinoamérica): qué tecla y qué dedo hacen falta para cada letra. Sirve en la web y en las pruebas.
(function(g){
const FILAS={
 es:[['Backquote','º','ª'],['Digit1','1','!'],['Digit2','2','"'],['Digit3','3','·'],['Digit4','4','$'],['Digit5','5','%'],['Digit6','6','&'],['Digit7','7','/'],['Digit8','8','('],['Digit9','9',')'],['Digit0','0','='],['Minus',"'",'?'],['Equal','¡','¿']],
 la:[['Backquote','|','°'],['Digit1','1','!'],['Digit2','2','"'],['Digit3','3','#'],['Digit4','4','$'],['Digit5','5','%'],['Digit6','6','&'],['Digit7','7','/'],['Digit8','8','('],['Digit9','9',')'],['Digit0','0','='],['Minus',"'",'?'],['Equal','¿','¡']]};
const L=s=>[...s].map(c=>['Key'+c.toUpperCase(),c,c.toUpperCase()]);
const R2={es:[...L('qwertyuiop'),['BracketLeft','`','^',1],['BracketRight','+','*']],la:[...L('qwertyuiop'),['BracketLeft','´','¨',1],['BracketRight','+','*']]};
const R3={es:[...L('asdfghjkl'),['Semicolon','ñ','Ñ'],['Quote','´','¨',1],['Backslash','ç','Ç']],la:[...L('asdfghjkl'),['Semicolon','ñ','Ñ'],['Quote','{','['],['Backslash','}',']']]};
const R4=[['IntlBackslash','<','>'],...L('zxcvbnm'),['Comma',',',';'],['Period','.',':'],['Slash','-','_']];
const filas=d=>[FILAS[d],R2[d],R3[d],R4];
// 0-3 mano izquierda (meñique a índice), 4-7 mano derecha (índice a meñique), 8 pulgar
const DE={};[['Backquote Digit1 KeyQ KeyA KeyZ IntlBackslash Tab CapsLock ShiftLeft',0],['Digit2 KeyW KeyS KeyX',1],['Digit3 KeyE KeyD KeyC',2],['Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB',3],['Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM',4],['Digit8 KeyI KeyK Comma',5],['Digit9 KeyO KeyL Period',6],['Digit0 Minus Equal KeyP BracketLeft BracketRight Semicolon Quote Backslash Slash ShiftRight Enter Backspace',7],['Space',8]].forEach(([s,n])=>s.split(' ').forEach(k=>DE[k]=n));
const DEDOS=['meñique izquierdo','anular izquierdo','corazón izquierdo','índice izquierdo','índice derecho','corazón derecho','anular derecho','meñique derecho','pulgar'];
const COLOR=[0,1,2,3,3,2,1,0,4];
const AG={'á':'´a','é':'´e','í':'´i','ó':'´o','ú':'´u','Á':'´A','É':'´E','Í':'´I','Ó':'´O','Ú':'´U','ü':'¨u','Ü':'¨U'};
function mapa(d){const m={' ':[{k:'Space'}]};
  for(const f of filas(d))for(const [k,a,b] of f){const mano=DE[k]<4?'ShiftRight':'ShiftLeft';if(!m[a])m[a]=[{k}];if(!m[b])m[b]=[{k,s:mano}]}
  for(const c in AG)m[c]=[...m[AG[c][0]],...m[AG[c][1]]];
  return m}
const M={es:mapa('es'),la:mapa('la')};
const pasos=(c,d)=>M[d||'es'][c]||null;
const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function dibuja(d,o){o=o||{};const t=(k,a,b,cl)=>`<span class="t c${COLOR[DE[k]]}${cl||''}${k=='KeyF'||k=='KeyJ'?' tope':''}" data-k="${k}">${b?`<i>${e(b)}</i>`:''}<b>${e(a)}</b></span>`;
  const fila=(f,ini,fin)=>`<div>${ini||''}${f.map(([k,a,b])=>/^Key/.test(k)||a=='ñ'?t(k,b):t(k,a,b)).join('')}${fin||''}</div>`,[a,b,c,z]=filas(d||'es');
  return`<div class="teclado" aria-hidden="true">${fila(a,'',t('Backspace','Borrar','',' x2'))}${fila(b,t('Tab','Tab','',' x15'),t('Enter','Intro','',' x15'))}${fila(c,t('CapsLock','Bloq','',' x17'),'<span class="t c0 x13 nada"></span>')}${fila(z,t('ShiftLeft','Mayús','',' x13'),t('ShiftRight','Mayús','',' x27'))}<div class="ulti">${t('Space',' ')}</div></div>`}
const api={filas,pasos,dibuja,DE,DEDOS,COLOR,AG};
if(typeof module!='undefined')module.exports=api;else g.Teclado=api;
})(this);
