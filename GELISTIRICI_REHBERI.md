# Nota Defteri · Geliştirici Rehberi (birden çok hesap/kişi)

Bu rehber, projeyi **aynı anda birden çok Claude hesabı ya da kişi** geliştirirken karışıklığı önlemek içindir.

## 1. Çalışma düzeni (git yoksa: zip ile)
1. **Tek doğru kaynak** "ana klasör"dür. Bir kişi/hesap (birleştiren) onu tutar. Güncel hali `VERSION` dosyasındaki sürümdür.
2. Her geliştiriciye **ana klasörün zip'i** verilir. Zip'in adı sürümü taşır: `nota-defteri_2026-12-18.5.zip`.
3. Geliştirici yalnızca kendi işiyle ilgili dosyaları değiştirir, **tüm klasörü zip'leyip** geri gönderir. Zip adında kendi adı ve konu olur: `nota-defteri_2026-12-18.5_hesapA_yay.zip`.
4. Birleştiren, her gelen zip'i **kendi başlangıç sürümüne (taban)** göre birleştirir (bölüm 3). Birden çok zip varsa **sırayla** birleştirir; her birleştirmeden sonra testi çalıştırır.
5. Birleştirmeden sonra `tools/surum_cikar.py` ile yeni sürüm numarası verilir, yeni zip dağıtılır. Eski sürümden devam eden geliştirici bunu birleştirmede çözer; **taban numarası zip adında yazdığı için** doğru tabana göre birleştirilir.

GitHub'a geçildiğinde aynı düzen: her hesap ayrı dalda (branch) çalışır, birleştiren çekme isteklerini (pull request) birleştirir. `tools/merge.py` yerine git kullanılır.

## 2. Kurallar (herkes için)
- **Dosyaları yeniden biçimlendirmeyin.** Yalnızca gereken satırı değiştirin; aksi halde birleştirme çakışır.
- **Aynı dosyada çalışmayın:** İş bölümü yaparken dosya sahipliği belirleyin (bölüm 4). Çakışma çoğu zaman iki kişinin aynı dosyada aynı yeri değiştirmesinden çıkar.
- **Değiştirmeyin:** HTML `id`'leri, localStorage anahtarları (`nd-...`), ders kimlikleri, usul adları, veritabanı yolları (`progress`, `assign`), nota alanı adları (`n k d p tr t w wh r bl rs re bm be nb lb lj wf fe stc nf sy dy ...`). Eskiye uyum bozulur.
- **Nota alanı eklerseniz:** `valid()` içine kabul kuralını, kopyalama/aktarma yerlerine (`z.alan=o.alan`) taşımayı ve temizleme kuralını ekleyin; rehberdeki alan listesini güncelleyin.
- Her özelliği `/* ==[ÖZELLİK: ad · kişi]== */ ... /* ==[/ÖZELLİK: ad]== */` işaretleri arasına alın.
- `alert`, `confirm`, `prompt` kullanmayın (yayınlanan sayfada çalışmaz). İki dokunuşlu onay için `ndArm(düğme, mesaj)` kullanın.
- Bulut yoksa (`window.claude` tanımsız) uygulama yerel modda çalışmalı. Yeni kaydetme/indirme kodunda `saveViaDl` ve `exportWorks` örneğindeki gibi iki yolu da destekleyin.
- Öğrenci verisini kaydeden her yeni kod, kullanıcıya özel yolda (`progress/{self}`) tutmalı; başka kullanıcının verisine erişmemeli.
- Her değişiklikte **kayıt ekleyin:** `python3 tools/kayit.py "hesapA" "konu" "ne değişti"`. (Sürüm numarasına ve `VERSION` dosyasına dokunmayın.)
- Teslim etmeden önce: `python3 build.py --check && python3 build.py && node tests/smoke.js` hepsi geçmeli.

## 3. Birleştirme (birleştiren kişi)
```
unzip nota-defteri_<taban>.zip -d taban        # geliştiricinin başladığı sürüm
unzip nota-defteri_<ana>.zip   -d benim        # şu anki ana sürüm
unzip nota-defteri_<taban>_hesapA_yay.zip -d gelen
python3 benim/tools/merge.py taban benim gelen sonuc
cd sonuc && python3 build.py --check && python3 build.py && NODE_PATH=$(npm root -g) node tests/smoke.js
```
- Çakışma çıkarsa `merge.py` hangi dosyayı söyler; dosyada `<<<<<<<` işaretlerini elle çözün.
- Sonuç iyiyse `python3 tools/surum_cikar.py YYYY-AA-GG.N "birleşenler"` yapıp yeni zip'i dağıtın.
- Birleşen parçayı mutlaka telefonda ve bilgisayarda elle deneyin (ses, mikrofon, dokunma duman testinde yok).

## 4. Dosya sahipliği (öneri; iş bölerken kullanın)
| Alan | Dosyalar (içindeki ana işlevler) |
|---|---|
| Nota modeli, geçerlilik, süre | `src/js/01_*` (`valid`, `dur`, `fitVal`, `ak`) |
| Nota çizimi ve ölçü düzeni | `src/js/02_*` (`layout`, `draw`, `beams`, `headSvg`, `nat`) |
| Düzenleme, seçim, ekleme, geri al | `src/js/03_*` (`addAt`, `commit`, `selTap`, `selDelete`), `src/html/20_gorunum_yazim.html` |
| Egzersiz | `src/js/04_*` başı (`loadEx`, `renderEx`), `src/html/27_gorunum_egzersiz.html` |
| Kütüphane, içe/dışa aktarma | `src/js/04_*` sonu, `05_*`, `06_*` başı (`renderLib`, `symConvert`, `xmlConvert`, `exportWorks`, `importJson`), `src/html/21_gorunum_kutuphane.html` |
| Çalma sesi, kanun, ahenk | `src/js/06_*` (`plFreq`, `plKanun`), `07`/`08_*` (`plNote`, `plPlay`), `src/data/07_veri_KANS.js` |
| Mikrofon ve kayıttan nota | `src/js/08_*` sonu, `09_*` başı (`micStart`, `auBuild`, `auRun`) |
| Yakınlaştırma, yazdırma, PDF | `src/js/09_*`, `10_*` (`buildPrint`, `pdfBuild`, `saveViaDl`) |
| Usul ve kudüm sesi | `src/js/11–13_*`, `src/data/14_veri_usDef.js`, `src/html/23_gorunum_usul.html` |
| Dersler, test (quiz), kudüm dersi | `src/js/15_*`, `16_*` (`lsHome`, `lsOpen`, `lsExplore`, `qzBuild`), `src/html/25_gorunum_dersler.html` |
| Öğretmen/öğrenci katmanı | `src/js/17_*` başı (`clInit`, `clPush`, `hcRender`), `src/html/24_gorunum_hoca.html` |
| Akort aygıtı (ney, 53 koma perde adları, perde tablosu) | `src/js/17_*` (yalnız `tnDetect`), `18_*` (`tn…`), `src/html/26_gorunum_akort.html`, `src/css/05_ozellik_akort_cihazi.css` |

Dosya numaraları kodun uzunluğuna göre yeniden bölündüğünde kayabilir; güncel durum için `src/manifest.json`'a bakın.

## 5. Yeni parça eklemek
`src/js/` ya da `src/css/` altına dosya koyup `src/manifest.json` içine **doğru sıraya** yazın. JavaScript parçaları art arda eklenip aynı kapanışın içinde çalışır; bir parça yarım ifade ile bitmemeli. Sıra önemlidir: sonraki parça öncekinde tanımlı işlevleri kullanabilir.

## 6. Bilinen sınırlar
- Bulut özellikleri (öğretmen/öğrenci, ilerleme, ödev) yalnızca Claude'da yayınlanan sayfada çalışır. Kendi sitede çalışması için veritabanı katmanı (örn. Supabase) yazılmalıdır.
- Telefonda dokunma, ses ve mikrofon otomatik testte denenmemiştir.
- Sesler ve kitaplardan alınan usul içerikleri için lisans/telif denetimi yapılmalıdır; herkese açık yayından önce kontrol edin.
