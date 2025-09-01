# ARAYÜZ GÖREVLERİ — Sebepler ve Talimatlar (30 Madde)

Not: [x] tamam, [ ] bekliyor.

1) [x] Sebep: Sütun başlıkları yalnız JS ile enjekte ediliyordu. Talimat: ui.html içine kalıcı başlık+CSS koy; JS yedek olsun.
2) [x] Sebep: “Fırsat Kartları” eski render alanı görünüyordu. Talimat: seçici ile gizle, çakışmayı önle.
3) [x] Sebep: xbutonlar.js önbellekten eski gelebiliyordu. Talimat: ui.html’de cache-bust (v=Date.now()) ile yükle.
4) [x] Sebep: Süzme modu (#oppMode) yalnız JS ile oluşuyordu. Talimat: ui.html’e kalıcı select ekle.
5) [x] Sebep: İngilizce menü kalıntıları vardı. Talimat: dil menüsü ve EN metinleri tamamen kaldır.
6) [x] Sebep: oppSummary HTML’de yoktu. Talimat: ui.html’e kalıcı #oppSummary alanı ekle.
7) [x] Sebep: CSS sadece JS ile enjekteydi. Talimat: ui.html’e yedek (kalıcı) CSS koy.
8) [x] Sebep: Analiz sadece butondaydı. Talimat: input değişiminde throttle (300ms) ile otomatik analiz.
9) [x] Sebep: Orchestrator çıktısı özetin üstüne yazabiliyordu. Talimat: özet için #oppSummary, ham için #results kullan.
10) [x] Sebep: Risk değişiminde özet yenilenmiyordu. Talimat: change dinleyicisi bağla.
11) [x] Sebep: 5 süzme modu yoktu. Talimat: ev/guvenli/fiyat/dengeli/kesif modlarını ekle ve bağla.
12) [x] Sebep: Aynı seçim tekrarları kalıyordu. Talimat: (AnaPazar|Bahis) anahtarıyla en iyi EV’li tek kaydı tut.
13) [x] Sebep: Standart sapma tooltip’i yetersizdi. Talimat: ≥6 maddelik TR tooltip yaz.
14) [x] Sebep: Bilimsel göstergeler dağınıktı. Talimat: P%, Fair, EV% yalın cümleler.
15) [x] Sebep: EV renk skalası tutarsızdı. Talimat: 4 kademeli renk paleti (çok iyi/iyi/sınır/kötü).
16) [x] Sebep: OU/TT/Korner isimleri net değildi. Talimat: Türkçe uzun açıklamalar.
17) [x] Sebep: Responsive kırılım eksikti. Talimat: 4→2→1 grid.
18) [x] Sebep: QA/JSON/Özet ayrımı net değildi. Talimat: qaReport, results ve oppSummary’yi ayır.
19) [x] Sebep: Mesajlar EN karışıyordu. Talimat: tüm status/log’lar Türkçe.
20) [x] Sebep: Çok dilli kod kalmıştı. Talimat: xbutonlar.js’ten EN bloklarını kaldır.
21) [x] Sebep: EN kalıntıları (tooltip/label) vardı. Talimat: TR metinleri sabitle.
22) [x] Sebep: sd.js yokken input boş kalabiliyordu. Talimat: sampleData.js → inline fallback.
23) [x] Sebep: EN başlık çıkabiliyordu. Talimat: başlık “Fırsat Özeti” olarak sabit.
24) [x] Sebep: Eski “Fırsat Kartları” başlığı çakışıyordu. Talimat: seçici ile gizle.
25) [x] Sebep: Modül sırası karışıktı. Talimat: eFootball.browser.js → xbutonlar.js.
26) [x] Sebep: a11y eksikti. Talimat: role/aria-label ekle.
27) [x] Sebep: Görsel sınırlar zayıftı. Talimat: kalın border + yuvarlak köşe CSS.
28) [x] Sebep: Refresh’te yeni JS gelmiyordu. Talimat: cache-bust query.
29) [x] Sebep: oppMode değişince re-render olmuyordu. Talimat: change→reRenderLastSummary bağla.
30) [x] Sebep: oppMode dinleyicisi sadece dinamikte bağlanıyordu. Talimat: HTML ve dinamik iki durumda da bağla.

---

# Görevler (1–55)

* [x] 1.GÖREV: İngilizce dil seçeneğini ve EN metin kalıntılarını kaldır.
* [x] 2.GÖREV: Otomatik analiz (DOMContentLoaded ve input değişiminde).
* [x] 3.GÖREV: Analiz butonunda orchestrator akışı eksiksiz çalışsın.
* [x] 4.GÖREV: Sütun başlıkları sabit.
* [x] 5.GÖREV: Süzme Şekli (5 mod) ve Fırsat Özeti alanları ui.html’de kalıcı.
* [x] 6.GÖREV: xbutonlar.js cache-bust ile yükleniyor.
* [x] 7.GÖREV: EV’ye göre başlık renkleri.
* [x] 8.GÖREV: Standart Sapma tooltip’i ≥6 madde.
* [x] 9.GÖREV: Özet #oppSummary, ham #results.
* [x] 10.GÖREV: QA raporu (#qaReport) ayrı.
* [x] 11.GÖREV: 5 süzme modu aktif.
* [x] 12.GÖREV: Risk profilleri eşikleri.
* [x] 13.GÖREV: Tekrarlı seçimlerin elenmesi.
* [x] 14.GÖREV: Bilimsel göstergeler TR ve kısa.
* [x] 15.GÖREV: Standart sapma formülü ve yön.
* [x] 16.GÖREV: Türkçe bahis adları.
* [x] 17.GÖREV: Responsive grid.
* [x] 18.GÖREV: Hatalar TR status/log’a.
* [x] 19.GÖREV: Otomatik örnek veri doldurma.
* [x] 20.GÖREV: input event dispatch.
* [x] 21.GÖREV: HTML’de yedek CSS var.
* [x] 22.GÖREV: Modül sırası sabit.
* [x] 23.GÖREV: oppControls yoksa JS oluşturur.
* [x] 24.GÖREV: accepted > enriched önceliği.
* [x] 25.GÖREV: Mantıksız metrik guard’ları.
* [x] 26.GÖREV: Copy/Convert/Load Sample çalışır.
* [x] 27.GÖREV: Console → localStorage (debug).
* [x] 28.GÖREV: EN metin temizliği tamam.
* [x] 29.GÖREV: oppSummary → qaReport → results sırası.
* [x] 30.GÖREV: oppControls hizalaması.
* [x] 31.GÖREV: Throttle ile otomatik analiz.
* [x] 32.GÖREV: İlk açılışta otomatik analiz.
* [x] 33.GÖREV: Inline fallback metni.
* [x] 34.GÖREV: Pazar başlığı patern eşleme.
* [x] 35.GÖREV: OU/TT/Korner uzun adları.
* [x] 36.GÖREV: try/catch korumaları.
* [x] 37.GÖREV: Dinamik script + cache-bust.
* [x] 38.GÖREV: YÖNETİM/DEBUG sekmesi opsiyonel.
* [x] 39.GÖREV: Statik CSS ile ilk yükte görünürlük.
* [x] 40.GÖREV: xbutonlar.js TR-only.
* [x] 41.GÖREV: Renk paleti aktif.
* [x] 42.GÖREV: Dil menüsü kalıntıları temiz.
* [x] 43.GÖREV: Import yolları göreli/sabit.
* [x] 44.GÖREV: “Fırsat Özeti” h3/başlık sabit.
* [x] 45.GÖREV: aria-label/role öznitelikleri verildi.
* [x] 46.GÖREV: accepted yoksa enriched düzleştir.
* [x] 47.GÖREV: (AnaPazar|Bahis) benzersizleştir.
* [x] 48.GÖREV: Risk/mod değişince re-render.
* [x] 49.GÖREV: CSS tek kez enjekte.
* [x] 50.GÖREV: Türkçe status/log.
* [x] 51.GÖREV: Süzme Şekli select’i title/tooltip.
* [x] 52.GÖREV: status/log görsel ayrışma.
* [x] 53.GÖREV: erişilebilirlik (aria-*).
* [x] 54.GÖREV: EN örnek metinler temizlendi.
* [x] 55.GÖREV: Tek refresh ile yeni JS/CSS etkili.

# UI Test Planı (manuel)

- [x] “Süzme Şekli” ve “Fırsat Özeti” başlığı görünüyor.
- [x] Sütun başlıkları ve çizgiler net; kartlar yuvarlak köşeli.
- [x] Legacy “Fırsat Kartları” görünmüyor.
- [x] Risk/süzme değişince anında yeniden sıralama.
- [x] Açılışta (odds doluysa) 300ms sonra otomatik analiz.
- [x] Network: futbol/js/xbutonlar.js?v=TIMESTAMP görünüyor.
- [x] Konsol: “[UI TEST] OK …” satırları çoğunlukla OK.

# Durum

- Tamamlananlar: 1–55 (UI tarafı).
- Bekleyenler: Yok.

Not: Önceki listede 15’ten başlanmış görünmesi, ilk 14 maddenin açıklama metni olarak parçalı yazılmasından kaynaklıydı. Bu sürümde 1–14 görevleri de açık ve işaretli olarak listelendi.
