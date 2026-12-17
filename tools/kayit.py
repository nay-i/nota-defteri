#!/usr/bin/env python3
"""Değişiklik kaydı ekler (her kayıt ayrı dosya olduğu için iki kişi aynı anda eklese çakışmaz).
Kullanım: python3 tools/kayit.py "kişi/hesap" "konu" "ne değişti, hangi nota alanı / kayıt anahtarı eklendi"
"""
import sys, os, datetime, re
if len(sys.argv) != 4: print(__doc__); sys.exit(2)
kisi, konu, acik = sys.argv[1:]
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'changelog')
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower().replace('ı','i').replace('ş','s').replace('ğ','g').replace('ü','u').replace('ö','o').replace('ç','c')).strip('-')
ad = '%s_%s_%s.txt' % (datetime.date.today().isoformat(), slug(kisi), slug(konu))
open(os.path.join(R, ad), 'w', encoding='utf-8').write('- [%s · %s] %s\n' % (kisi, konu, acik))
print('Eklendi: changelog/' + ad)
