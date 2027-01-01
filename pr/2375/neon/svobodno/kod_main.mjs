// Текст кода игры для тестов, которые проверяют его строки (доска design/doska.md, строка 5, шаг 5а).
// main.js режется на модули (меню, вид выстрела). Тест, читающий один main.js, после переноса куска стал бы вечно зелёным
// в проверках «такой строки нет» и красным в проверках «строка есть». Поэтому тесты читают все части разом:
// main.js первым (номера его строк сохраняются), за ним части из CHASTI. Вынес кусок main.js в новый файл — допиши файл сюда.
import { readFileSync } from 'node:fs';
export const CHASTI = ['main.js', 'obmen_viden.js', 'strazhi_vid.js', 'snimok.js'];
export const kodMain = () => CHASTI.map(f => readFileSync(new URL('./' + f, import.meta.url), 'utf8')).join('\n');
