// Повтор ошибки «карта на холсте 0×0» (доска, строка 70). Сначала: WWW=/tmp/svw bash app/sobrat.sh; cd /tmp/svw && python3 -m http.server 8377
// Запуск: node design/obertka/okno_nol.cjs — обычный старт без ошибок, старт с окном 0×0 (первые 6 с) даёт InvalidStateError.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const nol of [0,1]){const p=await(await b.newContext({viewport:{width:402,height:874},hasTouch:true,isMobile:true,serviceWorkers:'block'})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
if(nol)await p.addInitScript(()=>{let n=1;const W=Object.getOwnPropertyDescriptor(window,'innerWidth'),H=Object.getOwnPropertyDescriptor(window,'innerHeight');
Object.defineProperty(window,'innerWidth',{configurable:true,get(){return n?0:W.get.call(window)}});Object.defineProperty(window,'innerHeight',{configurable:true,get(){return n?0:H.get.call(window)}});
const cw=Object.getOwnPropertyDescriptor(Element.prototype,'clientWidth'),ch=Object.getOwnPropertyDescriptor(Element.prototype,'clientHeight');
Object.defineProperty(Element.prototype,'clientWidth',{get(){return n?0:cw.get.call(this)}});Object.defineProperty(Element.prototype,'clientHeight',{get(){return n?0:ch.get.call(this)}});
setTimeout(()=>{n=0;window.dispatchEvent(new Event('resize'))},6000)});
const t=Date.now();await p.goto('http://localhost:8377/');let tn=0,tu=0;while(Date.now()-t<25000&&!tu){const q=await p.evaluate(()=>[!!window.__neon,!document.getElementById('zagruzka')]);if(q[0]&&!tn)tn=Date.now()-t;if(q[1])tu=Date.now()-t;await p.waitForTimeout(50)}
await p.waitForTimeout(8000);console.log(nol?'0x0 первые 6 с':'обычно',{neon:tn,zastavkaUshla:tu},'ошибок:',er.length,er[0]||'')}
await b.close()})()
