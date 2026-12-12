// Эскизы главы 07: три кадра идеала. Запуск: node /tmp/g07/eskiz.mjs
import fs from 'node:fs';
const pw = (await import('/opt/node22/lib/node_modules/playwright/index.mjs')).default;
const SH = '/home/user/strategy-2d/proby/neon/shrift/';
const b64 = f => fs.readFileSync(f).toString('base64');
const FONT = `@font-face{font-family:U;src:url(data:font/woff2;base64,${b64(SH + 'unbounded-lat.woff2')})}`;
const LIB = `
const rnd=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647})();
function fon(g,w,h,verh,niz){const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,verh);a.addColorStop(.5,'#06061a');a.addColorStop(1,niz);g.fillStyle=a;g.fillRect(0,0,w,h);
 for(let i=0;i<260;i++){const x=rnd()*w,y=rnd()*h,r=rnd()*1.1+.2;g.globalAlpha=.25+rnd()*.6;g.fillStyle=rnd()<.3?'#9fb4ff':'#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill();}
 g.globalAlpha=1;
 g.globalCompositeOperation='lighter';for(let i=0;i<40;i++){const x=rnd()*w,y=rnd()*h,L=40+rnd()*120,an=rnd()*6.3;g.strokeStyle='rgba(140,150,255,'+(.03+rnd()*.05)+')';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(an+1)*L*.6,y+Math.sin(an+1)*L*.6,x+Math.cos(an)*L,y+Math.sin(an)*L);g.stroke();}
 g.globalCompositeOperation='source-over';}
function glow(g,x,y,r,col,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+col+','+a+')');q.addColorStop(1,'rgba('+col+',0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
function planeta(g,x,y,r,col,n,znak){g.save();g.globalCompositeOperation='lighter';glow(g,x,y,r*1.9,col,.35);g.restore();
 const q=g.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);q.addColorStop(0,'rgba('+col+',.55)');q.addColorStop(1,'rgba('+col+',.22)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();
 g.strokeStyle='rgba('+col+',1)';g.lineWidth=3;g.shadowColor='rgba('+col+',1)';g.shadowBlur=14;g.stroke();g.shadowBlur=0;
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='700 '+Math.round(r*.62)+'px U';g.fillText(n,x,y+r*.18);
 if(znak){g.font='700 '+Math.round(r*.42)+'px U';g.globalAlpha=.85;g.fillText(znak,x,y-r*.38);g.globalAlpha=1;}}
function iskra(g,x,y,an,col,k){g.save();g.translate(x,y);g.rotate(an);g.globalCompositeOperation='lighter';glow(g,0,0,14*k,col,.35);g.fillStyle='rgba('+col+',1)';g.shadowColor='rgba('+col+',1)';g.shadowBlur=8;g.beginPath();g.ellipse(0,0,7*k,2.6*k,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(1,0,3*k,1.1*k,0,0,7);g.fill();g.restore();}
function nit(g,a,b,col,al){g.strokeStyle='rgba('+col+','+al+')';g.lineWidth=2.2;g.shadowColor='rgba('+col+',1)';g.shadowBlur=8;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.shadowBlur=0;}
`;
const CY = '25,227,255', PK = '255,61,127', GR = '170,175,215', ZL = '255,214,140';

const sceny = {
  // Сердце «Выучка связи»: выученная дорога толще и ярче, искры на ней крупнее
  g07_serdce: `
   fon(g,W,H,'#1d1406','#041622');
   const Y=[195,685],HZ=[195,170];
   const pl=[[70,300,GR,'9','+'],[320,300,ZL,'6','»'],[110,470,CY,'21','+'],[300,470,GR,'11','◎'],[195,560,GR,'7','+'],[70,610,CY,'16','+'],[320,610,CY,'12','»']];
   function tropa(a,b,col,w,al){g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba('+col+','+al+')';g.lineWidth=w;g.lineCap='round';g.shadowColor='rgba('+col+',1)';g.shadowBlur=w*3;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.restore();}
   // слабые нити
   nit(g,[195,685],[320,610],CY,.35);nit(g,[300,470],[195,560],GR,.2);nit(g,HZ,[70,300],ZL,.25);nit(g,[320,610],[300,470],CY,.22);
   // выученная тропа игрока: Ферма 16 -> 21 -> 9 у Сердца
   tropa([70,610],[110,470],CY,9,.85);tropa([110,470],[70,300],CY,6,.6);tropa([195,685],[70,610],CY,4,.45);
   // выученная тропа Сердца: Сердце -> 6 -> к твоей 12
   tropa(HZ,[320,300],ZL,7,.7);tropa([320,300],[300,470],ZL,3.5,.4);
   for(const p of pl)planeta(g,p[0],p[1],p[2]==CY?36:32,p[2],p[3],p[4]);
   // крупные искры на выученной тропе, мелкие на свежей
   for(let i=0;i<6;i++){const t=.3+i*.09;iskra(g,110+(70-110)*t,470+(300-470)*t,Math.atan2(-170,-40),CY,1.9);}
   for(let i=0;i<5;i++){const t=.2+i*.13;iskra(g,320+(300-320)*t,300+(470-300)*t,Math.atan2(170,-20),ZL,1.6);}
   for(let i=0;i<4;i++){const t=.3+i*.12;iskra(g,320+(300-320)*t,610+(470-610)*t,Math.atan2(-140,-20),CY,.8);}
   // удар крупной искры: кольцо у планеты 9
   g.globalCompositeOperation='lighter';for(let k=0;k<2;k++){g.strokeStyle='rgba('+CY+','+(.6-k*.3)+')';g.lineWidth=3-k;g.beginPath();g.arc(70,300,42+k*16,0,7);g.stroke();}
   glow(g,HZ[0],HZ[1],170,ZL,.35);for(let i=0;i<16;i++){const an=i/16*6.283;g.strokeStyle='rgba(255,230,170,.3)';g.lineWidth=2;g.beginPath();g.moveTo(HZ[0]+Math.cos(an)*60,HZ[1]+Math.sin(an)*60);g.lineTo(HZ[0]+Math.cos(an)*(100+(i%2)*30),HZ[1]+Math.sin(an)*(100+(i%2)*30));g.stroke();}g.globalCompositeOperation='source-over';
   planeta(g,HZ[0],HZ[1],52,ZL,'29','★');planeta(g,Y[0],Y[1],50,CY,'24','★');
   `
};
const br = await pw.chromium.launch({ args: ['--no-sandbox'] });
const p = await (await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
for (const [imya, kod] of Object.entries(sceny)) {
  await p.setContent(`<html><head><style>${FONT}body{margin:0;background:#000}</style></head><body><canvas id=c></canvas><script type=module>
   ${LIB} const CY='${CY}',PK='${PK}',GR='${GR}',ZL='${ZL}';const W=390,H=844,c=document.getElementById('c');c.width=W*2;c.height=H*2;c.style.width=W+'px';c.style.height=H+'px';const g=c.getContext('2d');g.scale(2,2);
   await document.fonts.load('700 20px U');${kod} window.gotovo=1;</script></body></html>`);
  await p.waitForFunction(() => window.gotovo === 1, null, { timeout: 20000 });
  await p.screenshot({ path: `/tmp/g07k/${imya}.png` });
  console.log('готово', imya);
}
await br.close();
