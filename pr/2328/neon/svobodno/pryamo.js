// Прямая связь двух телефонов (WebRTC, канал данных). Знакомятся через почтовый ящик: предложение, ответ и адреса
// идут письмами { t: 'rtc' }. Дальше письма партии идут напрямую — без круга через ящик. Прямая не прошла или оборвалась —
// письма снова идут через ящик (он не закрывается). Адреса STUN — neon.json, onlajn.ice.
// Каналов два (АРИЗ design/neon_svobodno/duel_sport_2312/ariz_bystryj_kanal.md). Надёжный ничего не теряет, но одно потерянное
// письмо держит все следующие до повтора: ход приходит рывком. Быстрый не ждёт потерянного: свежие ходы лежат в каждом его письме.
import { razbor } from './svyaz.js?b=8083b65';
// Письма знакомства идут через ящик и могут прийти не по порядку или пропасть. Адрес, который пришёл раньше предложения или ответа, ждёт своего часа,
// а когда все адреса собраны, они уходят ещё раз одним письмом (23.12: прямая не вставала, если игру открывал iPhone; ранние адреса терялись).
export function pryamo(ice, poslatYashik, naPismo, naSost, naZapis = () => {}) {
  let pc = null, dc = null, bk = null, otkryt = false, ochered = Promise.resolve(), nomer = 0, est = false, rannie = [];
  let vid = { moi: {}, ego: {} }; const tip = (kto, q) => { const t = / typ (\w+)/.exec((q && q.candidate) || ''); if (t) vid[kto][t[1]] = (vid[kto][t[1]] || 0) + 1; }; // виды адресов без самих адресов: по журналу видно, почему прямая не прошла
  const nash = n => n == null || (n | 0) === nomer; // письмо этого знакомства; без номера пишет игра до 23.12
  const sost = v => { if (otkryt !== v) { otkryt = v; naSost(v); } };
  const zakryt = () => { sost(false); try { dc && dc.close(); } catch (_) {} try { pc && pc.close(); } catch (_) {} pc = dc = bk = null; est = false; };
  const novyj = n => { zakryt(); nomer = n; vid = { moi: {}, ego: {} }; const p = pc = new RTCPeerConnection({ iceServers: ice }), moi = []; let zhdu = 0; const vsem = () => { clearTimeout(zhdu); if (pc === p && moi.length) poslatYashik({ t: 'rtc', n, vse: moi }); };
    p.onicecandidate = e => { if (pc !== p) return; if (e.candidate) { const q = e.candidate.toJSON(); moi.push(q); tip('moi', q); poslatYashik({ t: 'rtc', n, ice: q }); clearTimeout(zhdu); zhdu = setTimeout(vsem, 1200); } else vsem(); }; // конец сбора телефон может объявить поздно: общее письмо уходит, когда 1,2 с нет новых адресов
    p.onconnectionstatechange = () => { if (pc !== p) return; naZapis(`прямая ${p.connectionState}, адреса мои ${JSON.stringify(vid.moi)}, его ${JSON.stringify(vid.ego)}`); if (p.connectionState === 'failed' || p.connectionState === 'closed') zakryt(); };
    return p; };
  const slushat = d => { d.onmessage = e => { try { naPismo(razbor(e.data)); } catch (_) {} }; };
  const kanal = d => { if (d.label === 'bystryj') { bk = d; return slushat(d); } dc = d; d.onopen = () => { if (dc === d) sost(true); }; d.onclose = () => { if (dc === d) sost(false); };
    slushat(d); };
  const shag = f => { ochered = ochered.then(f).catch(e => naZapis('прямая, сбой знакомства: ' + (e && e.name))); };
  const adres = async q => { tip('ego', q); try { await pc.addIceCandidate(q); } catch (_) {} }; // один негодный адрес не мешает остальным
  const opisanie = async (p, sdp) => { await p.setRemoteDescription(sdp); est = true; const r = rannie.filter(q => nash(q.n)); rannie = []; for (const q of r) await adres(q.ice); };
  const pozvat = () => shag(async () => { const p = novyj(Math.floor(Math.random() * 1e9) + 1); kanal(p.createDataChannel('neon', { ordered: true })); kanal(p.createDataChannel('bystryj', { ordered: false, maxRetransmits: 0 }));
    await p.setLocalDescription(await p.createOffer()); poslatYashik({ t: 'rtc', n: nomer, sdp: p.localDescription.toJSON() }); });
  return {
    pozvat, poprosit() { zakryt(); poslatYashik({ t: 'rtc', zovi: 1 }); }, // просим друга начать самому
    pismo(m) { if (m.zovi) return pozvat(); shag(async () => {
      if (m.sdp && m.sdp.type === 'offer') { const p = novyj(m.n | 0); p.ondatachannel = e => { if (pc === p) kanal(e.channel); }; await opisanie(p, m.sdp);
        await p.setLocalDescription(await p.createAnswer()); poslatYashik({ t: 'rtc', n: nomer, sdp: p.localDescription.toJSON() }); }
      else if (m.sdp) { if (pc && nash(m.n)) await opisanie(pc, m.sdp); }
      else for (const q of m.vse || [m.ice]) { if (!q) continue; if (pc && est && nash(m.n)) await adres(q); else rannie = [...rannie.slice(-40), { n: m.n, ice: q }]; } }); },
    poslat(o) { if (!otkryt || !dc || dc.readyState !== 'open') return false; try { dc.send(JSON.stringify(o)); return true; } catch (_) { return false; } },
    bystro(o) { if (!otkryt || !bk || bk.readyState !== 'open') return false; try { bk.send(JSON.stringify(o)); return true; } catch (_) { return false; } }, // письмо может пропасть: в нём только то, что повторит следующее
    otkryt: () => otkryt, bystryj: () => otkryt && !!bk && bk.readyState === 'open', zakryt,
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['8083b65'] = 1;
