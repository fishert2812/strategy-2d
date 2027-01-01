// polet_proba.js — сравнить полёт снарядов пальцем (АРИЗ design/polet_0101/ariz_polet.md). Грузится только по адресу ?polet=1|2|3: без него игра прежняя.
// Три кнопки внизу слева в бою. Варианты — polet_proba.json. Меняем числа только идущей партии (P), не игры (D); бой вдвоём не трогаем: у друга числа свои.
// Новый полёт получают залпы, выпущенные после касания; искры в пути долетают со своей скоростью.
export async function sozdat({ P, vdvoem, idet, n }) {
  const V = await (await fetch(new URL('polet_proba.json' + new URL(import.meta.url).search, import.meta.url))).json(), K = 'neon_polet', zap = +localStorage.getItem(K);
  let i = V.varianty[zap - 1] ? zap : V.varianty[n - 1] ? n : 1, bylP = null, stoit = null;
  const st = document.createElement('style'); st.textContent = `.polet{position:fixed;left:calc(8px + env(safe-area-inset-left));bottom:calc(6px + env(safe-area-inset-bottom));display:none;gap:2px;z-index:6}.polet.on{display:flex}
.polet button{width:44px;height:44px;border:0;border-radius:22px;background:none;color:#aeb6dc;font:700 18px system-ui;touch-action:manipulation}.polet button[aria-pressed=true]{background:#27e0f5;color:#05121c}`; document.head.append(st);
  const el = document.createElement('div'); el.className = 'polet'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Полёт снарядов');
  el.innerHTML = V.varianty.map((v, j) => `<button data-n="${j + 1}" aria-label="${j + 1}: ${v.imya}">${j + 1}</button>`).join(''); document.body.append(el);
  const postavit = () => { const p = P(); if (!p) return; bylP = p; if (p.svob && !vdvoem()) Object.assign(p.svob, JSON.parse(JSON.stringify(V.varianty[i - 1].svob))); for (const b of el.children) b.setAttribute('aria-pressed', b.dataset.n == i); };
  for (const t of ['pointerdown', 'touchstart']) el.addEventListener(t, e => e.stopPropagation()); // касание кнопки — не выстрел
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; i = +b.dataset.n; localStorage.setItem(K, i); postavit(); });
  // пока боя нет, P — это сами числа игры (D): их не трогаем
  const kadr = () => { const p = P(); if (p && p !== bylP) postavit(); const s = !!p && idet() && !vdvoem(); if (s !== stoit) el.classList.toggle('on', stoit = s); requestAnimationFrame(kadr); }; kadr();
  return { n: () => i };
}
