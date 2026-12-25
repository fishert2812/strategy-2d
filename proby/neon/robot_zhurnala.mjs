// Наши роботы в журнале партий: симулятор iPhone (ios.yml) играет настоящим приложением и шлёт письма, как телефон игрока.
// Его номер начинается с «robot» (ставит CapacitorView.swift в сборке Debug). В обычном номере букв o и l нет (posylka.js → novyjId), поэтому игрок так зваться не может.
// Письма до метки (22–25.12.2026) — списком в tools/logi_roboty.json. Сводки роботов не считают; посмотреть их письма: logi_razbor.mjs <папка> --igrok <номер>.
import fs from 'node:fs';
const STARYE = new Set(JSON.parse(fs.readFileSync(new URL('../../tools/logi_roboty.json', import.meta.url), 'utf8')).nomera);
export const robot = id => String(id).startsWith('robot') || STARYE.has(id);
