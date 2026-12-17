# Nota Defteri

Türk müziği (makam, koma) nota yazım ve öğrenme programı. Tarayıcıda çalışır; derlenince **tek bir HTML dosyası** çıkar.

## Hızlı başlangıç
```
python3 build.py --check      # parçalar tamam mı
python3 build.py              # dist/index.html üretir  (kendi sitenize koyulacak dosya)
python3 build.py --publish    # ayrıca dist/artifact.html (Claude'da yayın biçimi)
NODE_PATH=$(npm root -g) node tests/smoke.js   # duman testi (Playwright gerekir)
```
`dist/index.html` bir web sunucusuna ya da klasöre konup açılabilir. Kurulum gerektirmez.

## Klasörler
| Klasör | İçerik |
|---|---|
| `src/html/` | sayfa iskeleti ve görünümler (`20_gorunum_*.html`: Yazım, Kütüphane, Makam, Usul, Hoca, Dersler, Akort, Egzersiz) |
| `src/css/` | stiller (sıralı; sıra önemlidir) |
| `src/js/` | program kodu (hepsi aynı kapanışın içindedir; parçalar art arda eklenir) |
| `src/data/` | büyük veri: kanun ses örnekleri, usul ses örnekleri (base64) |
| `src/manifest.json` | **parçaların birleşme sırası**. Yeni parça eklenirse buraya yazılır |
| `changelog/` | her değişiklik ayrı dosya (çakışmayı önlemek için) |
| `VERSION` | taban sürüm numarası (yalnızca birleştiren değiştirir) |
| `tools/` | `merge.py` (birleştirme), `kayit.py` (kayıt ekle), `surum_cikar.py` (sürüm) |
| `tests/` | duman testi ve örnek eser |
| `dist/` | derleme çıktısı (git'e girmez) |

Ayrıntılı çalışma düzeni için `GELISTIRICI_REHBERI.md` dosyasına bakın.
