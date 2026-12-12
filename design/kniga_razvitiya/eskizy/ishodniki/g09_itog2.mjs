// Эскизы главы 09: живая игра (Неон 155) без нынешней рамки + идеальная рамка поверх. Код игры не трогает.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const PROBY = '/home/user/strategy-2d/proby';
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${srv.address().port}/neon/`;
const { rus } = await import(PROBY + '/neon/rus.mjs');
const b = await rus(pw.chromium).launch({ args: ['--no-sandbox'] });
const ZU = { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 3, '2.2': 3, '2.3': 2, '2.4': 3, '2.5': 3, '3.1': 2, '3.2': 2, '3.3': 3, '3.4': 3, '3.5': 1, 'с1': 2, '4.1': 3, '4.2': 3, '4.3': 3, '4.4': 2, '4.5': 2, '5.1': 3, '5.2': 2 };
const OBSHCH = `
#idl{position:fixed;inset:0;z-index:9999;pointer-events:none;font-family:Inter,system-ui,sans-serif;color:#f4f6ff}
#idl .verh{position:absolute;left:0;right:0;top:0;height:170px;background:linear-gradient(#07061a 0%,rgba(7,6,26,.9) 35%,rgba(7,6,26,0))}
#idl .niz{position:absolute;left:0;right:0;bottom:0;height:230px;background:linear-gradient(rgba(7,6,26,0),rgba(7,6,26,.92) 55%,#07061a)}
#idl .shest{position:absolute;left:16px;top:59px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:24px;color:rgba(244,246,255,.7)}
#idl .schet{position:absolute;left:50%;top:59px;height:44px;transform:translateX(-50%);display:flex;align-items:center;gap:6px;font:800 17px Unbounded,sans-serif;color:#ffd24a;text-shadow:0 0 10px rgba(255,210,74,.35)}
#idl .tochki{position:absolute;left:50%;transform:translateX(-50%);bottom:132px;display:flex;gap:6px;height:36px;align-items:center}
#idl .tochki i{width:8px;height:8px;border-radius:50%;background:rgba(170,180,210,.3)}
#idl .tochki i.da{background:var(--sek);box-shadow:0 0 8px var(--sek)}
#idl .tochki i.tek{background:none;box-shadow:0 0 0 2px #19e3ff,0 0 12px #19e3ff;width:10px;height:10px}
#idl .tochki i.pot{background:none;box-shadow:0 0 0 2px #ff3d7f,0 0 10px #ff3d7f;width:10px;height:10px}
#idl .dok{position:absolute;left:0;right:0;bottom:42px;height:72px;display:flex;align-items:center;justify-content:center;gap:20px}
#idl .krug{width:56px;height:56px;border-radius:50%;border:1px solid rgba(170,180,210,.25);background:rgba(7,6,26,.6);display:flex;align-items:center;justify-content:center;position:relative}
#idl .krug.pust{visibility:hidden}
#idl .ik{width:26px;height:26px;background:#dfe8ff;opacity:.85;-webkit-mask:var(--ik) center/contain no-repeat;mask:var(--ik) center/contain no-repeat}
#idl .igrat{width:200px;height:60px;border-radius:30px;background:linear-gradient(#19e3ff,#25d9f5);box-shadow:0 0 24px rgba(25,227,255,.5);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
#idl .igrat .ik{background:#04122a;opacity:1;width:30px;height:30px}
#idl .igrat b{font:800 30px Unbounded,sans-serif;color:#04122a;line-height:1;padding-left:5px}
#idl .igrat.chast{background:rgba(25,227,255,.16);box-shadow:inset 0 0 0 1.5px rgba(25,227,255,.7),0 0 18px rgba(25,227,255,.25)}
#idl .igrat.chast::before{content:'';position:absolute;left:0;top:0;bottom:0;width:var(--z);background:linear-gradient(#19e3ff,#25d9f5)}
#idl .igrat.chast .ik{position:relative}
#idl .krug .kolco{position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(#ff3d7f 0 var(--k),transparent var(--k));-webkit-mask:radial-gradient(circle,transparent 29px,#000 30px);mask:radial-gradient(circle,transparent 29px,#000 30px)}
#idl .vremya{position:absolute;left:0;right:0;text-align:center;font:700 34px Unbounded,sans-serif;font-variant-numeric:tabular-nums;color:rgba(244,246,255,.92)}
#idl .zv3{position:absolute;left:0;right:0;display:flex;justify-content:center;gap:18px;font-size:34px;line-height:1}
#idl .zv3 span{color:#ffd24a;text-shadow:0 0 12px rgba(255,210,74,.8),0 0 30px rgba(255,180,40,.5)}
#idl .zv3 span.net{color:transparent;-webkit-text-stroke:1.5px rgba(170,180,210,.45);text-shadow:none}
#idl .zv3 span:nth-child(2){font-size:44px;margin-top:-8px}
`;
async function stranica(zapis) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ru-RU' }); const p = await ctx.newPage();
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_prolet: 1, ...zapis });
  await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 }); return p; }
const nalozhit = (p, css, html) => p.evaluate(([c, h]) => { const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s); const d = document.createElement('div'); d.id = 'idl'; d.innerHTML = h; document.body.appendChild(d); }, [OBSHCH + css, html]);
const ik = f => `<i class="ik" style="--ik:url(ik/${f}.svg)"></i>`;
const tochki = (n, tek, sek, kl = 'tek') => `<div class="tochki" style="--sek:${sek}">${[0, 1, 2, 3, 4].map(i => `<i class="${i < tek ? 'da' : i === tek ? kl : ''}"></i>`).join('')}</div>`;
const SKRYT_MENU = `#menu > *:not(#doroga){visibility:hidden !important} #menu.velk::after{display:none !important} #ver{display:none}`;

// Круг 1 критика: победа — слова «Отправить этот уровень другу» остаются (слепая проверка треда «Без слов», I13), круг карты galaxy;
// поражение — по треду (I1–I3, Неон 158): поле поднято, твоё Ядро над доком розовеет с кольцом; полосы с засечкой нет; ↻ залита по sozv.fotofinish.
{ const p = await stranica({ neon_blok: { blok: 2, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: ZU });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1000); await p.evaluate(() => window.__neon.konec(1, 2)); await p.waitForTimeout(9000);
  await nalozhit(p, SKRYT_MENU + `#idl .pobej{position:absolute;left:50%;transform:translateX(-50%);bottom:180px;height:44px;padding:0 18px;border-radius:22px;display:flex;align-items:center;gap:8px;box-shadow:inset 0 0 0 1px rgba(170,180,210,.35);background:rgba(7,6,26,.6);font:500 15px Inter,sans-serif;color:rgba(244,246,255,.9);white-space:nowrap} #idl .pobej b{font:700 15px Unbounded,sans-serif;color:#ff3d7f}`,
    `<div class="verh"></div><div class="niz" style="height:360px"></div><div class="schet">★ 56</div>`
    + `<div class="zv3" style="bottom:318px"><span>★</span><span>★</span><span class="net">★</span></div><div class="vremya" style="bottom:250px">0:41</div><div class="pobej">Отправить этот уровень другу · <b>0:41</b></div>` + tochki(5, 4, '#8f7bff') + `<div class="dok"><div class="krug">${ik('galaxy')}</div><div class="igrat"><b>▶&#xFE0E;</b></div><div class="krug">${ik('cycle')}</div></div>`);
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/g09/i_pob.png' }); await p.context().close(); }
{ const p = await stranica({ neon_blok: { blok: 2, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: ZU });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1000); await p.evaluate(() => window.__neon.konec(2)); await p.waitForTimeout(9000);
  const [x, y, dy] = await p.evaluate(() => { const N = window.__neon, J = N.S.doma[0], [px, py] = N.vPx(J.x, J.y), dy = Math.max(0, Math.round(py + 70 - (844 - 42 - 72 - 46 - 20))); for (const id of ['pole', 'metki']) { const e = document.getElementById(id); if (e) e.style.transform = `translateY(${-dy}px)`; } return [px, py, dy]; });
  await nalozhit(p, `#konec > *{visibility:hidden !important} #konec{background:none !important} #ver{display:none} #verh,#silA,#silB,#pz{visibility:hidden !important}
    #idl .yadro{position:absolute;left:${Math.round(x)}px;top:${Math.round(y - dy)}px;width:0;height:0}
    #idl .yadro i{position:absolute;border-radius:50%;transform:translate(-50%,-50%)}
    #idl .yadro .s{width:78px;height:78px;background:radial-gradient(circle,rgba(255,61,127,.55),rgba(255,61,127,.25) 55%,rgba(255,61,127,0) 72%)}
    #idl .yadro .k{width:96px;height:96px;box-shadow:0 0 0 4px #ff3d7f,0 0 18px #ff3d7f}`,
  `<div class="niz" style="height:250px"></div><div class="yadro"><i class="s"></i><i class="k"></i></div>` + tochki(5, 3, '#8f7bff', 'pot') + `<div class="dok"><div class="krug">${ik('galaxy')}</div><div class="igrat chast" style="--z:48%">${ik('cycle')}</div><div class="krug pust"></div></div>`);
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/g09/i_por.png' }); await p.context().close(); }
await b.close(); srv.close();
