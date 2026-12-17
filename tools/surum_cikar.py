#!/usr/bin/env python3
"""YALNIZCA BİRLEŞTİREN KİŞİ kullanır: yeni taban sürüm numarasını yazar ve kayıt satırı ekler.
Kullanım: python3 tools/surum_cikar.py 2026-12-19.1 "bu sürümde birleşenler"
"""
import sys, os
if len(sys.argv) != 3: print(__doc__); sys.exit(2)
yeni, ozet = sys.argv[1:]
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
eski = open(os.path.join(R, 'VERSION')).read().strip()
open(os.path.join(R, 'VERSION'), 'w').write(yeni + '\n')
# 'zzzz' öneki: aynı gün eklenen kayıtlardan sonra sıralansın
open(os.path.join(R, 'changelog', yeni + '_zzzz_surum.txt'), 'w', encoding='utf-8').write('- [%s] yeni taban sürüm: %s + %s\n' % (yeni, eski, ozet))
print('Sürüm', eski, '->', yeni)
