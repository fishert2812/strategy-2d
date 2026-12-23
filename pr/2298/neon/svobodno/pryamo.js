// Прямая связь двух телефонов (WebRTC, канал данных). Знакомятся через почтовый ящик: предложение, ответ и адреса
// идут письмами { t: 'rtc' }. Дальше письма партии идут напрямую — без круга через ящик. Прямая не прошла или оборвалась —
// письма снова идут через ящик (он не закрывается). Адреса STUN — neon.json, onlajn.ice.
import { razbor } from './svyaz.js?b=b098e3c';
export function pryamo(ice, poslatYashik, naPismo, naSost) {
  let pc = null, dc = null, otkryt = false, ochered = Promise.resolve();
  const sost = v => { if (otkryt !== v) { otkryt = v; naSost(v); } };
  const zakryt = () => { sost(false); try { dc && dc.close(); } catch (_) {} try { pc && pc.close(); } catch (_) {} pc = dc = null; };
  const novyj = () => { zakryt(); const p = pc = new RTCPeerConnection({ iceServers: ice });
    p.onicecandidate = e => { if (e.candidate && pc === p) poslatYashik({ t: 'rtc', ice: e.candidate.toJSON() }); };
    p.onconnectionstatechange = () => { if (pc === p && (p.connectionState === 'failed' || p.connectionState === 'closed')) zakryt(); };
    return p; };
  const kanal = d => { dc = d; d.onopen = () => { if (dc === d) sost(true); }; d.onclose = () => { if (dc === d) sost(false); };
    d.onmessage = e => { try { naPismo(razbor(e.data)); } catch (_) {} }; };
  const shag = f => { ochered = ochered.then(f).catch(() => {}); }; // письма знакомства по порядку: адрес не раньше ответа
  return {
    pozvat() { shag(async () => { const p = novyj(); kanal(p.createDataChannel('neon', { ordered: true }));
      await p.setLocalDescription(await p.createOffer()); poslatYashik({ t: 'rtc', sdp: p.localDescription.toJSON() }); }); },
    pismo(m) { shag(async () => {
      if (m.sdp && m.sdp.type === 'offer') { const p = novyj(); p.ondatachannel = e => { if (pc === p) kanal(e.channel); }; await p.setRemoteDescription(m.sdp);
        await p.setLocalDescription(await p.createAnswer()); poslatYashik({ t: 'rtc', sdp: p.localDescription.toJSON() }); }
      else if (m.sdp && pc) await pc.setRemoteDescription(m.sdp);
      else if (m.ice && pc) await pc.addIceCandidate(m.ice); }); },
    poslat(o) { if (!otkryt || !dc || dc.readyState !== 'open') return false; try { dc.send(JSON.stringify(o)); return true; } catch (_) { return false; } },
    otkryt: () => otkryt, zakryt,
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['b098e3c'] = 1;
