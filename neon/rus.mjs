// Тесты и кадры ждут русские строки, а браузер теста по умолчанию английский (игра берёт язык из navigator.language, yazyk.js).
// rus(chromium).launch(…) — тот же браузер, но каждое окно по-русски, если тест сам не задал locale.
export const rus = chromium => ({ launch: async o => { const b = await chromium.launch(o), nc = b.newContext.bind(b), np = b.newPage.bind(b);
  b.newContext = q => nc({ locale: 'ru-RU', ...q }); b.newPage = q => np({ locale: 'ru-RU', ...q }); return b; } });
