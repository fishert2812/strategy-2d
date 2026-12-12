// общий рисунок эскизов главы 12: космос, пыль, нити, звёзды в стиле Неона
function rnd(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const W=390,H=844,c=document.getElementById('c'),x=c.getContext('2d');c.width=W*2;c.height=H*2;x.scale(2,2);
function fon(seed){const r=rnd(seed);const g=x.createRadialGradient(W*0.5,H*0.45,40,W*0.5,H*0.5,620);g.addColorStop(0,'#0d1030');g.addColorStop(1,'#03030c');x.fillStyle=g;x.fillRect(0,0,W,H);
 for(let i=0;i<7;i++){const cx=r()*W,cy=r()*H,rr=120+r()*160;const gg=x.createRadialGradient(cx,cy,0,cx,cy,rr);const col=['60,40,140','30,60,150','90,30,110'][i%3];gg.addColorStop(0,`rgba(${col},0.16)`);gg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gg;x.fillRect(0,0,W,H);}
 for(let i=0;i<260;i++){const a=r()*0.5+0.1;x.fillStyle=`rgba(200,210,255,${a})`;x.beginPath();x.arc(r()*W,r()*H,r()*0.9+0.2,0,7);x.fill();}
 x.lineWidth=0.6;for(let i=0;i<40;i++){const x0=r()*W,y0=r()*H;x.strokeStyle=`rgba(110,120,230,${0.06+r()*0.1})`;x.beginPath();x.moveTo(x0,y0);x.bezierCurveTo(x0+r()*200-100,y0+r()*200-100,x0+r()*240-120,y0+r()*240-120,x0+r()*300-150,y0+r()*300-150);x.stroke();}}
function svet(px,py,r,col,a){const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();}
function zvezda(px,py,n,col){col=col||'235,250,255';const k=[0,0.55,0.8,1][n];svet(px,py,26+12*n,col,0.35*k+0.1);x.fillStyle=`rgba(${col},1)`;x.beginPath();x.arc(px,py,2.2+n*0.9,0,7);x.fill();
 if(n>=2){const L=14+n*9;for(const[dx,dy]of[[1,0],[0,1]]){const g=x.createLinearGradient(px-dx*L,py-dy*L,px+dx*L,py+dy*L);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(0.5,`rgba(${col},${0.55+0.15*n})`);g.addColorStop(1,`rgba(${col},0)`);x.strokeStyle=g;x.lineWidth=1.2;x.beginPath();x.moveTo(px-dx*L,py-dy*L);x.lineTo(px+dx*L,py+dy*L);x.stroke();}}}
function nit(a,b,col,al,w){x.strokeStyle=`rgba(${col},${al})`;x.lineWidth=w||1.2;x.beginPath();x.moveTo(a[0],a[1]);const mx=(a[0]+b[0])/2+(b[1]-a[1])*0.12,my=(a[1]+b[1])/2-(b[0]-a[0])*0.12;x.quadraticCurveTo(mx,my,b[0],b[1]);x.stroke();}
function proto(px,py){svet(px,py,40,'120,230,255',0.35);x.strokeStyle='rgba(150,240,255,0.95)';x.lineWidth=2;x.beginPath();x.arc(px,py,11,0,7);x.stroke();x.fillStyle='#bff6ff';x.beginPath();x.arc(px,py,3,0,7);x.fill();}
function koltso(px,py,col){x.strokeStyle=`rgba(${col},0.7)`;x.lineWidth=1.4;x.beginPath();x.arc(px,py,10,0,7);x.stroke();svet(px,py,16,col,0.25);}
function iskraDruga(px,py,ang){const R=24;for(let i=5;i>=0;i--){const a=ang-i*0.22,ix=px+Math.cos(a)*R,iy=py+Math.sin(a)*R;svet(ix,iy,10-i,'255,61,139',0.7-i*0.1);}
 const ix=px+Math.cos(ang)*R,iy=py+Math.sin(ang)*R;svet(ix,iy,20,'255,61,139',0.8);x.fillStyle='#ffd0e2';x.beginPath();x.arc(ix,iy,2.6,0,7);x.fill();svet(px,py,46,'255,61,139',0.28);}
function dok(){ // низ: ⚙, ★, док без подписей (вид, а не слова)
 x.strokeStyle='rgba(200,210,255,0.6)';x.lineWidth=2;x.beginPath();x.arc(30,22,8,0,7);x.stroke();
 x.fillStyle='rgba(20,22,50,0.8)';x.strokeStyle='rgba(120,130,200,0.35)';x.lineWidth=1;rr(158,8,74,30,15);x.fill();x.stroke();zvSim(185,23,8,'#ffd23f');
 x.fillStyle='rgba(15,18,45,0.9)';x.beginPath();x.arc(47,792,27,0,7);x.fill();x.stroke();x.beginPath();x.arc(343,792,27,0,7);x.fill();x.stroke();
 svet(195,800,150,'40,220,255',0.25);x.fillStyle='#1fe0ff';rr(96,770,198,58,29);x.fill();x.fillStyle='#062a38';x.beginPath();x.moveTo(186,786);x.lineTo(186,812);x.lineTo(208,799);x.closePath();x.fill();
 x.strokeStyle='rgba(220,230,255,0.85)';x.lineWidth=2.2;x.beginPath();x.arc(42,792,7,0,7);x.stroke();x.beginPath();x.arc(52,792,7,0,7);x.stroke();
 for(let i=0;i<10;i++){const a=i*0.63;x.strokeStyle='rgba(220,230,255,0.8)';x.lineWidth=1.3;x.beginPath();x.moveTo(343,792);x.lineTo(343+Math.cos(a)*11,792+Math.sin(a)*11);x.stroke();}}
function rr(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
function zvSim(cx,cy,R,col){x.fillStyle=col;x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr2=i%2?R*0.45:R;x.lineTo(cx+Math.cos(a)*rr2,cy+Math.sin(a)*rr2);}x.closePath();x.fill();}
function kometa(hx,hy,dx,dy,len,mir,ya){ // голова, хвост; mir — сколько искр-игроков в хвосте; ya — место своей искры (0..1)
 const r=rnd(77);for(let i=0;i<60;i++){const t=i/60;svet(hx-dx*len*t,hy-dy*len*t,(1-t)*14+2,'255,200,120',(1-t)*0.22);}
 for(let i=0;i<mir;i++){const t=0.08+0.9*(i/mir)+r()*0.02,o=(r()-0.5)*14*t;const px=hx-dx*len*t-dy*o,py=hy-dy*len*t+dx*o;svet(px,py,6,'255,214,150',0.55*(1-t)+0.15);x.fillStyle=`rgba(255,235,200,${0.9-0.5*t})`;x.beginPath();x.arc(px,py,1.1,0,7);x.fill();}
 if(ya!=null){const t=0.08+0.9*ya,px=hx-dx*len*t,py=hy-dy*len*t;svet(px,py,16,'60,230,255',0.85);x.fillStyle='#e8fdff';x.beginPath();x.arc(px,py,2.2,0,7);x.fill();}
 svet(hx,hy,34,'255,220,150',0.7);x.fillStyle='#fff6e0';x.beginPath();x.arc(hx,hy,4.5,0,7);x.fill();}
function neboZv(px,py,yark,krup){svet(px,py,9*(krup||1)*1.6,'255,214,150',0.5*yark);x.fillStyle=`rgba(255,240,215,${yark})`;x.beginPath();x.arc(px,py,1.7*(krup||1),0,7);x.fill();
 if(krup>1){for(const[dx,dy]of[[1,0],[0,1]]){x.strokeStyle=`rgba(255,226,180,${0.6*yark})`;x.lineWidth=1;x.beginPath();x.moveTo(px-dx*14,py-dy*14);x.lineTo(px+dx*14,py+dy*14);x.stroke();}}}
