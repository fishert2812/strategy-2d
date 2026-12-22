// Жест пальцем по пробе «Свободный выстрел» и кадры посреди жеста.
// node palec.mjs '<сценарий json>' out_prefix [w h]
// сценарий: {"blok":{...}, "sek":2, "shagi":[{"iz":"hq"|id, "k":[x,y] (мир) | "kId":id, "dolya":0.5 (доля пути до цели), "derzhi_ms":300, "kadr":"имя", "otpusti":true}]}
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const SC = JSON.parse(process.argv[2] || '{}'), OUT = process.argv[3] || '/tmp/palec', W = +(process.argv[4] || 390), H = +(process.argv[5] || 844);
const PROBY = path.resolve(new URL('../../../proby', import.meta.url).pathname); // своя копия репозитория (worktree тоже)
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +(SC.dpr || 1), hasTouch: true, locale: 'ru-RU' });
const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const zap = { neon_prolet: 1, ...(SC.zapis || {}) }; if (SC.blok) zap.neon_blok = SC.blok;
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(url + '?seed=' + (SC.seed || 5)); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, 30);
await p.waitForFunction(s => window.__neon.S.t >= s, SC.sek || 1, { timeout: 30000 }).catch(() => {});
const ekr = (x, y) => p.evaluate(([x, y]) => window.__sv.vEkran(x, y), [x, y]);
const dom = id => p.evaluate(id => { const S = window.__neon.S; const d = id === 'hq' ? S.doma.find(q => q.vlad === 1 && q.tip === 'hq') : id === 'hq2' ? S.doma.find(q => q.vlad === 2 && q.tip === 'hq') : S.doma[id]; return d && { x: d.x, y: d.y, id: d.id }; }, id);

const t0=Date.now(); let k=0, zalpov=0, kadrov=0; const ist=[];
while (Date.now()-t0 < (SC.predel||150)*1000) {
  const q = await p.evaluate(() => { const N=window.__neon,S=N.S,P=N.P; if(!S) return null; return { t:S.t, itog:S.itog, hod2:S.hod2, doma:S.doma.map(d=>({id:d.id,x:d.x,y:d.y,v:d.vlad,n:d.n,tip:d.tip,o:d.ochered.length})) }; });
  if (!q || q.itog) { ist.push(q&&{t:q.t,itog:q.itog}); break; }
  const a=q.doma.filter(d=>d.v===1).reduce((s,d)=>s+d.n,0), c=q.doma.filter(d=>d.v===2).reduce((s,d)=>s+d.n,0); if (!ist.length || q.t-ist.at(-1).t>4) ist.push({t:+q.t.toFixed(1),d:Math.round(100*a/(a+c)),hod:q.hod2&&+q.hod2.toFixed(2)});
  if (SC.pobedi && q.t > SC.pobedi && !globalThis.pb) { globalThis.pb = 1; await p.evaluate(() => { const S = window.__neon.S; for (const d of S.doma) { if (d.tip === 'hq' && d.vlad === 2) d.n = 0; if (d.vlad === 1) d.n = Math.max(d.n, 30); } }); }
  const sv = await p.evaluate(() => window.__sv.strazhi && window.__sv.strazhi()); if (sv && sv.vzryv && !globalThis.vz) { globalThis.vz = 1; for (let i = 0; i < 4; i++) { await p.screenshot({ path: OUT + '_vzryv' + i + '.jpg', type: 'jpeg', quality: 80 }); await p.waitForTimeout(120); } ist.push({ vzryv: +q.t.toFixed(1), blok: await p.evaluate(() => localStorage.getItem('neon_blok')) }); }
  if (q.t > (SC.kadr_s||20)*(kadrov+1)) { kadrov++; await p.screenshot({path: OUT+'_'+Math.round(q.t)+'.jpg', type:'jpeg', quality:80}); }
  const moi=q.doma.filter(d=>d.v===1&&d.n>=8).sort((x,y)=>y.n-x.n), iz=moi[0]; if (iz) { const L=(m)=>Math.hypot(m.x-iz.x,m.y-iz.y), hq=q.doma.find(d=>d.tip==='hq'&&d.v===2); let cel=q.doma.filter(d=>d.v!==1).sort((x,y)=>(x.n+L(x)*1.5)-(y.n+L(y)*1.5))[0]; if (hq&&iz.n/2>hq.n*1.7) cel=hq;
    if (cel) { const A=await ekr(iz.x,iz.y), r=120/Math.max(1,L(cel))/ (390/11), m=Math.min(1,Math.max(.35,4/L(cel))), B=await ekr(iz.x+(cel.x-iz.x)*m, iz.y+(cel.y-iz.y)*m), X=v=>Array.isArray(v)?v[0]:v.x, Y=v=>Array.isArray(v)?v[1]:v.y; await p.mouse.move(X(A),Y(A)); await p.mouse.down(); await p.mouse.move((X(A)+X(B))/2,(Y(A)+Y(B))/2); await p.mouse.move(X(B)+(Math.random()-.5)*10,Y(B)+(Math.random()-.5)*10); await p.waitForTimeout(350); await p.mouse.up(); zalpov++; } }
  await p.waitForTimeout(500);
}
await p.waitForTimeout(1500); await p.screenshot({path: OUT+'_konec.jpg', type:'jpeg', quality:80}); console.log(JSON.stringify({zalpov, sv: await p.evaluate(()=>window.__sv.strazhi && window.__sv.strazhi()), blokPosle: await p.evaluate(()=>localStorage.getItem('neon_blok')), ist, osh, dz: await p.evaluate(()=>window.__neon.nt&&window.__neon.nt.dz?{nv:window.__neon.nt.dz.nv,zk:!!window.__neon.nt.dz.zk}:0)})); await b.close(); srv.close();
