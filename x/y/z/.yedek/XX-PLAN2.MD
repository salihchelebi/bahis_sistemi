# XX-PLAN2 — Dosya Başlık Açıklamaları ve Otomasyon Planı

## AMACI (10 Cümle)

1) Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
2) Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
3) Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
4) İş akışı 5 dosyalık bloklar halinde ilerleyecek ve her blok sonunda test/log üretilecektir.
5) Başarısız testlerde strateji sırası uygulanacak, “kritik” durumlar işaretlenecektir.
6) Süreç idempotent işletilecek, tekrar çalıştırmalarda kopya açıklama engellenecektir.
7) Değişiklikler şeffaflaşması için dosya-bazlı listeler korunacak, eksiltme yapılmayacaktır.
8) QA özeti ve delil logları her faz sonunda güncellenecektir.
9) Otomasyon kesintisiz çalışacak, manuel onay gerekmeyecektir.
10) Nihai durumda tüm proje dosyaları standart açıklama bloğuna sahip olacak ve denetlenebilir bir test izi bulunacaktır.

## NASIL YAPILACAK — Operasyon Talimatları

- Format:
  - Her dosya: en üste 35 kelimelik tek cümle + 25 madde (5 satır x 5 madde).
  - Etiket yapısı örneği: [ID:], [ROLE:], [INPUT]/[OUTPUT], [MODEL]/[PARSER]/[RENDER], [QA]/[LOG]/[METRIC], vb.
- Akış:
  - 5 dosyalık bloklar halinde ilerle.
  - Her blok sonunda testleri koş: TP1, TP2, TP3 (+ smoke varsa).
  - Log ve QA: C:\codes\bahis\logs altına; XX-aiai-yapilanlar.md güncelle.
- Hata Stratejisi:
  - Sıra: cache temizleme → parametre varyasyonu → alternatif modül → veri küçültme → fallback (en fazla 3 deneme).
- İdempotentlik:
  - Aynı dosyaya tekrar çalıştırmada ikinci bir açıklama bloğu eklenmemeli.

---

## Faz-1: C:\codes\bahis\futbol\js — 5’li Gruplar (Toplam 46 dosya)

Her dosya için yapılacak: En üste 35 kelimelik cümle + 25 madde (5x5) açıklama bloğu ekle; mevcut kodu değiştirme.

- Blok-1 (AKTIF)

  - [X] _efutbol_script_tmp.js
  - [X] app.js
  - [X] birinciyariciftesans.js
  - [X] birinciyarigol.js
  - [X] birinciyarikorneraraligi.js

  - Uygulanacak Adımlar:
    1) Açıklama bloğu eklendi (idempotent).
    2) TP1–TP3 testleri çalıştırılacak (runner: test:2121).
    3) logs/run-tests.log ve QA-SUMMARY.json güncellenecek.
    4) Başarısızlıkta 3 denemelik strateji sırası uygulanacak.
    5) XX-aiai-yapilanlar.md dosyasına DELİL kaydı yazılacak.
- Blok-2

  - [X] ciftesans.js
  - [X] Deplasman_Korner_Alt_us.js
  - [X] deplasmangol.js
  - [X] DeplasmanHerikiYariyidaKazanir.js
  - [X] eFootball.browser.js
- Blok-3

  - [X] eFootball.js
  - [X] encokgololacakyari.js
  - [X] encokkorner.js
  - [X] Ev_Sahibi_Korner_Alt_us.js
  - [X] EvDepGolYemedenKazanir.js
- Blok-4

  - [X] evsahibigol.js
  - [X] EvSahibiHerİkiYariyidaKazanir.js
  - [X] handikap.js
  - [X] HangiTakimKacFarklaKazanir.js
  - [X] hangiyariencokornerolacak.js
- Blok-5

  - [X] IlkYariMacSonucu.js
  - [X] ikinciyarisonucu.js
  - [X] ilkYari_Mac_Skoru.js
  - [X] joker.js
  - [X] karsilikligol.js
- Blok-6

  - [X] Macingerikalaninikimkazanir.js
  - [X] macsonucu.js
  - [X] MacSonucuVeKarsilikliGol.js
  - [X] modelMod.js
  - [X] normalizeMod.js
- Blok-7

  - [X] opportunity_engine.js
  - [X] orchestrator.js
  - [X] OyuncuGolAtar.js
  - [X] OyuncuIlkGoluAtar.js
  - [X] parseMod.js
- Blok-8

  - [X] regex_test.js
  - [X] sampleData.js
  - [X] sd.js
  - [X] smart_filter.js
  - [X] test_full_pipeline.js
- Blok-9

  - [X] test_implied_mu.js
  - [X] test_run.js
  - [X] toplamgol.js
  - [X] ToplamKornerAraligi.js
  - [X] xbutonlar.js
- Blok-10

  - [X] xtablolala.js

---

## Notlar

- Her blok tamamlandığında bir sonraki bloğa otomatik geç.
- Tüm değişiklikler geri alınabilir olmalı; commit öncesi testler zorunlu.
