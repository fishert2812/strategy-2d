#!/usr/bin/env python3
# Собирает книгу доводки (блоки из списка BLOKI) одной страницей для телефона: proby/neon/dovodka/index.html (адрес /neon/dovodka/).
# Запуск из корня: python3 design/kniga_dovodki/sobrat_stranicu.py
import re, html, os, shutil
SRC = 'design/kniga_dovodki'; OUT = 'proby/neon/dovodka'
def stroka(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'!\[([^\]]*)\]\(([^)]+)\)', lambda m: f'<a href="{os.path.basename(m.group(2))}"><img src="{os.path.basename(m.group(2))}" alt="{m.group(1)}"></a><small>Коснись картинки, чтобы открыть крупно.</small>', t)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'(?<![\w*])\*([^*\n]+)\*(?![\w*])', r'<i>\1</i>', t)
    return t
def md(text):
    out, L, i = [], text.split('\n'), 0
    while i < len(L):
        s = L[i]
        if not s.strip(): i += 1; continue
        m = re.match(r'(#{1,4}) (.*)', s)
        if m: n = len(m.group(1)); out.append(f'<h{n}>{stroka(m.group(2))}</h{n}>'); i += 1; continue
        if s.strip() == '---': out.append('<hr>'); i += 1; continue
        if s.startswith('|'):
            rows = []
            while i < len(L) and L[i].startswith('|'): rows.append([c.strip() for c in L[i].strip().strip('|').split('|')]); i += 1
            h = '<div class="tb"><table><tr>' + ''.join(f'<th>{stroka(c)}</th>' for c in rows[0]) + '</tr>'
            for r in rows[2:]: h += '<tr>' + ''.join(f'<td>{stroka(c)}</td>' for c in r) + '</tr>'
            out.append(h + '</table></div>'); continue
        if s.startswith('> '): out.append(f'<blockquote>{stroka(s[2:])}</blockquote>'); i += 1; continue
        m = re.match(r'(\s*)(\d+\.|-) (.*)', s)
        if m:
            tag = 'ol' if m.group(2)[0].isdigit() else 'ul'; items = []
            while i < len(L) and re.match(r'\s*(\d+\.|-) ', L[i]):
                q = re.match(r'(\s*)(\d+\.|-) (.*)', L[i]); items.append(('<li class="v">' if len(q.group(1)) >= 2 else '<li>') + stroka(q.group(3)) + '</li>'); i += 1
            out.append(f'<{tag}>' + ''.join(items) + f'</{tag}>'); continue
        out.append(f'<p>{stroka(s)}</p>'); i += 1
    return '\n'.join(out)
CSS = '''body{margin:0;background:#0b0b18;color:#e8e8f4;font:17px/1.5 -apple-system,system-ui,sans-serif;-webkit-text-size-adjust:100%}
main{max-width:720px;margin:0 auto;padding:16px 16px 80px}h1{font-size:26px;line-height:1.2;margin:28px 0 12px;color:#fff}h2{font-size:21px;margin:32px 0 10px;color:#5fe0ff}h3{font-size:18px;margin:24px 0 8px;color:#ffd75a}
img{max-width:100%;height:auto;border-radius:10px;display:block;margin:10px 0}.tb{overflow-x:auto;margin:12px -16px;padding:0 16px}table{border-collapse:collapse;font-size:14px;min-width:100%}
th,td{border:1px solid #2c2c4a;padding:6px 8px;vertical-align:top;text-align:left;min-width:90px}th{background:#17172c}th:first-child,td:first-child{min-width:26px}code{background:#1c1c34;padding:1px 5px;border-radius:5px;font-size:.85em;word-break:break-word}
blockquote{border-left:3px solid #ff4d94;margin:12px 0;padding:4px 12px;color:#c9c9e0}hr{border:0;border-top:1px solid #2c2c4a;margin:28px 0}li{margin:5px 0}li.v{margin-left:18px}ol,ul{padding-left:24px}
nav{position:sticky;top:0;background:#0b0b18ee;padding:10px 16px;border-bottom:1px solid #2c2c4a;font-size:15px}nav{white-space:nowrap;overflow-x:auto}nav a{color:#5fe0ff;margin-right:16px;text-decoration:none}section{scroll-margin-top:52px}h2[id]{scroll-margin-top:52px}.kn{background:#12122a;border:1px solid #2c2c4a;border-radius:12px;padding:4px 14px;margin:16px 0}'''
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(SRC + '/kadry'):
    if f.endswith('.jpg'): shutil.copy(f'{SRC}/kadry/{f}', f'{OUT}/{f}')
BLOKI = [('blok3', 'Блок 3', '03_strazhi_i_serdce.md'), ('blok2', 'Блок 2', '02_pervye_pyat_minut.md'), ('blok1', 'Блок 1', '01_put_po_bloku.md'), ('blok7', 'Станок', '07_stanok_urovnej.md')]  # первым идёт блок, который ждёт слова Романа
vhod = open(f'{SRC}/00_kniga.md').read(); nav, telo = '', ''
for kl, imya, fajl in BLOKI:
    h = md(open(f'{SRC}/{fajl}').read()); h = re.sub(r'<h2>(\d+\. Развилки[^<]*)</h2>', rf'<h2 id="razv_{kl}">\1</h2>', h, count=1)
    if kl == BLOKI[0][0]: h = h.replace('<h2>Для Романа</h2>', '<h2 id="dlya_romana">Для Романа</h2>')
    nav += f'<a href="#{kl}">{imya}</a>'; telo += f'<section id="{kl}">{h}</section><hr>'
page = f'''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Книга доводки «Неона»</title><style>{CSS}</style></head><body>
<nav>{nav}<a href="#dlya_romana">Для Романа</a><a href="#vhod">О книге</a></nav><main>
{telo}<section id="vhod" class="kn">{md(vhod)}</section></main></body></html>'''
open(f'{OUT}/index.html', 'w').write(page)
print('страница:', OUT + '/index.html', len(page), 'знаков, блоков', len(BLOKI))
