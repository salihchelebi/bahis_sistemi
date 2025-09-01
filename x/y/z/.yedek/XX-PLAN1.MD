# ui.html veri akışı ve gösterim planı

## Tablo Görünümü için 30 Maddelik Plan (Excel benzeri, resimlerin hemen altında)

1. [x] Global tablo modu bayrağı: `window.__TABLE_UI_ONLY=true` — tüm kart üretim/eklemeleri kapatılır.
2. [x] Kart üretimini kapat: `futbol/js/eFootball.js` → `generateCards()` başında erken dönüş.
3. [x] Kart DOM enjeksiyonunu kapat: `futbol/js/eFootball.browser.js` → sonuç kartları eklenmesin.
4. [x] Kart benzeri DOM girişlerini yut: `futbol/js/xbutonlar.js` savunma katmanı.
5. [x] `ui.html` sanitizer: kart kapsayıcılarını seçicilerle temizle.
6. [x] opp:summary sırası sabit: sanitize → ensureJsLoadedForRows → renderAggregate → renderTicker → Status/QA.
7. [x] Birleşik tablo bloğu `#oppAggBlock`, Market Workbench’in hemen altına taşındı (resimlerin hemen altı).
8. [x] `xtablolala.js`, TABLE_UI_ONLY modunda pasifleştirildi (erken dönüş) — tek kaynak `ui.html` tablosu.
9. [x] Çekirdek JS preload: `opportunity_engine.js`, `parse/normalize/model/regex` yükle.
10. [x] Pazar JS ön-yükleme: satırlardan `MARKET_MAP` ile aday dosyaları yükle.
11. [x] Market Workbench buton ızgarası kuruldu; seçimler `SELECTED` set’inde tutulur.
12. [x] Seçime göre satır filtreleme: sadece ilgili pazarların satırları tabloya girer.
13. [x] Sıralama: tıklanabilir başlıklar; varsayılan EV desc; ok göstergeleri güncellenir.
14. [x] Klavye ile sıralama (Enter/Space) ve başlığa `role=button`, `tabIndex=0`.
15. [x] Yapışkan başlık (sticky) ve sabit sütun düzeni; 14 sütun içerik.
16. [x] Boş durum mesajı (“Henüz analiz yok …”) tek satırda gösterilir.
17. [x] Skor bazlı satır vurguları (büyük/pozitif/negatif) — EV ve sapmaya göre.
18. [x] Sayısal güvenli formatlama (NaN/Infinity korumaları, `toFixed` öncesi kontrol).
19. [x] Ek sütunlar: De‑vig P%, Orandan Hesaplanan %, Normalize Oran.
20. [x] Ticker: En popüler 5 fırsat (skorla) üstte kayan yazı şeklinde.
21. [x] CSV kopyalama: Tek tıkla tabloyu panoya CSV aktar.
22. [x] Tercih kalıcılığı: sıralama yönü/alanı ve seçili pazarlar LocalStorage’a yazılır/okunur.
23. [x] QA özeti: satır sayısı, seçili pazar adedi, analiz süresi ve sıralama bilgisi.
24. [x] Durum metni: opp:summary sonrası render tamamlanınca “Tamamlandı”.
25. [x] ARIA/erişilebilirlik: bölge etiketleri, tablo başlığı, durum/ticker `aria-live`.
26. [x] EN→TR köprü: `xterimler.js` ile normalize başlık/alan adları.
27. [x] Idempotent render: tbody temizlenir, eski/fallback satırlar kalmaz.
28. [x] Gürültü temizliği: oppSummary’de “fallback/########/❤️” gibi içerik bastırılır.
29. [x] Geri alma anahtarı: `window.__TABLE_UI_ONLY=false` yapıldığında eski akış test edilebilir.
30. [ ] Stil standardizasyonu: CSS logical property’lere geçiş (lint önerisi) — işlevsel olmayan, opsiyonel.

Durum: 29/30 tamamlandı. 30 no’lu madde isteğe bağlıdır; talep edilirse uygulanacaktır.

Bu belge iki bölümden oluşur: önce kısa bir Özet, ardından çok detaylı bir Plan. Kaynak: `ui.html` ve `xxaa_hangidosyada_ne_var.md`.

## Özet

- Amaç: Oran metnini (textarea#odds) farklı pazarlar için parse edip normalize etmek, vig arındırmak, adil oran ve EV hesaplamak; kabul (acceptance) filtrelerinden geçirdikten sonra tek bir tablo ve ticker’da fırsatları göstermek.
- Veri Kaynakları:
	- Kullanıcı girişi: textarea#odds veya Örnek Yükle (sd.js → SampleData.text)
	- Modüller: parseMod/normalizeMod/modelMod/opportunity_engine/smart_filter
	- Pazar JS: macsonucu.js, ciftesans.js, OU vb. (MARKET_MAP)
- Akış: analyzeBtn → orchestrateFromUI → parse→enrich(ROM)→acceptance→rows → opp:summary event → ui.html renderAggregate/ticker → QA (#qaReport) ve Log/Status.
- Gösterim:
	- Market Workbench: seçili pazarları filtreler
	- Birleşik Tablo (14 sütun): Main/Bet/P%/Fair/EV/Our/SD/VigFree/Implied/Norm/Fallback/Match/Time/Engine
	- Ticker: en yüksek skor/EV top 5
	- QA raporu: passed/failed özet

## Çok detaylı plan

### 1) Girdi ve hazırlık
- Textarea `#odds`: Kullanıcı metni. `loadSampleBtn` ile `sd.js/SampleData.text` otomatik basılır; boşsa ui.html fallback 1.5sn sonra örnek yazar.
- Risk: `#riskFilter` (balanced/smart/risky) → `smart_filter` profilleri.
- Modül önyükleme: `preloadCoreJS()` ile çekirdek (opportunity_engine, orchestrator, parseMod, smart_filter, normalizeMod, modelMod, regex_test).
- Pazar haritası: `MARKET_MAP` (MS/CS/OU… → ilgili .js). Ek kombinasyonlar `EXTRA_BET_JS`.

Sözleşme (contract):
- Input: `{ text:string, options:{ risk:'balanced'|'smart'|'risky', markets?:Set, rom?:object } }`
- Output (opp:summary): `{ rows:Array<Row>, timing:{analysisMs:number} }`
- Row alanları (çekirdek): `{ main, betLong|sub, p, fair, ev, ourOdds, sdPct, dir, book, pAdj, mainKey, fallback, accept }`

### 2) Analiz tetikleme (xbutonlar.js)
- analyzeBtn: `orchestrateFromUI()` çağrılır. `#odds` okunur, boşsa `sd.SampleData` denenir. `riskFilter` options’a eklenir.
- copyBtn: `#results` panoya kopyalanır. loadSampleBtn: sample basıp analyze tetikler. convertBtn: dakika→kalan süre demo.
- initializeUIEvents: güvenli bağlayıcı (safeOn), MutationObserver; görünmeyen/ESPOR öğelere bağlanmaz.

### 3) Parse → Enrich → Acceptance
- parse: `parseMod` + `normalizeMod` ile blok/başlık bazlı ayrıştırma; pazar türü sınıflama ve ilgili parser.
- enrich/model: `modelMod` ile p, fair(=1/p), ourOdds(~1/pAdj) hesapları; `opportunity_engine` ile skor/edge.
- acceptance: `smart_filter` profilleri (riskFilter); min EV, min prob vb. kurallar.
- sonuç: `rows` dizisi + zamanlama; `window.dispatchEvent(new CustomEvent('opp:summary',{detail:{rows,timing}}))`.

### 4) Render — opp:summary dinleyicisi (ui.html)
- Dinleyici: `LAST_ROWS=detail.rows`, `LAST_TIMING=detail.timing`; `sanitizeOppSummary(); renderAggregate();`.
- `rowsForSelection()`: Gürültü/eksik alan filtreleri, Market Workbench seçimine göre daraltma.
- `toTRRow()` ve `toView()`: EN→TR alan eşlemesi (`xterimler.js/mapEnglishRowToTR`) ve 14 sütunluk görünüme dönüştürme.
	- P% (p*100), Fair (1/p), EV%, Our (ourOdds veya 1/pAdj), SD (±sdPct), VigFree% (pAdj*100), Implied% (1/odd), NormOdd (clamp 1.01–20), Fallback/Match/Time/Engine.
- `applySort()`: sütun bazlı sıralama; `updateSortIndicators()` başlıklara ▲/▼.
- `renderAggregate()`: tbody satırları oluşturur; trafik ışığı sınıfı (score≥15: row-big, >0: row-pos, ≤0: row-neg). Hücre başlıkları ve badge-ev render.
- `renderTicker(views)`: top5 mesajını `#oppTickerText` içine yazar.
- QA: orchestrator tarafının özetini `#qaReport`’a yazan `renderQAReport` (orchestrator UI yardımcıları) entegre edilir.

### 5) Market Workbench (filtreleme)
- `buildList()` pazar butonlarını `#marketList` içine oluşturur (MARKET_MAP/EXTRA_BET_JS bazlı).
- `onMarketClick` seçimi `SELECTED` set’inde tutar; `renderAggregate()` yeniden çalışır.
- `ensureJsLoadedForRows(rows)`: satırlardaki `mainKey` veya `main` başlığa göre gerekli pazar modüllerini dinamik import eder.

### 6) Erişilebilirlik, temizleme, LS
- `sanitizer`: sızıntı olabilecek metinleri (#results, #log, #oppSummary) temizler; İngilizce kırıntıları TR’ye çevirir.
- `hideLegacy`: eski “Fırsat Kartları” başlığını gizler.
- LS butonu: 8080–8099 temizliği, control listener (8099) ile stop/start ve 8080’e yönlendirme.

### 7) Nereden geliyor, nerede filtreleniyor, nasıl yazılıyor (soruya doğrudan yanıt)
- Kaynak dosyalar:
	- `./futbol/js/eFootball.browser.js`: ui kabuğu ve tarayıcı kancaları; header render, küçük bağlayıcılar.
	- `./futbol/js/xbutonlar.js`: analyze/loadSample/copy/convert bağlayıcı, orchestrator köprüsü.
	- Çekirdek: `parseMod.js`, `normalizeMod.js`, `modelMod.js`, `opportunity_engine.js`, `smart_filter.js`.
	- Pazar: `macsonucu.js`, `ciftesans.js`, `toplamgol.js`, `…` (MARKET_MAP ve EXTRA_BET_JS).
	- Terimler: `xterimler.js` (EN→TR dönüştürme).
	- Örnek veri: `sd.js` (SampleData.text).
- Filtre noktaları:
	- `smart_filter` (risk profilleri, acceptance süzgeçleri: min EV, min prob vs.).
	- `rowsForSelection` (UI seçimi ve gürültü filtresi).
	- `sanitizeOppSummary` (metin sızıntı/gürültü temizliği).
- Ekrana yazma noktaları:
	- `#oppSummary`: kısa özet (temizlenmiş).
	- `#oppAggBlock .opp-table` → `renderAggregate()` tbody’ye satırları yazar.
	- `#oppTickerText`: `renderTicker()` top5 mesajı.
	- `#qaReport`: acceptance/QA rozet ve özet.
	- `#status`, `#log`: süreç mesajları ve ham çıktı.

### 8) Edge durumlar ve hata yönetimi
- Boş/yanlış formatlı metin → fallback örnek, status uyarısı.
- Pazar modülü eksik → `ensureJsLoadedForRows` uyarı/log, fallback flag.
- Aykırı oranlar → `clamp` ile norm; EV hesap güvenliği.
- Dinamik import hatası → status/log uyarıları, tablo yine temel alanlarla dolar.

### 9) Adım adım entegrasyon checklist’i
- analyzeBtn → orchestrateFromUI bağla (xbutonlar mevcut).
- opp:summary dinleyicisi → LAST_ROWS/TIMING set + sanitize + renderAggregate + renderTicker.
- QA render’ı bağla (orchestrator UI yardımcıları ile).
- buildList + onMarketClick + ensureJsLoadedForRows.
- riskFilter değişiminde yeniden çalıştır (debounce 250ms).

### 10) Genişletme fikirleri
- Satır tıklama → detay modal (pazar modülünden formül/dağılım göster).
- Kaydet/Paylaş → seçilen pazarlar ve filtre ayarlarını URL query’ye yaz.
- Basit export → CSV/JSON indirme.

---

## Eylem Planı — Tablo hizalama ve “kartların” kaldırılması (30 madde)

Bu plan, ekran görüntüsündeki gibi “Fırsat Kartları” bloklarının tablonun üzerinde görünüp, başlık altına hizalanmaması sorununu gidermek için atılacak adımları listeler. Önce planı yazıyoruz; uygulama sonrasında her madde işaretlenecek.

1. [x] Global bayrak ekle: `window.__TABLE_UI_ONLY = true` → kart üretimi (generateCards) bu durumda erken dönecek.
2. [x] `futbol/js/eFootball.js` içinde `generateCards` başında `if (window.__TABLE_UI_ONLY) return [];` koruması ekle.
3. [x] `futbol/js/eFootball.browser.js` içinde kartları DOM’a ekleyen/çağıran yerleri `__TABLE_UI_ONLY` kontrolüyle devre dışı bırak.
4. [ ] `xbutonlar.js` (kök ve futbol/js) içinde varsa kart render çağrılarını kaldır ya da bayrakla koşulla.
5. [x] Fallback temizlik: `ui.html` sanitizer’a `[data-widget="cards"], .opportunity-cards, #cards, [id^=cards-]` seçicileri ekleyip DOM’dan kaldır.
6. [ ] `ui.html` içinde `#oppAggBlock` yerleşimini Market Workbench’in hemen altına sabitle (zaten öyle; margin ve boşlukları gözden geçir).
7. [ ] `xtablolala.js`’in yüklendiğini doğrula; yüklenmiyorsa `eFootball.browser.js` içinde dinamik import ile garanti et.
8. [x] `opp:summary` akışında sırayı sabitle: sanitize → ensureJsLoadedForRows → renderAggregate → renderTicker → QA render.
9. [ ] `rowsForSelection()` filtrelerini gözden geçir: gürültü/eksik alan/yedek satırlar ayıklansın; `SELECTED` boşsa tüm pazarlar dahil olsun.
10. [ ] `toTRRow` ve `toView` eşlemesini tamamla: 14 sütun için tüm değerler (p/fair/ev/our/sd/vigfree/implied/norm/fallback/match/time/engine) eksiksiz dolsun.
11. [ ] Tablo başlıklarına (thead) `sortable` görsel geri bildirimleri (▲/▼) doğru güncellensin (`updateSortIndicators`).
12. [ ] Sticky header çakışmalarını gider: `thead th { position: sticky; top: 0; z-index: 2; }` yanında üstteki barlarla çakışma varsa `top` ve z-index ayarla.
13. [ ] `.opp-table-wrap` üst boşluklarını ayarla (margin-top) ki başlığa hizalı görünsün.
14. [ ] Satır arkaplanları: `row-big/row-pos/row-neg` sınıflarının kontrast ve okunabilirliğini standartlaştır.
15. [ ] Yazı renkleri: tablo için tek bir açık tema paleti sabitle (örn. #e9f4ff metin, #0e1b2d zemin).
16. [ ] Kart başlığını doğrudan gizle: “Fırsat Kartları” yazan h1/h2/h3 zaten gizleniyor; ek olarak kart konteyneri de gizlensin.
17. [ ] `renderAggregate()` içinde satırların `dataset` alanlarına tüm metrikleri yaz (regex/test için), sonradan filtre kolaylığı sağlar.
18. [ ] `applySort()` sayısal/sözel sütunları doğru karşılaştırsın; `NaN` durumları için tutarlı fallback uygula.
19. [ ] Performans: `renderAggregate()` öncesinde `requestAnimationFrame` ile birleştirme; büyük listelerde daha akıcı kaydırma.
20. [ ] Ticker: `renderTicker()` boşken kullanıcıya durum mesajı ver, doluyken en çok skor/EV 5 kayıt yaz.
21. [ ] QA raporu render’ını sabitle: `#qaReport` içine orchestrator’ın özetini küçük bir tablo/rozetle yaz.
22. [ ] Event sırası: `opp:summary` → tablo render tamamlandıktan sonra status “Tamamlandı” metni güncellensin.
23. [ ] Market Workbench: `buildList()` butonları id/başlığa göre oluştur; seçili buton `is-on` sınıfı ile uyumlu palete sahip olsun.
24. [ ] `onMarketClick`: toggle + `SELECTED` set’ini güncelle + `renderAggregate()` çağır; `preventDefault()` ile odak/kayan davranışları kontrol et.
25. [ ] Dinamik yükleme: `ensureJsLoadedForRows` pazar id’lerine göre `./futbol/js/${file}` betiklerini bir kez yüklesin (idempotent koruma).
26. [ ] Log/Status: `#status` ve `#log` mesajlarını kısa ve anlamlı tut; hata durumlarında `console.warn/error` ve kullanıcı mesajı.
27. [ ] CSS çakışmalarını temizle: `.opp-head`, `#oppHeadStatic` tekrarları; yalnız bir başlık görünür kalsın.
28. [ ] Responsive: `table.opp-table` min-width/overflow ayarları ile yatay kaydırmada başlık sticky davranışı korunur.
29. [ ] Test: Kart üretimi kapalıyken (TABLE_UI_ONLY) sayfa açılışında yalnızca tablo ve ticker göründüğünü doğrula.
30. [ ] Geri alma anahtarı: `window.__TABLE_UI_ONLY=false` yaptığında eski kart akışını test amaçlı geri getirebilecek şekilde koşul bırak.

Uygulama sonrası her madde tek tek işaretlenecek; tüm kutular bitmeden görev kapanmayacak.

