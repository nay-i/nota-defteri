#!/usr/bin/env python3
"""Üç yönlü birleştirme: aynı tabandan ayrılmış iki proje klasörünü birleştirir.

Kullanım:
  python3 tools/merge.py TABAN_KLASORU BENIM_KLASOR DIGERI_KLASOR CIKTI_KLASORU

- Yalnızca bir tarafın değiştirdiği dosya olduğu gibi alınır.
- İki tarafın da değiştirdiği dosyalar satır bazında birleştirilir (git merge-file).
- Aynı satırlar iki tarafta da değiştiyse dosya "ÇAKIŞMA" olarak raporlanır ve içine
  <<<<<<< / ======= / >>>>>>> işaretleri bırakılır. Bu işaretleri elle çözmeden build etmeyin.
Gerekli: git (yalnızca 'git merge-file' komutu için; depo gerekmez).
"""
import os, shutil, subprocess, sys

def files(root):
    out = {}
    for d, _, fs in os.walk(root):
        if any(x in d.replace(os.sep, '/').split('/') for x in ('dist', 'node_modules', '.git')): continue
        for f in fs:
            p = os.path.join(d, f); out[os.path.relpath(p, root).replace(os.sep, '/')] = p
    return out
def same(a, b):
    return a is not None and b is not None and open(a, 'rb').read() == open(b, 'rb').read()

if len(sys.argv) != 5: print(__doc__); sys.exit(2)
base, mine, theirs, out = sys.argv[1:]
B, M, T = files(base), files(mine), files(theirs)
conf = []; n = 0
os.makedirs(out, exist_ok=True)
for rel in sorted(set(B) | set(M) | set(T)):
    b, m, t = B.get(rel), M.get(rel), T.get(rel)
    dst = os.path.join(out, rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
    if m and t and same(m, t): pick = m
    elif b is None:                       # taban yok: yeni eklenen dosya
        pick = m if t is None else (t if m is None else 'CAKISMA')
    elif m is None and t is None: continue                    # iki taraf da silmiş
    elif m is None: pick = None if same(b, t) else 'CAKISMA'  # ben sildim, diğeri değiştirdiyse çakışma
    elif t is None: pick = None if same(b, m) else 'CAKISMA'
    elif same(b, m): pick = t
    elif same(b, t): pick = m
    else: pick = 'MERGE'
    if pick is None: continue
    if pick == 'CAKISMA':
        conf.append(rel + '  (iki taraf farklı eklemiş ya da biri silip diğeri değiştirmiş)'); shutil.copyfile(m or t, dst); continue
    if pick != 'MERGE':
        shutil.copyfile(pick, dst); n += 1; continue
    r = subprocess.run(['git', 'merge-file', '-p', '--diff3', m, b, t], capture_output=True)
    open(dst, 'wb').write(r.stdout); n += 1
    if r.returncode != 0: conf.append(rel + '  (%d çakışma)' % r.returncode)
print('Birleştirilen dosya:', n)
if conf:
    print('\nÇAKIŞMA VAR — şu dosyaları elle çözün:'); [print(' -', c) for c in conf]; sys.exit(1)
print('Çakışma yok. Şimdi: cd', out, '&& python3 build.py --check && python3 build.py && node tests/smoke.js')
