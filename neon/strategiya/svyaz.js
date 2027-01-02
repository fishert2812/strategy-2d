// Архивная копия: связи нет (tools/web/arhiv_bez_seti.sh). Живая игра — ../svobodno/
const net = (a, b, c, d, naSost) => { setTimeout(() => naSost && naSost('net'), 50); return { poslat: () => false, steret() {}, gotov: () => false, zakryt() {} }; };
export const svyaz = net, vkladki = net;
export const razbor = () => null; // копии с 24.12 берут из svyaz.js и её; писем нет, разбирать нечего
