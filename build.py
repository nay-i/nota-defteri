#!/usr/bin/env python3
"""Nota Defteri derleyici: src/ altındaki parçaları manifest sırasıyla birleştirip tek dosya üretir.

Kullanım:
  python3 build.py             -> dist/index.html   (kendi sitenize koyulacak dosya)
  python3 build.py --publish   -> ayrıca dist/artifact.html (Claude'da yayın biçimi: <title> ile başlar)
  python3 build.py --check     -> parçalar manifestle uyumlu mu bakar
Kod dönüştürmesi yapmaz: parçalar art arda eklenir; yalnızca {{SURUM}} (VERSION dosyasından) ve {{DEGISIKLIK_KAYDI}} (changelog/*.txt) yer tutucuları doldurulur.
"""
import json, os, sys
R = os.path.dirname(os.path.abspath(__file__))
man = json.load(open(os.path.join(R, 'src', 'manifest.json'), encoding='utf-8'))
def read(p): return open(os.path.join(R, p), encoding='utf-8', newline='').read()
on_disk = set()
for d, _, fs in os.walk(os.path.join(R, 'src')):
    for f in fs:
        rel = os.path.relpath(os.path.join(d, f), R).replace(os.sep, '/')
        if rel != 'src/manifest.json': on_disk.add(rel)
missing = [m for m in man if m not in on_disk]; extra = sorted(on_disk - set(man))
if missing or extra:
    print('HATA: manifest ile dosyalar uyuşmuyor'); print(' eksik:', missing); print(' manifestte yok:', extra)
    print(' (yeni parça eklediyseniz src/manifest.json içine doğru sıraya yazın)'); sys.exit(1)
if '--check' in sys.argv: print('Tamam:', len(man), 'parça'); sys.exit(0)
out = ''.join(read(p) for p in man)
ver = open(os.path.join(R, 'VERSION'), encoding='utf-8').read().strip()
cl = sorted(f for f in os.listdir(os.path.join(R, 'changelog')) if f.endswith('.txt'))
lines = ''.join(open(os.path.join(R, 'changelog', f), encoding='utf-8', newline='').read() for f in cl)
out = out.replace('{{DEGISIKLIK_KAYDI}}', lines.rstrip('\n')).replace('{{SURUM}}', ver)
os.makedirs(os.path.join(R, 'dist'), exist_ok=True)
open(os.path.join(R, 'dist', 'index.html'), 'w', encoding='utf-8', newline='').write(out)
print('dist/index.html', len(out.encode('utf-8')), 'bayt')
import shutil
sd = os.path.join(R, 'static')
if os.path.isdir(sd):
    for f in os.listdir(sd):
        if f.endswith(('.js', '.webmanifest')):
            open(os.path.join(R, 'dist', f), 'w', encoding='utf-8', newline='').write(read('static/' + f).replace('{{SURUM}}', ver))
        else:
            shutil.copy(os.path.join(sd, f), os.path.join(R, 'dist', f))
if '--publish' in sys.argv:
    i = out.index('<title>'); o = out[i:].replace('</head>\n<body>', '', 1).rstrip()
    assert o.endswith('</html>'); o = o[:-7].rstrip(); assert o.endswith('</body>'); o = o[:-7].rstrip() + '\n'
    open(os.path.join(R, 'dist', 'artifact.html'), 'w', encoding='utf-8', newline='').write(o)
    print('dist/artifact.html', len(o.encode('utf-8')), 'bayt')
