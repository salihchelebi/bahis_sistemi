# C:\codes\bahis\XX-UI-ARAYUZ-PLANI.md

REVİZYON NO: (1) bu sayfada yapıldı — Amaç: XXX111.ps1 tetiklenince `ui.html` tek giriş noktasından **örnek veriyi otomatik enjekte etmek**, tüm **pazar modüllerini** (JS) dinamik olarak yüklemek ve **Excel-benzeri birleşik tablo** (14 sütun) ile sonuçları **hemen görünür** kılmaktır. Akış sözleşmesi şudur: `orchestrateFromUI()` → `parse/normalize/model/smart_filter` → `opportunity_engine` → `opp:summary` olayı → `ui.html`’de **tek bir tablo** ve **ticker** ile gösterim. Bu amaçla;

- PS1 tarafında **AUTO** bayrakları/parametreleri ayarlanacak, `ui.html` **?auto=1** ile açılacak, `sampleData.js` (veya `sd.js`) içeriği **textarea#odds**’a basılacak, ardından analiz **otomatik tetiklenecek**. :contentReference[oaicite:0]{index=0}
- `opp:summary` dinleyicisi, satırları **EN→TR** kolon haritalamasıyla 14 sütunluk **Excel-benzeri tabloya** dönüştürecek; başlıklar **xterimler.js/HEADERS_TR** ile normalize edilecektir. :contentReference[oaicite:1]{index=1} :contentReference[oaicite:2]{index=2}
- “Kart” görünümleri tamamen devre dışı bırakılıp **TABLE_UI_ONLY** modunda yalnız **tablo** render edilecektir. :contentReference[oaicite:3]{index=3}
- Market Workbench seçimleri ile **pazar filtreleme** çalışır; sıralama, ARIA ve QA özetleri görünürdür. :contentReference[oaicite:4]{index=4} :contentReference[oaicite:5]{index=5}
- `ui.html` yapısı, alan kimlikleri ve script yükleme/kancaları **standartlaştırılmıştır**; tek giriş alanı: **textarea#odds**. :contentReference[oaicite:6]{index=6} :contentReference[oaicite:7]{index=7}

---

## GÖREV SETİ-1 — **PS1 OTOMASYON & ENJEKSİYON (XXX111.ps1)**

**AMAÇ (≥100 kelime):** Bu set, Windows PowerShell komutu **C:\codes\bahis\XXX111.ps1** çalıştırıldığında `ui.html`’nin **kullanıcı müdahalesi olmadan** eksiksiz açılması, örnek veri dosyası **C:\codes\bahis\futbol\js\sampleData.js** (veya yedek **sd.js**) içindeki metnin **textarea#odds** alanına **otomatik olarak basılması**, ardından `orchestrateFromUI()` ile analiz akışının tetiklenmesi ve sonuçların **Excel-benzeri tablo** halinde görsel olarak hazır hale gelmesini garanti altına alır. PS1, **?auto=1** sorgu parametresi ve/veya ortam değişkeni kullanarak ön yükleme davranışını belirler; `xbutonlar.js` güvenli bağlayıcıları aktif edecektir. Açılış akışında **TABLE_UI_ONLY** modu devreye girerek “kart” üretimi tümüyle kapatılır; sonuçlar yalnız tabloya akar. Bu sayede **“Veri yok/Boş döndü”** gibi hatalı durumların önüne geçilir ve **ilk açılışta görünür sonuç** sağlanır. :contentReference[oaicite:8]{index=8} :contentReference[oaicite:9]{index=9}

- [ ] **GÖREV 1:** PS1, `ui.html`’i **`file:///C:\codes\bahis\ui.html?auto=1`** ile başlatacaktır. *AIAI:* `PS1.Open(msedge, ui.html?auto=1)`.  `<!-- B1-P1 2025-08-29T10:06:01.578Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:06:01.978Z test:2/3 -->`
- [ ] **GÖREV 2:** PS1, **`$env:BH_AUTO=1`** ve **`$env:BH_SAMPLEDATA=1`** ortam değişkenlerini set edecektir. *AIAI:* `Env.Set(BH_AUTO=1, BH_SAMPLEDATA=1)`.  `<!-- B1-P1 2025-08-29T10:06:01.578Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:06:01.978Z test:2/3 -->`
- [ ] **GÖREV 3:** PS1, **sampleData.js**’in varlığını doğrular; yoksa **sd.js**’e düşer. *AIAI:* `FS.AssertOneOf(sampleData.js, sd.js)`. :contentReference[oaicite:10]{index=10}  `<!-- B1-P1 2025-08-29T10:06:01.578Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:06:01.978Z test:2/3 -->`
- [ ] **GÖREV 4:** `xbutonlar.js`, `window.location.search` veya `process.env` üzerinden **AUTO** sinyalini okuyup `loadSampleAndAnalyze()` çalıştırır. *AIAI:* `UI.AutoBoot(loadSample→analyze)`. :contentReference[oaicite:11]{index=11}  `<!-- B1-P1 2025-08-29T10:06:01.578Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:06:01.978Z test:2/3 -->`
- [ ] **GÖREV 5:** `xbutonlar.js` **textarea#odds**’u doldurmak için `SampleData.text` kullanır; boşsa **fallback** mekanizması devreye girer. *AIAI:* `Odds.Inject(SampleData.text)`. :contentReference[oaicite:12]{index=12}  `<!-- B1-P1 2025-08-29T10:06:01.578Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:06:01.978Z test:2/3 -->`
- [ ] **GÖREV 6:** PS1, cache-bust için **`?v=$(Get-Date -UFormat %s)`** ekleyerek tazelik sağlar. *AIAI:* `URL.AddQuery(v=epoch)`. :contentReference[oaicite:13]{index=13}  `<!-- B1-P1 2025-08-29T10:06:01.578Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:06:01.978Z test:2/3 -->`
- [ ] **GÖREV 7:** PS1, ilk yüklemeden **2 sn** sonra `analyzeBtn` tetikleyen bir **postMessage**/`hash` sinyali yollar. *AIAI:* `Signal.Analyze()`.  `<!-- B1-P1 2025-08-29T10:06:01.578Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:06:01.978Z test:2/3 -->`
- [ ] **GÖREV 8:** **TABLE_UI_ONLY** = true bayrağı ile **kart render** tamamen kapatılır. *AIAI:* `UI.Mode(TABLE_ONLY)`. :contentReference[oaicite:14]{index=14}  `<!-- B1-P1 2025-08-29T10:06:01.578Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:06:01.978Z test:2/3 -->`
- [ ] **GÖREV 9:** PS1, **localStorage**’a `selectedMarkets=*` yazar; tüm pazarlar başlangıçta listelensin. *AIAI:* `LS.Set(SELECTED=ALL)`. :contentReference[oaicite:15]{index=15}  `<!-- B1-P1 2025-08-29T10:06:01.578Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:06:01.978Z test:2/3 -->`
- [ ] **GÖREV 10:** PS1, **status/log** alanlarını açılışta temizleyen `status=booting` mesajı bırakır. *AIAI:* `UI.Status("booting")`. :contentReference[oaicite:16]{index=16}  `<!-- B1-P1 2025-08-29T10:06:01.578Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:06:01.978Z test:2/3 -->`

**TEST PAKETİ — TP1 (C:\codes\bahis\test):**`TP1-01-ps1-launch-ok.ps1`, `TP1-02-sample-injected.ps1`, `TP1-03-analyze-fired.ps1`, `TP1-04-table-mode.ps1`, `TP1-05-selected-all.ps1`.**Koş:** Her test, başarısızsa **en fazla 3 döngü** ile PS1 parametrelerini yeniden uygular (*auto/LS/cache-bust*) ve tekrar dener. *AIAI:* `Test.Retry(≤3)`.

- [ ] **GÖREV 11:** `opportunity_engine` ve çekirdek modüller preload edilir. *AIAI:* `JS.Preload(core)`. :contentReference[oaicite:17]{index=17}  `<!-- B1-P1 2025-08-29T10:07:02.220Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:07:02.586Z test:2/3 -->`
- [ ] **GÖREV 12:** `orchestrateFromUI()` tek giriş noktasıdır; PS1 açılışta bunu tetikler. *AIAI:* `Call.orchestrateFromUI()`. :contentReference[oaicite:18]{index=18}  `<!-- B1-P1 2025-08-29T10:07:02.220Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:07:02.586Z test:2/3 -->`
- [ ] **GÖREV 13:** `opp:summary` olayı **ui.html** tarafından dinlenir. *AIAI:* `UI.On("opp:summary")`. :contentReference[oaicite:19]{index=19}  `<!-- B1-P1 2025-08-29T10:07:02.220Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:07:02.586Z test:2/3 -->`
- [ ] **GÖREV 14:** `rows` → **EN→TR** dönüşümü **xterimler.js** ile yapılır. *AIAI:* `Map.ENTR(rows)`. :contentReference[oaicite:20]{index=20} :contentReference[oaicite:21]{index=21}  `<!-- B1-P1 2025-08-29T10:07:02.220Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:07:02.586Z test:2/3 -->`
- [ ] **GÖREV 15:** 14 sütunlu **Excel-benzeri** gövde yazılır. *AIAI:* `Table.Render(14)`. :contentReference[oaicite:22]{index=22}  `<!-- B1-P1 2025-08-29T10:07:02.220Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:07:02.586Z test:2/3 -->`
- [ ] **GÖREV 16:** Ticker **top5** fırsatı yazar. *AIAI:* `Ticker.Top5(rows)`. :contentReference[oaicite:23]{index=23}  `<!-- B1-P1 2025-08-29T10:07:02.220Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:07:02.586Z test:2/3 -->`
- [ ] **GÖREV 17:** QA özeti, analiz süresi ve satır sayısını gösterir. *AIAI:* `QA.Render()`. :contentReference[oaicite:24]{index=24}  `<!-- B1-P1 2025-08-29T10:07:02.220Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:07:02.586Z test:2/3 -->`
- [ ] **GÖREV 18:** ARIA durumları (`aria-live`) aktiftir. *AIAI:* `A11y.Live()`. :contentReference[oaicite:25]{index=25}  `<!-- B1-P1 2025-08-29T10:07:02.220Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:07:02.586Z test:2/3 -->`
- [ ] **GÖREV 19:** Boş durumlarda fallback örnek yazısı görünür. *AIAI:* `UI.EmptyFallback()`. :contentReference[oaicite:26]{index=26}  `<!-- B1-P1 2025-08-29T10:07:02.220Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:07:02.586Z test:2/3 -->`
- [ ] **GÖREV 20:** “Tamamlandı” durum metni set edilir. *AIAI:* `UI.Status("Tamamlandı")`. :contentReference[oaicite:27]{index=27}  `<!-- B1-P1 2025-08-29T10:07:02.220Z test:2/3 -->`  `<!-- B1-P2 2025-08-29T10:07:02.586Z test:2/3 -->`

---

## GÖREV SETİ-2 — **VERİ AKIŞI & TABLO RENDER**

**AMAÇ (≥100 kelime):** Bu set, veri akışının **tek kaynaktan** (`textarea#odds`) geldiğini garanti eder, `parse/normalize/model/smart_filter` ile işlenip **tek bir opp:summary olayı** ile UI’ye aktarılmasını ve **tablonun** idempotent şekilde çizilmesini zorunlu kılar. Pazar başlıkları ve seçim adları **EN→TR** haritasıyla standart hale getirilir; `HEADERS_TR` sabitleri ile **kolon sıralaması** değişmeden korunur. Sıralama ve filtreleme davranışları Market Workbench’e bağlı çalışır; EV inişe göre varsayılan sıralama uygulanır. Erişilebilirlik öğeleri (`role`, `aria-live`) ve **status/log** güncellemeleriyle **gözlenebilirlik** sağlanır. Böylece **görünmeme** sorunu; parçalanmış DOM, çakışan kartlar, boş satırlar ve tutarsız başlıklar kaynaklı hatalar ortadan kalkar. :contentReference[oaicite:28]{index=28} :contentReference[oaicite:29]{index=29}

- [ ] **GÖREV 1:** `#odds` yalnız giriş kaynağıdır; diğer HTML’ler **doc-hide** kullanır. *AIAI:* `Input.Single(ui.html)`. :contentReference[oaicite:30]{index=30} :contentReference[oaicite:31]{index=31}  `<!-- B2-P1 2025-08-29T10:06:02.427Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:06:02.893Z test:2/3 -->`
- [ ] **GÖREV 2:** `parseMod/normalizeMod/modelMod/smart_filter` akışını sırayla kur. *AIAI:* `Pipe.Setup(parse→model→filter)`. :contentReference[oaicite:32]{index=32}  `<!-- B2-P1 2025-08-29T10:06:02.427Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:06:02.893Z test:2/3 -->`
- [ ] **GÖREV 3:** `opp:summary` sözleşmesini uygula (rows+timing). *AIAI:* `Emit.opp:summary(rows,timing)`. :contentReference[oaicite:33]{index=33}  `<!-- B2-P1 2025-08-29T10:06:02.427Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:06:02.893Z test:2/3 -->`
- [ ] **GÖREV 4:** EN→TR başlıkları `mapHeadersToTR()` ile eşle. *AIAI:* `Headers.Map(TR)`. :contentReference[oaicite:34]{index=34}  `<!-- B2-P1 2025-08-29T10:06:02.427Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:06:02.893Z test:2/3 -->`
- [ ] **GÖREV 5:** Satırları `mapEnglishRowToTR()` ile normalize et. *AIAI:* `Rows.Map(TR)`. :contentReference[oaicite:35]{index=35}  `<!-- B2-P1 2025-08-29T10:06:02.427Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:06:02.893Z test:2/3 -->`
- [ ] **GÖREV 6:** 14 sütunluk tabloyu **tek tbody** ile idempotent yaz. *AIAI:* `Table.Write(Idempotent)`. :contentReference[oaicite:36]{index=36}  `<!-- B2-P1 2025-08-29T10:06:02.427Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:06:02.893Z test:2/3 -->`
- [ ] **GÖREV 7:** EV desc varsayılan sıralamadır; ok göstergeleri güncellenir. *AIAI:* `Sort.Default(EV↓)`. :contentReference[oaicite:37]{index=37}  `<!-- B2-P1 2025-08-29T10:06:02.427Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:06:02.893Z test:2/3 -->`
- [ ] **GÖREV 8:** `SELECTED` pazar setine göre satır filtrele. *AIAI:* `Rows.Filter(SELECTED)`. :contentReference[oaicite:38]{index=38}  `<!-- B2-P1 2025-08-29T10:06:02.427Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:06:02.893Z test:2/3 -->`
- [ ] **GÖREV 9:** Ticker’a top5 fırsatı yaz. *AIAI:* `Ticker.Render(Top5)`. :contentReference[oaicite:39]{index=39}  `<!-- B2-P1 2025-08-29T10:06:02.427Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:06:02.893Z test:2/3 -->`
- [ ] **GÖREV 10:** QA özetini (#qaReport) üret. *AIAI:* `QA.Summary()`. :contentReference[oaicite:40]{index=40}  `<!-- B2-P1 2025-08-29T10:06:02.427Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:06:02.893Z test:2/3 -->`

**TEST PAKETİ — TP2:**`TP2-01-headers-tr.js`, `TP2-02-row-map.js`, `TP2-03-ev-sort.js`, `TP2-04-selected-filter.js`, `TP2-05-qa-summary.js`.**Koş:** EN→TR dönüşümde herhangi bir kolon **null** kalırsa test yeniden çalıştır, **cache-bust** ve **AUTO** tekrar et. *AIAI:* `Test.Retry(≤3)`.

- [ ] **GÖREV 11:** `status/log` alanlarını **sanitize** et ve temizle. *AIAI:* `UI.Sanitize()`. :contentReference[oaicite:41]{index=41}  `<!-- B2-P1 2025-08-29T10:07:02.943Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:07:03.284Z test:2/3 -->`
- [ ] **GÖREV 12:** NaN/Infinity korumaları ile güvenli formatla. *AIAI:* `Num.Safe()`. :contentReference[oaicite:42]{index=42}  `<!-- B2-P1 2025-08-29T10:07:02.943Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:07:03.284Z test:2/3 -->`
- [ ] **GÖREV 13:** “Kart” DOM kalıntılarını yut. *AIAI:* `DOM.Absorb(cards)`. :contentReference[oaicite:43]{index=43}  `<!-- B2-P1 2025-08-29T10:07:02.943Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:07:03.284Z test:2/3 -->`
- [ ] **GÖREV 14:** “Boş görünüm” tek satır uyarısını göster. *AIAI:* `UI.EmptyRow()`. :contentReference[oaicite:44]{index=44}  `<!-- B2-P1 2025-08-29T10:07:02.943Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:07:03.284Z test:2/3 -->`
- [ ] **GÖREV 15:** CSV/TSV export fonksiyonunu bağla. *AIAI:* `Export.CSV()`. :contentReference[oaicite:45]{index=45}  `<!-- B2-P1 2025-08-29T10:07:02.943Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:07:03.284Z test:2/3 -->`
- [ ] **GÖREV 16:** LS’ye sıralama ve seçimleri yaz/oku. *AIAI:* `LS.Sync(sort,selected)`. :contentReference[oaicite:46]{index=46}  `<!-- B2-P1 2025-08-29T10:07:02.943Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:07:03.284Z test:2/3 -->`
- [ ] **GÖREV 17:** `renderTicker` sonrası durum “Tamamlandı”. *AIAI:* `Status.Done()`. :contentReference[oaicite:47]{index=47}  `<!-- B2-P1 2025-08-29T10:07:02.943Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:07:03.284Z test:2/3 -->`
- [ ] **GÖREV 18:** `#log`/`#status` aria-live bölgeleri aktiftir. *AIAI:* `A11y.LogLive()`. :contentReference[oaicite:48]{index=48}  `<!-- B2-P1 2025-08-29T10:07:02.943Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:07:03.284Z test:2/3 -->`
- [ ] **GÖREV 19:** `MARKET_MAP` ile pazarların JS modülleri dinamik preload. *AIAI:* `JS.DynamicMarkets()`. :contentReference[oaicite:49]{index=49}  `<!-- B2-P1 2025-08-29T10:07:02.943Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:07:03.284Z test:2/3 -->`
- [ ] **GÖREV 20:** `updateSortIndicators()` ile ok simgelerini güncelle. *AIAI:* `UI.SortIcons()`. :contentReference[oaicite:50]{index=50}  `<!-- B2-P1 2025-08-29T10:07:02.943Z test:2/3 -->`  `<!-- B2-P2 2025-08-29T10:07:03.284Z test:2/3 -->`

---

## GÖREV SETİ-3 — **PAZAR MODÜLLERİ & DİNAMİK KEŞİF**

**AMAÇ (≥100 kelime):** Bu set, yalnız **bahis içeriği** taşıyan pazar JS dosyalarının (adlarından anlaşılır) `ui.html` tarafında **tek tablo** çıktısı üretmek üzere başarıyla keşfedilmesini, dinamik olarak yüklenmesini ve **MARKET_REGISTRY** üzerinden `orchestrator`’a kayıt edilmesini zorunlu kılar. Adapter/API sözleşmesi, **parse/enrich/acceptance** üçlüsünü takip eder; her pazar `rows` içine **main/bet/p/fair/ev/our/sd** gibi çekirdek alanlarıyla katkı verir. Türev, varyant ve kombinasyon pazarlarında **EffectWeights** ve **α/β** gibi füzyon parametreleri opsiyoneldir. Her modül saf fonksiyon yapısında, DOM’dan bağımsız ve **test edilebilir** tutulacaktır. Böylece “dosya var ama sonuç yok” sorunları ortadan kalkar. :contentReference[oaicite:51]{index=51} :contentReference[oaicite:52]{index=52}

**Pazar JS (bahis içeriği olanlar) — **ui.html’de göster:**`macsonucu.js`, `ciftesans.js`, `toplamgol.js`, `handikap.js`, `evsahibigol.js`, `deplasmangol.js`, `birinciyarigol.js`, `birinciyariciftesans.js`, `birinciyarikorneraraligi.js`, `encokkorner.js`, `ToplamKornerAraligi.js`, `Ev_Sahibi_Korner_Alt_us.js`, `Deplasman_Korner_Alt_us.js`, `encokgololacakyari.js`, `ikinciyarisonucu.js`, `Macingerikalaninikimkazanir.js`, `karsilikligol.js`, `EvSahibiHerİkiYariyidaKazanir.js`, `DeplasmanHerikiYariyidaKazanir.js`, `HangiTakimKacFarklaKazanir.js`, `IlkYariMacSonucu.js`, `ilkYari_Mac_Skoru.js`, `MacSonucuVeKarsilikliGol.js`, `OyuncuGolAtar.js`, `OyuncuIlkGoluAtar.js`.*(Çekirdek/yardımcılar: `app.js`, `orchestrator.js`, `opportunity_engine.js`, `parseMod.js`, `normalizeMod.js`, `modelMod.js`, `regex_test.js` vb. tabloya **doğrudan** satır üretmez.)*

- [ ] **GÖREV 1:** `MarketRegistry.register({id,parse,enrich,acceptance})` şablonunu uygula. *AIAI:* `Registry.Add(market)`. :contentReference[oaicite:53]{index=53}  `<!-- B3-P1 2025-08-29T10:06:03.350Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:06:03.920Z test:2/3 -->`
- [ ] **GÖREV 2:** Her pazar modülü **saf fonksiyon** ve **test edilebilir** olmalıdır. *AIAI:* `Func.Pure()`. :contentReference[oaicite:54]{index=54}  `<!-- B3-P1 2025-08-29T10:06:03.350Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:06:03.920Z test:2/3 -->`
- [ ] **GÖREV 3:** `parse(text)` → pazar bloklarını döndür. *AIAI:* `Parse.Blocks()`. :contentReference[oaicite:55]{index=55}  `<!-- B3-P1 2025-08-29T10:06:03.350Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:06:03.920Z test:2/3 -->`
- [ ] **GÖREV 4:** `enrich(markets,rom,opts)` → p/fair/our/sd üret. *AIAI:* `Model.Enrich()`. :contentReference[oaicite:56]{index=56}  `<!-- B3-P1 2025-08-29T10:06:03.350Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:06:03.920Z test:2/3 -->`
- [ ] **GÖREV 5:** `acceptance(m)` → kalite kontrol (true/false). *AIAI:* `QC.Accept(m)`. :contentReference[oaicite:57]{index=57}  `<!-- B3-P1 2025-08-29T10:06:03.350Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:06:03.920Z test:2/3 -->`
- [ ] **GÖREV 6:** Varyantlar için **EffectWeights/α/β** opsiyonel override. *AIAI:* `Fuse.Tune(α,β,EW)`. :contentReference[oaicite:58]{index=58}  `<!-- B3-P1 2025-08-29T10:06:03.350Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:03.920Z test:2/3 -->`
- [ ] **GÖREV 7:** **Null-tolerans** ve güvenli klipsler uygula. *AIAI:* `Num.Clamp()` . :contentReference[oaicite:59]{index=59}  `<!-- B3-P1 2025-08-29T10:06:03.350Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:03.920Z test:2/3 -->`
- [ ] **GÖREV 8:** `MARKET_MAP`’ten modül **dinamik import** et. *AIAI:* `JS.ImportDynamic()`. :contentReference[oaicite:60]{index=60}  `<!-- B3-P1 2025-08-29T10:06:03.350Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:03.920Z test:2/3 -->`
- [ ] **GÖREV 9:** `rows` sözleşmesine uyan çıktı hazırla. *AIAI:* `Rows.Emit(contract)`. :contentReference[oaicite:61]{index=61}  `<!-- B3-P1 2025-08-29T10:06:03.350Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:03.920Z test:2/3 -->`
- [ ] **GÖREV 10:** Her pazar için **self-test** kancası ekle. *AIAI:* `Market.SelfTest()`. :contentReference[oaicite:62]{index=62}  `<!-- B3-P1 2025-08-29T10:06:03.350Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:03.920Z test:2/3 -->`

**TEST PAKETİ — TP3:**`TP3-01-registry-add.js`, `TP3-02-parse-blocks.js`, `TP3-03-enrich-core.js`, `TP3-04-acceptance-qc.js`, `TP3-05-dyn-import.js`.**Koş:** Kayıtlı pazar sayısı `≥ 20` değilse dinamik import tekrar denenir. *AIAI:* `Test.Retry(≤3)`.

- [ ] **GÖREV 11:** ROM füzyonlu örnekler ile posterior kontrol et. *AIAI:* `Fuse.ROM.Examples()`. :contentReference[oaicite:63]{index=63}  `<!-- B3-P1 2025-08-29T10:07:03.651Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:04.120Z test:2/3 -->`
- [ ] **GÖREV 12:** İY/MS gibi kombinasyon pazarlarını normalize et. *AIAI:* `Combo.Normalize()`. :contentReference[oaicite:64]{index=64}  `<!-- B3-P1 2025-08-29T10:07:03.651Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:04.120Z test:2/3 -->`
- [ ] **GÖREV 13:** EWMA/tilt kalibrasyonlarını uygula. *AIAI:* `Calib.EWMA()`. :contentReference[oaicite:65]{index=65}  `<!-- B3-P1 2025-08-29T10:07:03.651Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:04.120Z test:2/3 -->`
- [ ] **GÖREV 14:** Kelly/edge hesaplarını meta olarak sakla. *AIAI:* `Meta.Kelly()`. :contentReference[oaicite:66]{index=66}  `<!-- B3-P1 2025-08-29T10:07:03.651Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:04.120Z test:2/3 -->`
- [ ] **GÖREV 15:** `mapEnglishRowToTR` sonrası 7 temel kolon **dolu** olsun. *AIAI:* `TR.Validate(7)`. :contentReference[oaicite:67]{index=67}  `<!-- B3-P1 2025-08-29T10:07:03.651Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:04.120Z test:2/3 -->`
- [ ] **GÖREV 16:** Hata/uyarı log kancası etkin olsun. *AIAI:* `Log.Hook()`. :contentReference[oaicite:68]{index=68}  `<!-- B3-P1 2025-08-29T10:07:03.651Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:04.120Z test:2/3 -->`
- [ ] **GÖREV 17:** Parser heuristikleri TR diakritik toleranslıdır. *AIAI:* `Regex.TR.Tolerant()`. :contentReference[oaicite:69]{index=69}  `<!-- B3-P1 2025-08-29T10:07:03.651Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:04.120Z test:2/3 -->`
- [ ] **GÖREV 18:** Çoklu input varyantlarını (array/object) kabul et. *AIAI:* `Input.Variants()`. :contentReference[oaicite:70]{index=70}  `<!-- B3-P1 2025-08-29T10:07:03.651Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:04.120Z test:2/3 -->`
- [ ] **GÖREV 19:** Parametre override (weights/ρ) desteklenir. *AIAI:* `Params.Override()`. :contentReference[oaicite:71]{index=71}  `<!-- B3-P1 2025-08-29T10:07:03.651Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:04.120Z test:2/3 -->`
- [ ] **GÖREV 20:** Birim sınırlar (EPS) küresel korumada. *AIAI:* `EPS.Guard()`. :contentReference[oaicite:72]{index=72}  `<!-- B3-P1 2025-08-29T10:07:03.651Z test:2/3 -->`  `<!-- B3-P2 2025-08-29T10:07:04.120Z test:2/3 -->`

---

## GÖREV SETİ-4 — **HTML ↔ JS EŞLEME & EXCEL TABLOSU**

**AMAÇ (≥100 kelime):** Bu set, **htmls** klasöründeki sayfaların **eş anlamlı JS pazar dosyaları** ile bire bir eşleşmesini ve **ui.html** çatısı altında **tek input** + **tek tablo** paradigmasına uyarlanmasını zorunlu kılar. Sayfalar **iframe** veya **ortak modül importu** ile ui.html içinde koşturulabilir; ancak **gösterim** tek tabloya akar. Başlık/alan eşleşmeleri **xterimler.js** aracılığıyla standartlaştırılır; görünür başlıklar **HEADERS_TR** ile belirlenir. Bu set sonunda, buton/sekme aksiyonları **xbutonlar.js** güvenli bağlayıcıları ile garanti altına alınır; dinleyicisiz butonlar otomatik işaretlenip uyarı verir. Böylece “butona tıkladım, görünmedi” ve “sayfa ayrı çalışıyor” türü sorunlar biter. :contentReference[oaicite:73]{index=73} :contentReference[oaicite:74]{index=74}

**HTML ↔ JS Eşleşme Kuralı (örnekler):**

- `macsonucu.html` ↔ `macsonucu.js`
- `ciftesans.html` ↔ `ciftesans.js`
- `toplamgol.html` ↔ `toplamgol.js`
- `handikap.html` ↔ `handikap.js`
- `evsahibigol.html` ↔ `evsahibigol.js`
- `deplasmangol.html` ↔ `deplasmangol.js`
- `birinciyarigol.html` ↔ `birinciyarigol.js`
- `birinciyariciftesans.html` ↔ `birinciyariciftesans.js`
- `birinciyarikorneraraligi.html` ↔ `birinciyarikorneraraligi.js`
- `encokkorner.html` ↔ `encokkorner.js`
- `ToplamKornerAraligi.html` ↔ `ToplamKornerAraligi.js`
- `Ev_Sahibi_Korner_Alt_us.html` ↔ `Ev_Sahibi_Korner_Alt_us.js`
- `Deplasman_Korner_Alt_us.html` ↔ `Deplasman_Korner_Alt_us.js`
- `encokgololacakyari.html` ↔ `encokgololacakyari.js`
- `ikinciyarisonucu.html` ↔ `ikinciyarisonucu.js`
- `Macingerikalaninikimkazanir.html` ↔ `Macingerikalaninikimkazanir.js`
  *(İsim eşleşmesi ve ortak modül çağrımı önerisi)* :contentReference[oaicite:75]{index=75}

- [ ] **GÖREV 1:** Tüm HTML’ler **doc-hide** ile kendi inputlarını gizlesin. *AIAI:* `HTML.DocHide()`. :contentReference[oaicite:76]{index=76}  `<!-- B4-P1 2025-08-29T10:06:04.350Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:06:04.801Z test:2/3 -->`
- [ ] **GÖREV 2:** UI tek input: **textarea#odds**’tan veri gelir. *AIAI:* `Input.Single()`. :contentReference[oaicite:77]{index=77}  `<!-- B4-P1 2025-08-29T10:06:04.350Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:06:04.801Z test:2/3 -->`
- [ ] **GÖREV 3:** Eş isimli JS modülü import edilir. *AIAI:* `JS.Import(html↔js)`. :contentReference[oaicite:78]{index=78}  `<!-- B4-P1 2025-08-29T10:06:04.350Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:06:04.801Z test:2/3 -->`
- [ ] **GÖREV 4:** **xbutonlar.js** ile click/input bağlayıcıları güvencele. *AIAI:* `Bind.Safe()`. :contentReference[oaicite:79]{index=79}  `<!-- B4-P1 2025-08-29T10:06:04.350Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:06:04.801Z test:2/3 -->`
- [ ] **GÖREV 5:** Dinleyicisiz butona **data-dgm-status="no-listener"** yaz. *AIAI:* `DGM.Mark(NoListener)`. :contentReference[oaicite:80]{index=80}  `<!-- B4-P1 2025-08-29T10:06:04.350Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:06:04.801Z test:2/3 -->`
- [ ] **GÖREV 6:** `#qaReport` ve status bar güncellemelerini zorunlu kıl. *AIAI:* `QA.Status.Bind()`. :contentReference[oaicite:81]{index=81}  `<!-- B4-P1 2025-08-29T10:06:04.350Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:06:04.801Z test:2/3 -->`
- [ ] **GÖREV 7:** EN→TR başlıklar **HEADERS_TR** ile sabitlenir. *AIAI:* `Headers.Fixed()`. :contentReference[oaicite:82]{index=82}  `<!-- B4-P1 2025-08-29T10:06:04.350Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:06:04.801Z test:2/3 -->`
- [ ] **GÖREV 8:** `toCSV/TSV` export aktif. *AIAI:* `Export.Enable()`. :contentReference[oaicite:83]{index=83}  `<!-- B4-P1 2025-08-29T10:06:04.350Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:06:04.801Z test:2/3 -->`
- [ ] **GÖREV 9:** “Kart” üretimi **TABLE_UI_ONLY** ile kapalıdır. *AIAI:* `Cards.Off()`. :contentReference[oaicite:84]{index=84}  `<!-- B4-P1 2025-08-29T10:06:04.350Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:06:04.801Z test:2/3 -->`
- [ ] **GÖREV 10:** `Market Workbench` ile tablo filtrelenir. *AIAI:* `Workbench.Filter()`. :contentReference[oaicite:85]{index=85}  `<!-- B4-P1 2025-08-29T10:06:04.350Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:06:04.801Z test:2/3 -->`

**TEST PAKETİ — TP4:**`TP4-01-doc-hide.html`, `TP4-02-bind-safe.js`, `TP4-03-dgm-mark.js`, `TP4-04-headers-fixed.js`, `TP4-05-cards-off.js`.**Koş:** DGM uyarısı yakalanırsa test seti bağlayıcıyı tekrar kurup dener. *AIAI:* `Test.Retry(≤3)`.

- [ ] **GÖREV 11:** Tüm eşleşen pazarlar tabloya en az 1 satır katkı verir. *AIAI:* `Rows.Min(≥1/perMarket)`.  `<!-- B4-P1 2025-08-29T10:07:04.449Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:07:04.779Z test:2/3 -->`
- [ ] **GÖREV 12:** “Sadece bahis içeriği” taşımayan JS’ler tabloya yazmaz. *AIAI:* `Core.Skip()`.  `<!-- B4-P1 2025-08-29T10:07:04.449Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:07:04.779Z test:2/3 -->`
- [ ] **GÖREV 13:** `Implied/Fair/EV/Our/SD` alanları boş kalmaz (hesapla/türet). *AIAI:* `Fields.FillAll()`. :contentReference[oaicite:86]{index=86}  `<!-- B4-P1 2025-08-29T10:07:04.449Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:07:04.779Z test:2/3 -->`
- [ ] **GÖREV 14:** ARIA rolleri: `status`, `log`, `tablist` doğrulanır. *AIAI:* `A11y.Validate()`. :contentReference[oaicite:87]{index=87}  `<!-- B4-P1 2025-08-29T10:07:04.449Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:07:04.779Z test:2/3 -->`
- [ ] **GÖREV 15:** “Görünmeyen dgm” etiketi eklenir (opacity:0). *AIAI:* `DGM.Add()`. :contentReference[oaicite:88]{index=88}  `<!-- B4-P1 2025-08-29T10:07:04.449Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:07:04.779Z test:2/3 -->`
- [ ] **GÖREV 16:** Network 200 ve cache-bust denetimi yapılır. *AIAI:* `Net.Ok(200)`. :contentReference[oaicite:89]{index=89}  `<!-- B4-P1 2025-08-29T10:07:04.449Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:07:04.779Z test:2/3 -->`
- [ ] **GÖREV 17:** Eski akışa dönüş için **__TABLE_UI_ONLY=false** anahtarı hazır. *AIAI:* `Mode.Rollback()`. :contentReference[oaicite:90]{index=90}  `<!-- B4-P1 2025-08-29T10:07:04.449Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:07:04.779Z test:2/3 -->`
- [ ] **GÖREV 18:** Tooltip/başlıklar tamamen TR’dir. *AIAI:* `I18N.TR()`. :contentReference[oaicite:91]{index=91}  `<!-- B4-P1 2025-08-29T10:07:04.449Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:07:04.779Z test:2/3 -->`
- [ ] **GÖREV 19:** `sanitizeOppSummary()` gürültüyü bastırır. *AIAI:* `Sanitize.Run()`. :contentReference[oaicite:92]{index=92}  `<!-- B4-P1 2025-08-29T10:07:04.449Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:07:04.779Z test:2/3 -->`
- [ ] **GÖREV 20:** `renderAggregate()` tek kaynaklıdır (xtablolala pasif). *AIAI:* `Render.Single()`. :contentReference[oaicite:93]{index=93}  `<!-- B4-P1 2025-08-29T10:07:04.449Z test:2/3 -->`  `<!-- B4-P2 2025-08-29T10:07:04.779Z test:2/3 -->`

---

## GÖREV SETİ-5 — **QA, TEST, KOŞUM DEFTERİ & SELF-HEAL**

**AMAÇ (≥100 kelime):** Bu set, tüm otomasyonun **gözlemlenebilir**, **test edilebilir** ve **kendini onaran** bir döngü ile işletilmesini garanti eder. Her 10 görevde bir **Test Paketi** oluşturulur ve **C:\codes\bahis\test** altında isimlendirilir. Testler PS1 üzerinden `ui.html`’i farklı bayraklarla açıp **veri enjekte edilmesini**, **opp:summary**’nin ateşlenmesini, **tablonun dolmasını**, **QA/status**’un güncellenmesini ve **ARIA** uyumunu kontrol eder. Başarısızlık halinde en fazla **3 deneme** ile **AUTO/cache-bust/LS** yeniden uygulanır. Tüm sonuçlar **logs** klasörüne yazılır ve **“Tamamlandı”** durumuyla sonlandırılır. Böylece “açtım ama görünmedi” gibi belirsizlikler sistematik olarak giderilir. :contentReference[oaicite:94]{index=94}

- [ ] **GÖREV 1:** Test çerçevesi: PS1 runner + DOM probe (Invoke-WebView/Edge). *AIAI:* `Test.Framework()`.  `<!-- B5-P1 2025-08-29T10:06:05.193Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:06:05.639Z test:2/3 -->`
- [ ] **GÖREV 2:** `TP*-*-ps1-launch-ok` açılış testlerini koştur. *AIAI:* `Test.Run(launch)`.  `<!-- B5-P1 2025-08-29T10:06:05.193Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:06:05.639Z test:2/3 -->`
- [ ] **GÖREV 3:** `#odds` alanında **SampleData.text** var mı kontrol et. *AIAI:* `Assert.OddsFilled()`. :contentReference[oaicite:95]{index=95}  `<!-- B5-P1 2025-08-29T10:06:05.193Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:06:05.639Z test:2/3 -->`
- [ ] **GÖREV 4:** `opp:summary` sonrası **rowCount≥1** assert et. *AIAI:* `Assert.Rows≥1()`. :contentReference[oaicite:96]{index=96}  `<!-- B5-P1 2025-08-29T10:06:05.193Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:06:05.639Z test:2/3 -->`
- [ ] **GÖREV 5:** **HEADERS_TR** başlıklarını doğrula. *AIAI:* `Assert.Headers(TR)`. :contentReference[oaicite:97]{index=97}  `<!-- B5-P1 2025-08-29T10:06:05.193Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:06:05.639Z test:2/3 -->`
- [ ] **GÖREV 6:** EV desc sıralamasını denetle. *AIAI:* `Assert.Sort(EV↓)`. :contentReference[oaicite:98]{index=98}  `<!-- B5-P1 2025-08-29T10:06:05.193Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:06:05.639Z test:2/3 -->`
- [ ] **GÖREV 7:** QA özet ve “Tamamlandı” durumunu doğrula. *AIAI:* `Assert.QA&Status()`. :contentReference[oaicite:99]{index=99}  `<!-- B5-P1 2025-08-29T10:06:05.193Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:06:05.639Z test:2/3 -->`
- [ ] **GÖREV 8:** DGM işareti/dinleyicisiz uyarılarını ara. *AIAI:* `Assert.DGM()`. :contentReference[oaicite:100]{index=100}  `<!-- B5-P1 2025-08-29T10:06:05.193Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:06:05.639Z test:2/3 -->`
- [ ] **GÖREV 9:** ARIA rolleri ve live bölgelerini doğrula. *AIAI:* `Assert.ARIA()`. :contentReference[oaicite:101]{index=101}  `<!-- B5-P1 2025-08-29T10:06:05.193Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:06:05.639Z test:2/3 -->`
- [ ] **GÖREV 10:** CSV/TSV export çıktılarını kıyasla. *AIAI:* `Assert.Export()`. :contentReference[oaicite:102]{index=102}  `<!-- B5-P1 2025-08-29T10:06:05.193Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:06:05.639Z test:2/3 -->`

**TEST PAKETİ — TP5:**`TP5-01-rows≥1.js`, `TP5-02-headers.js`, `TP5-03-evsort.js`, `TP5-04-qa-status.js`, `TP5-05-aria-live.js`.**Koş:** Başarısızlıkta **AUTO/cache-bust/LS** tekrar ayarlanır, en fazla 3 döngü. *AIAI:* `Test.Retry(≤3)`.

- [ ] **GÖREV 11:** Tüm testler `logs\TP*-*.log` dosyalarına yazılır. *AIAI:* `Logs.Write()`.  `<!-- B5-P1 2025-08-29T10:07:05.135Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:07:05.468Z test:2/3 -->`
- [ ] **GÖREV 12:** PS1, **--noConfirm** benzeri modda hiçbir onay sormaz. *AIAI:* `PS1.NoConfirm()`.  `<!-- B5-P1 2025-08-29T10:07:05.135Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:07:05.468Z test:2/3 -->`
- [ ] **GÖREV 13:** Hata/uyarılar `console.warn/error` ile standardize edilir. *AIAI:* `Log.Std()`. :contentReference[oaicite:103]{index=103}  `<!-- B5-P1 2025-08-29T10:07:05.135Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:07:05.468Z test:2/3 -->`
- [ ] **GÖREV 14:** Geri alma anahtarı ile eski akış test edilebilir. *AIAI:* `Mode.Toggle()`. :contentReference[oaicite:104]{index=104}  `<!-- B5-P1 2025-08-29T10:07:05.135Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:07:05.468Z test:2/3 -->`
- [ ] **GÖREV 15:** “Boş görünüm” olursa örnek fallback göster. *AIAI:* `UI.EmptyFallback()`. :contentReference[oaicite:105]{index=105}  `<!-- B5-P1 2025-08-29T10:07:05.135Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:07:05.468Z test:2/3 -->`
- [ ] **GÖREV 16:** **Market Workbench** seçimleri LS’de kalıcıdır. *AIAI:* `LS.Persist(SELECTED)`. :contentReference[oaicite:106]{index=106}  `<!-- B5-P1 2025-08-29T10:07:05.135Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:07:05.468Z test:2/3 -->`
- [ ] **GÖREV 17:** **Ticker Top5** içeriği satır sayısından türetilir. *AIAI:* `Ticker.Sync()`. :contentReference[oaicite:107]{index=107}  `<!-- B5-P1 2025-08-29T10:07:05.135Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:07:05.468Z test:2/3 -->`
- [ ] **GÖREV 18:** NaN/Infinity girdileri güvenli biçimde kesilir. *AIAI:* `Num.Clean()`. :contentReference[oaicite:108]{index=108}  `<!-- B5-P1 2025-08-29T10:07:05.135Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:07:05.468Z test:2/3 -->`
- [ ] **GÖREV 19:** İsim eşlemesi olmayan HTML’ler uyarı üretir. *AIAI:* `Warn.UnmappedHTML()`. :contentReference[oaicite:109]{index=109}  `<!-- B5-P1 2025-08-29T10:07:05.135Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:07:05.468Z test:2/3 -->`
- [ ] **GÖREV 20:** Final: “Tamamlandı” + satır/analiz süresi QA özetinde. *AIAI:* `Finalize.Summary()`. :contentReference[oaicite:110]{index=110}  `<!-- B5-P1 2025-08-29T10:07:05.135Z test:2/3 -->`  `<!-- B5-P2 2025-08-29T10:07:05.468Z test:2/3 -->`

---

# REVİZYON DURUMU — UI.html (Plan Uyum Kayıtları)
- [x] 14 sütunlu excel tablo başlıkları standartlaştırıldı — REVİZE EDİLDİ !!!
- [x] Sticky thead + tek tbody idempotent render ile sağlandı — REVİZE EDİLDİ !!!
- [x] Trafik ışığı (row-green / row-yellow / row-red) ve emoji gösterimi uygulandı — REVİZE EDİLDİ !!!
- [x] Filtre çubuğu: metin, Min Edge%, Min Kelly%, Risk seçimi eklendi — REVİZE EDİLDİ !!!E EDİLDİ !!!
- [x] Orchestrator → accepted + sd.js/sampleData.js fallback zinciri kuruldu — REVİZE EDİLDİ !!!
- [x] CSV export (data-action="export-csv") harici bağlayıcıyla uyumlu bırakıldı — REVİZE EDİLDİ !!!
- [x] TSV export yerel üretim ve indirme uygulandı — REVİZE EDİLDİ !!! bırakıldı — REVİZE EDİLDİ !!!
- [x] Sıralama (edge desc varsayılan) ve kolon başlıklarında ▲/▼ ok gösterimi eklendi — REVİZE EDİLDİ !!!
- [x] Filtre/sort durumunun localStorage’a kaydı ve geri yüklenmesi sağlandı — REVİZE EDİLDİ !!!DİLDİ !!!
- [x] NaN/Infinity koruması “−” ve warn sınıfı ile görünür hale getirildi — REVİZE EDİLDİ !!!!!!
- [x] Market çoklu filtre (virgüllü) eklendi — REVİZE EDİLDİ !!!getirildi — REVİZE EDİLDİ !!!
- [x] Yarı filtresi (1H/2H/FT) eklendi — REVİZE EDİLDİ !!!Dİ !!!
- [x] Dakika aralığı filtresi eklendi — REVİZE EDİLDİ !!!!
- [x] Kolon görünürlüğü seçici ve kalıcılığı eklendi — REVİZE EDİLDİ !!!
- [x] Sayfalama (boyut seçimi, prev/next, bilgi) eklendi — REVİZE EDİLDİ !!!
- [x] TSV export filtreli ve sayfalı veriyi indiriyor — REVİZE EDİLDİ !!!!!!
- [x] Durum/istatü çubuğu kapsamı genişletildi — REVİZE EDİLDİ !!!LDİ !!!
- [x] Eşik ayarlarının (Edge yeşil/sarı) UI’dan değiştirilebilmesi — REVİZE EDİLDİ !!!
- [x] Kolon presetleri (Tümü/Minimal/Risk) — REVİZE EDİLDİ !!!mesi — REVİZE EDİLDİ !!!
- [x] Satır detay aç/kapa (alt satır) — REVİZE EDİLDİ !!!İ !!!
- [x] Seçili satırları CSV kopyalama — REVİZE EDİLDİ !!!!
- [x] URL parametresinden sort/filtre yükleme — REVİZE EDİLDİ !!!
- [x] Yazdırma dostu CSS (@media print) — REVİZE EDİLDİ !!!Dİ !!!
- [x] ARIA canlı durum alanı (erişilebilirlik) — REVİZE EDİLDİ !!!
- [x] TSV export dosya adına/ilk satıra ISO zaman damgası ekleme — REVİZE EDİLDİ !!!
- [x] Filtre çiplerinin tıklanarak temizlenmesi — REVİZE EDİLDİ !!!REVİZE EDİLDİ !!!
- [x] Sıfırlama işleminin kolon görünürlüğü ve eşikleri de varsayılaması — REVİZE EDİLDİ !!!
- [x] 15 satırlık geniş metin girdi alanı ve sd.js/sampleData.js’den otomatik doldurma — REVİZE EDİLDİ !!!- [X] Sıfırlama işleminin kolon görünürlüğü ve eşikleri de varsayılaması — REVİZE EDİLDİ !!!


- [x] UI’ye kod/HTML sızıntısını engellemek için kaçış/sanitize (escapeHTML, textContent tercih) — REVİZE EDİLDİ !!!
# REVİZYON DURUMU — UI.html (Bu Oturum 25 Madde)
- [x] 15 satırlık kaynak metin alanı (#src-input) — REVİZE EDİLDİ !!!
- [x] sd.js/sampleData.js’den otomatik doldurma — REVİZE EDİLDİ !!!
- [x] acquireData, #src-input metnini öncelikli işler — REVİZE EDİLDİ !!!
- [x] Hücre yazımı yalnız textContent ile yapılır — REVİZE EDİLDİ !!!
- [x] MAX_CELL_LEN ile uzun içerik kısaltma — REVİZE EDİLDİ !!!
- [x] Şüpheli içerik (function, <script, <) algılanıp bastırılır — REVİZE EDİLDİ !!!
- [x] Detay satırları render öncesi temizlenir — REVİZE EDİLDİ !!!
- [x] Kolon paneli dış tıklamada kapanır — REVİZE EDİLDİ !!!
- [x] Sayfa index/boyutu localStorage kalıcı — REVİZE EDİLDİ !!!
- [x] Tooltip/title’lar sanitize edilmiş metinden oluşur — REVİZE EDİLDİ !!!
- [x] TSV/CSV üretiminde hücre değerleri düz metin — REVİZE EDİLDİ !!!
- [x] UI durum mesajı aria-live’a da yazılır — REVİZE EDİLDİ !!!
- [x] Thead/tbody tekliği korunur, innerHTML ile toplu HTML satır üretimi yok — REVİZE EDİLDİ !!!
- [x] Fallback stub yalnız güvenli sabitlerden oluşur — REVİZE EDİLDİ !!!
- [x] Kaçış/sanitize ortak yardımcılar tanımlı — REVİZE EDİLDİ !!!
- [x] Kaynak textarea monospace + pre whitespace — REVİZE EDİLDİ !!!
- [x] Title overflow/ellipsis korunur — REVİZE EDİLDİ !!!
- [x] Render idempotent ve temiz açılır — REVİZE EDİLDİ !!!
- [x] Risk seviyesi yazımı (emoji+label) basit metin — REVİZE EDİLDİ !!!
- [x] Hata yakalama sessiz ve kırılma yok — REVİZE EDİLDİ !!!
- [x] sanitizeCell her sütunda uygulanır — REVİZE EDİLDİ !!!
- [x] State/Tags/Notes alanları sanitize edilir — REVİZE EDİLDİ !!!
- [x] Kullanıcı metni boşsa fallback zinciri korunur — REVİZE EDİLDİ !!!
- [x] grid tbody’yi yeniden kurmadan önce temizle — REVİZE EDİLDİ !!!
- [x] Plan uyumluluk etiketleri korunur — REVİZE EDİLDİ !!!

# REVİZYON DURUMU — UI.html (Güncel Tamamlananlar)
- [x] Tekil güvenli render: eski render zincirleri kaldırıldı — REVİZE EDİLDİ !!!
- [x] Satır doğrulama: yalnız nesne satırlar işlenir — REVİZE EDİLDİ !!!
- [x] Hücre yazımı textContent + sanitizeCell ile — REVİZE EDİLDİ !!!
- [x] Şüpheli içerik (function/const/<script) bastırılır — REVİZE EDİLDİ !!!
- [x] #src-input öncelikli akış ve otomatik sd/sample doldurma — REVİZE EDİLDİ !!!

# REVİZYON DURUMU — Ara Katman (Bu Oturum)
- [x] XXX111.ps1 yalnız C:\codes\bahis\futbol\ui.html’i açacak şekilde sabitlendi — REVİZE EDİLDİ !!!
- [x] arayüz_test.js sözdizimi hatası giderildi, main/exports dengelendi — REVİZE EDİLDİ !!!

# REVİZYON DURUMU — Bu Oturum
- [x] 15 satırlık #src-input ve sd.js/sampleData.js’den otomatik doldurma — REVİZE EDİLDİ !!!
- [x] Kod sızıntısı engellendi (yalnız textContent + sanitizeCell) — REVİZE EDİLDİ !!!
- [x] TP3-ButtonBindings futbol/ui.html’i yükleyecek şekilde düzeltildi — REVİZE EDİLDİ !!!
- [x] XXX111.ps1 sadece futbol/ui.html’i açacak şekilde sabitlendi — REVİZE EDİLDİ !!!
- [x] Eski oturumları otomatik sonlandır (Ctrl+C benzeri) — REVİZE EDİLDİ !!!
- [x] XXX111.ps1 tek hedef sayfa: C:\codes\bahis\futbol\ui.html — REVİZE EDİLDİ !!!
- [x] ui.html’de tbody’ye unsafe innerHTML/insertAdjacentHTML blokesi — REVİZE EDİLDİ !!!
- [x] Güvenli render: yalnız textContent, sanitizeCell, normalizeRows — REVİZE EDİLDİ !!!
- [x] MutationObserver guard ile tablo temizliği — REVİZE EDİLDİ !!!
