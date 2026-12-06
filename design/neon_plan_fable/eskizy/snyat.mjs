const { chromium } = (await import(process.env.PW)).default ?? await import(process.env.PW);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
await p.goto('file:///tmp/esk/e.html');const out=process.argv[2];
const names={e1:'1_dom',e2:'2_vlet',e3:'3_pobeda_urovnya',e4:'4_porazhenie',e5:'5_blok_sobran',e6:'6_straz',e7:'7_vsya_set'};
for(const [id,n] of Object.entries(names)){await p.evaluate(async([id,n])=>{},[id,n]);const d=await p.evaluate(id=>document.getElementById(id).toDataURL('image/jpeg',0.86),id);(await import('fs')).writeFileSync(`${out}/${n}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
// лист
const cap={e1:'1. Главный: сеть и недоросшая нить',e2:'2. Влёт в звезду: она раскрывается в поле',e3:'3. Победа: поле сжалось в звезду',e4:'4. Поражение: фотофиниш',e5:'5. Блок собран, следующий дышит ветром',e6:'6. Страж: тёмный узел на пути',e7:'7. Вся сеть и Сердце'};
await p.setViewportSize({width:1660,height:1890});
await p.evaluate(cap=>{const w=document.createElement('div');w.style.cssText='display:grid;grid-template-columns:repeat(4,390px);gap:20px;padding:20px;background:#0b0c1c;color:#fff;font:600 19px Helvetica,Arial';for(const id in cap){const d=document.createElement('div');const c=document.getElementById(id);c.style.borderRadius='24px';const t=document.createElement('div');t.textContent=cap[id];t.style.cssText='padding:10px 4px 18px';d.appendChild(c);d.appendChild(t);w.appendChild(d)}document.body.appendChild(w)},cap);
await p.screenshot({path:`${out}/list.jpg`,type:'jpeg',quality:86,clip:{x:0,y:0,width:1660,height:1880}});await b.close();
