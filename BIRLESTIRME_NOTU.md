# Birleştirme notu — 2026-12-24.1
Taban: 2026-12-23.9 (degisen_dosyalar_2026-12-23_9.zip). Başka değişiklik eklendiyse sürüm numarasını ana geliştirici yeniden verir.

## Ne eklendi (Kütüphane)
- Kendi eserlerinde "Düzenle": eser adı, besteci, form, not (en çok 300 harf). Aynı makamda aynı adlı eser varsa uyarır.
- Sık kullanılanlar: eser kartında ☆/★ düğmesi; "Yalnız sık kullanılanlar" kutusu; "Sık kullanılanlar önce" sıralaması.
- Arama artık notun içinde de arar.
- Yeni eser alanları: `note` (metin), `fav` (1). Eserle birlikte kaydedilir; mevcut bulut kaydı (durum tablosu, "lib") aynı kalır, SQL gerekmez.

## DÜZELTME (önemli): görünmeyen satırlar
`p.note` sınıfı uygulamada yardım (ⓘ) kapalıyken gizli (03_ozellik_nota_sekli_seci.css: `p.lead,p.note,.hlp{display:none}`). Daha önce teslim ettiğim sonuç sayısı satırı ("N eser") ve Makam ekleme formundaki durum/hata iletisi `p.note` olduğu için kullanıcıya görünmüyordu. Bu pakette üçü de `div.note` yapıldı (görünür).
Not: 04_EXK_renderLib.js'te `st=el("p","note","")` (Donanımı elle düzenle bölümündeki durum satırı, ~225. satır) da aynı nedenle gizli olabilir; bu satır benim değil, dokunmadım — kontrol edin.

## Dosyalar
- YENİ  src/js/21_ozellik_kutuphane_duzenle.js
- DEĞİŞTİ src/js/04_EXK_renderLib.js (2 küçük yer: renderLib'de libItemExtra çağrısı; makam formu iletisi p→div)
- DEĞİŞTİ src/js/05_TBL_exportWorks.js (1 yer: libSave kaydı `fav` ve `note` alanlarını korur)
- DEĞİŞTİ src/js/20_ozellik_kutuphane_arama.js (yıldız süzgeci, "Sık kullanılanlar önce", notta arama, sayı satırı görünür)
- DEĞİŞTİ src/manifest.json (21_ dosyası 20_ozellik_kutuphane_arama.js'ten sonra), VERSION, YENİ changelog/2026-12-24.1_zzzz_surum.txt

## Uygulama
`git apply --check birlestirme.patch` sonra `git apply birlestirme.patch` (2026-12-23.9 üzerinde temiz uygulandığı kontrol edildi), ya da zipteki dosyaları aynı yollara kopyalayın (04, 05 ve 20'de başka değişiklik yoksa).

## Test (tarayıcıda)
Yıldız ekleme/çıkarma, yalnız yıldızlılar, yıldızlılar önce sıralama, düzenleme (kaydet, vazgeç, boş ad, aynı ad uyarısı), notun listede görünmesi ve notta arama, Yazım'dan yeniden kaydedince not ve yıldızın korunması. Tam depo derlemesi bende yok (eksik dosyalar); kod, kütüphane bölümü aynı olan tek dosyalı 2026-12-15.2 tabanında denendi.
## Bilinen sınır
SymbTr/örnek eser ("İlim İlim Bilmektir", yerleşik) düzenlenemez ve yıldızlanamaz; yalnızca kendi eserleriniz.
