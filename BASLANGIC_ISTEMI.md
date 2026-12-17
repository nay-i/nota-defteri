# Yeni bir Claude hesabına/oturumuna verilecek başlangıç metni

Aşağıdaki metni kopyalayıp zip ile birlikte verin. Köşeli parantezleri doldurun.

---
Ekteki zip, "Nota Defteri" projesinin [SÜRÜM] sürümüdür. Önce `README.md` ve `GELISTIRICI_REHBERI.md` dosyalarını oku ve kurallara uy.

Bu oturumdaki görevin: [GÖREV, örn. "Egzersiz sayfasına süre ayarı ekle"].

Çalışma kuralları:
- Yalnızca bu göreve ait dosyaları değiştir. Dosyaları yeniden biçimlendirme.
- Her özelliği `/* ==[ÖZELLİK: ad · [HESAP ADI]]== */` işaretiyle sar.
- Değiştirilmeyecek şeyler rehberde yazılı (id, localStorage anahtarı, nota alanları vb.).
- Bittiğinde: `python3 build.py --check`, `python3 build.py` ve `node tests/smoke.js` çalıştır, hepsi geçmeli. Mümkünse yeni özellik için ekran görüntüsü/denemeyle doğrula.
- `python3 tools/kayit.py "[HESAP ADI]" "konu" "ne değişti"` ile kayıt ekle. `VERSION` dosyasına dokunma.
- Teslimde **tüm klasörü zip'le** (dist hariç olabilir), adı: `nota-defteri_[SÜRÜM]_[HESAP ADI]_[konu].zip`.
- Yapamadığını ya da denemediğini açıkça yaz.
---
