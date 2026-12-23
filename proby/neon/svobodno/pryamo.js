// Прямая связь двух телефонов (WebRTC, канал данных). Знакомятся через почтовый ящик: предложение, ответ и адреса
// идут письмами { t: 'rtc' }. Дальше письма партии идут напрямую — без круга через ящик. Прямая не прошла или оборвалась —
// письма снова идут через ящик (он не закрывается). Адреса STUN — neon.json, onlajn.ice.
// Каналов два (АРИЗ design/neon_svobodno/duel_sport_2312/ariz_bystryj_kanal.md). Надёжный ничего не теряет, но одно потерянное
// письмо держит все следующие до повтора: ход приходит рывком. Быстрый не ждёт потерянного: свежие ходы лежат в каждом его письме.
import { razbor } from './svyaz.js';
export function pryamo(ice, poslatYashik, naPismo, naSost, naZapis = () => {}) {
  let pc = null, dc = null, bk = null, otkryt = false, ochered = Promise.resolve();
  const sost = v => { if (otkryt !== v) { otkryt = v; naSost(v); } };
  let vid = { moi: {}, ego: {} }; const tip = (kto, q) => { const t = / typ (\w+)/.exec((q && q.candidate) || ''); if (t) vid[kto][t[1]] = (vid[kto][t[1]] || 0) + 1; }; // виды адресов без самих адресов: по журналу видно, почему прямая не прошла (23.12 игра шла через сервер, 0,5–0,9 с)
  const zakryt = () => { sost(false); try { dc && dc.close(); } catch (_) {} try { pc && pc.close(); } catch (_) {} pc = dc = bk = null; };
  const novyj = () => { zakryt(); vid = { moi: {}, ego: {} }; const p = pc = new RTCPeerConnection({ iceServers: ice });
    p.onicecandidate = e => { if (e.candidate && pc === p) tip('moi', e.candidate); if (e.candidate && pc === p) poslatYashik({ t: 'rtc', ice: e.candidate.toJSON() }); };
    p.onconnectionstatechange = () => { if (pc === p) naZapis(`прямая: ${p.connectionState}, адреса мои ${JSON.stringify(vid.moi)}, его ${JSON.stringify(vid.ego)}`); if (pc === p && (p.connectionState === 'failed' || p.connectionState === 'closed')) zakryt(); };
    return p; };
  const slushat = d => { d.onmessage = e => { try { naPismo(razbor(e.data)); } catch (_) {} }; };
  const kanal = d => { if (d.label === 'bystryj') { bk = d; return slushat(d); } dc = d; d.onopen = () => { if (dc === d) sost(true); }; d.onclose = () => { if (dc === d) sost(false); };
    slushat(d); };
  const shag = f => { ochered = ochered.then(f).catch(() => {}); }; // письма знакомства по порядку: адрес не раньше ответа
  return {
    pozvat() { shag(async () => { const p = novyj(); kanal(p.createDataChannel('neon', { ordered: true })); kanal(p.createDataChannel('bystryj', { ordered: false, maxRetransmits: 0 }));
      await p.setLocalDescription(await p.createOffer()); poslatYashik({ t: 'rtc', sdp: p.localDescription.toJSON() }); }); },
    pismo(m) { shag(async () => {
      if (m.sdp && m.sdp.type === 'offer') { const p = novyj(); p.ondatachannel = e => { if (pc === p) kanal(e.channel); }; await p.setRemoteDescription(m.sdp);
        await p.setLocalDescription(await p.createAnswer()); poslatYashik({ t: 'rtc', sdp: p.localDescription.toJSON() }); }
      else if (m.sdp && pc) await pc.setRemoteDescription(m.sdp);
      else if (m.ice && pc) tip('ego', m.ice), await pc.addIceCandidate(m.ice); }); },
    poslat(o) { if (!otkryt || !dc || dc.readyState !== 'open') return false; try { dc.send(JSON.stringify(o)); return true; } catch (_) { return false; } },
    bystro(o) { if (!otkryt || !bk || bk.readyState !== 'open') return false; try { bk.send(JSON.stringify(o)); return true; } catch (_) { return false; } }, // письмо может пропасть: в нём только то, что повторит следующее
    otkryt: () => otkryt, bystryj: () => otkryt && !!bk && bk.readyState === 'open', zakryt,
  };
}
