// node build.js && node pruebas.js
const fs=require('fs'),path=require('path'),as=require('assert');
const {calcula,eur}=require('./static/calc.js');
const ok=(a,b,t)=>as(Math.abs(a-b)<=Math.abs(b)*.004+1e-9,`${t}: ${a} != ${b}`);
// ejemplos hechos a mano
let r=calcula('horas',{w:2000,h:4,d:30,f:100},.2);ok(r.q,240,'horas');ok(r.mes,48,'€');ok(r.uni,.4,'hora');
r=calcula('horas',{w:1500,h:8,d:30,f:50},.2);ok(r.q,180,'termostato');
r=calcula('anual',{a:240},.2);ok(r.q,20,'nevera');ok(r.ano,48,'nevera año');
r=calcula('clima',{fg:859.845*3.5,r:7,car:100,h:10,d:30},.2);ok(r.q,150,'clima');
r=calcula('coche',{c:17,km:1000},.2);ok(r.q,170,'coche');ok(r.uni,3.4,'100km');
r=calcula('ciclos',{c:.5,n:7},.2);ok(r.q,.5*7*(365/7/12),'ciclos');
r=calcula('usos',{w:1000,min:60,n:7,f:100},.2);ok(r.q,365/12,'usos');
r=calcula('agua',{l:100,dt:25,p:0},.2);ok(r.q,100*25*1.163/1000*365/12,'agua');
r=calcula('pellet',{kw:4.8*.9,ren:90,h:1,d:30,saco:6},.2);ok(r.q,30,'pellet kg');ok(r.mes,12,'pellet €');
r=calcula('butano',{kw:12.778/10,h:1,d:30,bot:20},.2);ok(r.q,3,'butano kg');ok(r.mes,4.8,'butano €');
r=calcula('gas',{kw:9,ren:90,pg:.064,h:2,d:30},.2);ok(r.q,600,'gas kWh');ok(r.mes,38.4,'gas €');r=calcula('gasoil',{kw:9.9,ren:100,po:1.1,h:3,d:10},.2);ok(r.q,30,'gasoil l');ok(r.uni,1.1,'gasoil hora');
r=calcula('aero',{kw:4,r:4,h:10,d:30},.2);ok(r.q,300,'aerotermia kWh');ok(r.mes,60,'aerotermia €');ok(r.uni,2,'aerotermia día');
const {calor}=require('./static/calc.js');ok(calor.bomba(.2,4),.05,'bomba');ok(calor.pellet(6,.88),.0947,'pellet kWh');ok(calor.butano(19.55,1),.1224,'butano kWh');ok(calor.gas(.063,.9),.07,'gas');
const {horas,dura}=require('./static/calc.js');ok(horas(1152,100),7.66,'ejemplo de Bluetti');ok(horas(1000,0),51,'solo la estación');as.equal(dura(9.9),'10 h');as.equal(dura(1.34),'1 h 20 min');as.equal(dura(.45),'25 min');as.equal(dura(60),'3 días');as.equal(dura(4.98),'5 h');as.equal(dura(.99),'1 h');
as.equal(eur(.4),'40 céntimos');as.equal(eur(9.5),'9,50 €');as.equal(eur(.01),'1 céntimo');as.equal(eur(1234),'1.234 €');
// Al cambiar un precio en data/precios.js puede cambiar el que gana, y hay textos que lo dicen: esto avisa.
{const {GAS,BOT,OIL}=require('./data/precios.js'),k={gas:GAS/.9,aire:.05,aero:.2/3.2,suelo:.2/3.8,pellet:6/(15*4.8*.88),but:BOT/12.5/12.778,oil:OIL/9.9/.85,rad:.2},
 orden=['aire','suelo','aero','gas','pellet','but','oil','rad'].sort((a,b)=>k[a]-k[b]).join(' ');
 as.equal(orden,'aire suelo aero gas pellet but oil rad','Con los precios nuevos cambia el orden de las calefacciones: repasar los textos de guias.js, textos.js e invierno.js y poner aquí el orden nuevo')}
{const {frente}=require('./static/calc.js'),o=frente('gas',{kw:4,h:5,d:30,ren:90,pg:.064},'aero',{kw:4,h:5,d:30,r:4},.2);ok(o.a,42.667,'duo gas');ok(o.b,30,'duo aire');ok(o.empate,.2844,'duo empate');as.equal(o.gana,'b');ok(calcula('noche',{kw:2,h:5,d:30,pn:.1},.2).mes,34.5,'acumulador');ok(calcula('aguagas',{l:80,dt:25,ren:85,pg:.064},.2).mes,80*25*1.163/1000/.85*.064*365/12,'calentador');ok(calcula('carburante',{lt:6,pl:1.5,km:1000},.2).mes,90,'gasolina')}
// páginas
const D=path.resolve(__dirname,process.env.SALIDA||'dist'),P=[];(function w(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);fs.statSync(p).isDirectory()?w(p):f.endsWith('.html')&&P.push(p)}})(D);
const T=new Map,De=new Map,mal=[],entran={};
for(const p of P){const h=fs.readFileSync(p,'utf8'),n=path.relative(D,p);
 const t=/<title>(.*?)</.exec(h)[1],d=/name="description" content="(.*?)"/.exec(h)[1];
 if(T.has(t))mal.push('título repetido '+n);T.set(t,n);if(De.has(d))mal.push('desc repetida '+n);De.set(d,n);
 if((h.match(/<h1/g)||[]).length!=1)mal.push('h1 '+n);if(/undefined|NaN|\$\{|href="@/.test(h.replace(/<script[\s\S]*?<\/script>/g,'')))mal.push('texto roto '+n);
 const ids=[...h.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!=ids.length)mal.push('id repetido '+n);
 for(const [,u] of h.matchAll(/(?:href|src)="([^"]+)"/g)){if(/^(https?:|mailto:|#)/.test(u))continue;let q=path.resolve(path.dirname(p),u.split(/[#?]/)[0]);if(fs.existsSync(q)&&fs.statSync(q).isDirectory())q+='/index.html';if(!fs.existsSync(q))mal.push(n+' enlace roto '+u);else entran[path.relative(D,q)]=1}
 for(const s of h.matchAll(/ld\+json">(.*?)<\/script>/g))JSON.parse(s[1])}
for(const p of P){const n=path.relative(D,p);if(!entran[n]&&n!='404.html')mal.push('nadie enlaza '+n)}
// En la versión publicada no pueden faltar la verificación de AdSense ni ads.txt
if(fs.existsSync(path.join(D,'CNAME'))){if(!fs.existsSync(path.join(D,'ads.txt'))||!fs.readFileSync(path.join(D,'ads.txt'),'utf8').includes('pub-3888206236683945'))mal.push('falta ads.txt');for(const p of P){const n=path.relative(D,p);if(!n.startsWith('insertar')&&!fs.readFileSync(p,'utf8').includes('name="google-adsense-account" content="ca-pub-3888206236683945"'))mal.push('sin verificación de AdSense '+n)}}
if(mal.length){console.log(mal.join('\n'));process.exit(1)}console.log('Bien:',P.length,'páginas');
