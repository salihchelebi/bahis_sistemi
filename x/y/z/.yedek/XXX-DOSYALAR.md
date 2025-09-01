#####################
DOSYA ADI : _efutbol_script_tmp.js

+ DOSYA KONUMU : C:\codes\bahis\futbol\js\_efutbol_script_tmp.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, geçici eFutbol betik akışını deneysel veri hazırlama, oran normalize etme, Poisson temelli tahmin, UI entegrasyonu ve CLI kancalarıyla çalıştırır; idempotent, izlenebilir, hata toleranslı, hızlı geri bildirimli ve kalite güvenceli prototipleme sürekli testli sağlar.
  // [ID:_efutbol_script_tmp] [ROLE:PIPELINE] [INPUT:ODDS] [OUTPUT:POSTERIOR] [SAFE:CLAMP]
  // [MODEL:POISSON] [PARSER:REGEX] [RENDER:TABLE] [QA:SUMMARY] [LOG:JSON]
  // [STATE:LIVE] [CFG:ENV] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV] [EXPORT:CSV]
  // [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: _efutbol_script_tmp.js
  // Konum: C:\codes\bahis\futbol\js\_efutbol_script_tmp.js
  // Yeni: Gerçek dakikayı Efutbola çeviren fonksiyon
  // Yeni: UI hesaplama işlemi
  // Helper: üçlü regex stratejisi (A: başlık+etiket+oran satırı, B: etiket arama + yakın oran, C: serbest eşleştirme)
  // patterns: {A: regex, B: regex, C: regex}
  #####################
+
+
+ DOSYA ADI : app.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\app.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, futbol uygulaması kabuğunu başlatır, yapılandırmayı yükler, pazar adaptörlerini bağlar, veri akışını yönetir, tablo/komponentleri render eder; güvenli buton bağlayıcıları, loglama, test kancaları, hata stratejileri ve idempotent güncellemelerle sağlam kullanıcı arayüzü sürekli performans izleme sağlar.
  // [ID:app] [ROLE:APP-SHELL] [INPUT:CFG+DATA] [OUTPUT:UI-STATE] [SAFE:GUARDS]
  // [MODEL:DISPATCH] [PARSER:ADAPTERS] [RENDER:VIEWS] [QA:HOOK] [LOG:EVENT]
  // [STATE:ROUTER] [CFG:OPTIONS] [CACHE:MEMO] [RETRY:ONFAIL] [FALLBACK:SOFT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:LAT] [EXPORT:TSV]
  // [DEP:RENDER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: app.js
  // Konum: C:\codes\bahis\futbol\js\app.js
  // js/app.js
  // === renderMod (UI) ===
  // Not: HTML’de arama input id’niz 'q' ise burayı 'q' yapın.
  #####################

  DOSYA ADI : birinciyariciftesans.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\birinciyariciftesans.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, Birinci Yarı Çifte Şans pazarını parse eder, devig uygular, Poisson-tabanlı yarı dağılımları hesaplar, olasılık/fair/edge/kelly üretir, tablo görünümü sağlar; idempotent render, loglama, test kancaları ve güvenli bağlayıcılarla UI entegrasyonu kalite güvencesi performans izleme sunar.
  // [ID:1Y-CIFTE] [ROLE:MARKET] [INPUT:ODDS] [OUTPUT:PROB] [SAFE:CHECKS]
  // [MODEL:POISSON-H1] [PARSER:LINES] [RENDER:TABLE] [QA:ACCEPT] [LOG:TRACE]
  // [STATE:MATCH] [CFG:THRESH] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
  // [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: birinciyariciftesans.js
  // Konum: C:\codes\bahis\futbol\js\birinciyariciftesans.js
  // birinciyariciftesans.js
  // Birinci Yarı Çifte Şans (1.Y 1-X, 1.Y 1-2, 1.Y X-2) için model
  // Bilimsel etki puanları ve kaynak bahisler
  // config (plan uyumlu)
  // yardımcılar
  // Over(line) ~ P(N >= ceil(line+small))
  #####################
  DOSYA ADI : birinciyarigol.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\birinciyarigol.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, Birinci Yarı Gol pazarında oranlardan λ tahmin eder, dağılımı kurar, P(>k) ve Yes/No türetir, devig/kalibrasyon uygular; tablo, QA kabul, log ve test kancalarıyla güvenilir bir yarı-odaklı analiz katmanı hızlı geribildirim idempotent render sağlar.
  // [ID:1Y-GOL] [ROLE:MARKET] [INPUT:OU-H1] [OUTPUT:PROB] [SAFE:EPS]
  // [MODEL:LAMBDA-H1] [PARSER:ODDS] [RENDER:ROW] [QA:LIMITS] [LOG:STEP]
  // [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:MARJ] [EXPORT:CSV]
  // [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: birinciyarigol.js
  // Konum: C:\codes\bahis\futbol\js\birinciyarigol.js
  // 1. Yarı Gol (Alt/Üst) — Standart model (birinciyariciftesans.js ile aynı şablon)
  // config (plan uyumlu)
  // yardımcılar
  // odds: [Over, Under] veya {over, under}
  // Over(line) ~ P(N >= ceil(line+ε))
  // iki-yollu: normalize(p^t * q^(1−t), 1−.)
  #####################
  DOSYA ADI : birinciyarikorneraraligi.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\birinciyarikorneraraligi.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, Birinci Yarı Korner Aralığı pazarında aralık kovalarını çözümler, olasılık kütlesi dağıtımı üretir, fair fiyatlar hesaplar, görünümü tabloya döker; loglama, QA denetimleri, test kancaları ve idempotent, güvenli render akışlarıyla UI entegrasyonu sürekli izleme sağlar.
  // [ID:1Y-KORNER-ARALIK] [ROLE:MARKET] [INPUT:KORNER] [OUTPUT:BUCKET] [SAFE:BND]
  // [MODEL:DIST] [PARSER:RANGE] [RENDER:GRID] [QA:VALID] [LOG:FLOW]
  // [STATE:AGG] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT-MOD]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
  // [DEP:KORNER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: birinciyarikorneraraligi.js
  // Konum: C:\codes\bahis\futbol\js\birinciyarikorneraraligi.js
  // birinciyarikorneraraligi.js
  // Bilimsel yüzdesel etki ağırlıkları ile model
  // config (plan uyumlu)
  // yardımcılar
  // odds: [Over, Under] veya {over, under}
  // Over(line) ~ P(N >= ceil(line+ε))
  // üç-yollu: normalize(p^t * q^(1−t)) üzerinde {r04, r56, r7p}
  // [0-4], [5-6], [7+]
  #####################
  DOSYA ADI : ciftesans.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\ciftesans.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, Çifte Şans pazarını oranlardan olasılığa çevirir, devig ve kalibrasyon uygular, Poisson/bileşik yöntemlerle tahminler üretir, tablo görünümüne yansıtır, güvenli bağlayıcılarla UI’ye entegre eder, test/QA kancalarıyla izlenebilirlik ve idempotent güncellemeler, performans metrikleri, loglama raporlama.
  // [ID:CIFTE] [ROLE:MARKET] [INPUT:ODDS] [OUTPUT:PROB] [SAFE:GUARDS]
  // [MODEL:FUSION] [PARSER:LINES] [RENDER:TABLE] [QA:ACCEPT] [LOG:TRACE]
  // [STATE:MATCH] [CFG:THRESH] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
  // [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: ciftesans.js
  // Konum: C:\codes\bahis\futbol\js\ciftesans.js
  // ciftesans.js
  // Çifte Şans (1X, 12, X2) — Standart model (birinciyariciftesans.js ile aynı şablon)
  // config (plan uyumlu)
  // yardımcılar
  // Over(line) ~ P(N >= ceil(line+ε))
  // 2D Poisson toplamı ile FT H/D/A
  // pH = (p1X + p12 − pX2)/2, pD = (p1X + pX2 − p12)/2, pA = (p12 + pX2 − p1X)/2
  #####################
  DOSYA ADI : Deplasman_Korner_Alt_us.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\Deplasman_Korner_Alt_us.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, Deplasman Korner Alt/Üst pazarında oranları devig ile olasılığa dönüştürür, dağılım/kova modelini kurar, fair/edge/kelly hesaplar, Excel-benzeri tabloda sunar, UI bağlayıcılarıyla güvenli etkileşim sağlar, test/QA ve loglama, idempotent güncelleme mekanizmaları uygular.
  // [ID:DEP-KOR-AU] [ROLE:MARKET] [INPUT:KORNER-ODDS] [OUTPUT:BUCKET] [SAFE:BND]
  // [MODEL:DIST] [PARSER:RANGE] [RENDER:GRID] [QA:VALID] [LOG:FLOW]
  // [STATE:AGG] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT-MOD]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
  // [DEP:KORNER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: Deplasman_Korner_Alt_us.js
  // Konum: C:\codes\bahis\futbol\js\Deplasman_Korner_Alt_us.js
  // Deplasman Korner Alt/Üst (FT) — Standart model (birinciyariciftesans.js ile aynı şablon)
  // config (plan uyumlu)
  // yardımcılar
  // odds: [Over, Under] veya {over, under}
  // Over(line) ~ P(N >= ceil(line+ε)) tek-değişken Poisson için
  #####################
  DOSYA ADI : deplasmangol.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\deplasmangol.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: deplasmangol.js
  // Konum: C:\codes\bahis\futbol\js\deplasmangol.js
  // deplasmangol.js
  // Deplasman gol modeli (1. yarı ve 2. yarı) — Standart model (birinciyariciftesans.js ile aynı şablon)
  // Bu modül, deplasman gol pazarında OU ve tekil gol olasılıklarını Poisson tabanlı hesaplar, devig/kalibrasyon ve kabul denetimleri uygular, edge/kelly ile fırsat tespit eder, tabloya yansıtır, güvenli UI bağlayıcıları, test/QA kancaları ve log/rapor idempotent akış sunar.
  // [ID:DEP-GOL] [ROLE:MARKET] [INPUT:OU/TT] [OUTPUT:PROB] [SAFE:EPS]
  // [MODEL:POISSON] [PARSER:ODDS] [RENDER:ROW] [QA:LIMITS] [LOG:STEP]
  // [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:MARJ] [EXPORT:CSV]
  // [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // config (plan uyumlu)
  // yardımcılar
  #####################
  DOSYA ADI : DeplasmanHerikiYariyidaKazanir.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\DeplasmanHerikiYariyidaKazanir.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, Deplasman Her İki Yarıyı da Kazanır pazarını yarı başına Poisson dağılımlarıyla modelleyip P(A1>A2) çarpımıyla Yes/No hesaplar, devig/kalibrasyon uygular, fair/edge/kelly üretir, tabloya yansıtır, kabul testleri, log/QA ve idempotent render sağlar.
  // [ID:AWY-BOTH-HALVES] [ROLE:MARKET] [INPUT:ODDS+STATE] [OUTPUT:YES/NO] [SAFE:CLAMP]
  // [MODEL:HALF-POIS] [PARSER:LINES] [RENDER:TABLE] [QA:ASSERT] [LOG:TRACE]
  // [STATE:MATCH] [CFG:TILT] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
  // [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: DeplasmanHerikiYariyidaKazanir.js
  // Konum: C:\codes\bahis\futbol\js\DeplasmanHerikiYariyidaKazanir.js
  // DeplasmanHerikiYariyidaKazanir.js
  // Bilimsel yüzdesel etki (EffectWeights) ve model çıktısı
  // Deplasman Her İki Yarıyı da Kazanır marketi için
  // Model fonksiyonu: Deplasman Her İki Yarıyı da Kazanır
  // inputData: tüm market oranları ve istatistikler
  // Her marketin etkisi EffectWeights ile çarpılır, normalize edilir
  // Fırsat tablosu
  // UI için tablo çıktısı
  #####################
  DOSYA ADI : eFootball.browser.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\eFootball.browser.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, tarayıcıda eFootball özel UI başlatır, veri akışını bağlar, render ve buton bağlayıcılarını kurar, performans/metrik izler, hataları tolere edip loglar, smoke/test kancaları sağlar; idempotent tablo günceller, export uyumluluğu ve QA görünürlük alanlarını yönetir, raporlar üretir.
  // [ID:EFUTBOL-BROWSER] [ROLE:APP] [INPUT:CFG+DATA] [OUTPUT:UI] [SAFE:GUARDS]
  // [MODEL:DISPATCH] [PARSER:ADAPTERS] [RENDER:VIEWS] [QA:HOOK] [LOG:EVENT]
  // [STATE:ROUTER] [CFG:OPTIONS] [CACHE:MEMO] [RETRY:ONFAIL] [FALLBACK:SOFT]
  // [HOOK:UI] [HOOK:CLI] [TEST:SMOKE] [METRIC:LAT] [EXPORT:TSV]
  // [DEP:RENDER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: eFootball.browser.js
  // Konum: C:\codes\bahis\futbol\js\eFootball.browser.js
  // eFootball.browser.js — Browser wrapper (50 madde uyumlu, ince bağlayıcı)
  // 1) Çekirdek modüllere ince bağ: yalnız DOM ve akış
  // Opsiyonel modüller için güvenli temerrütler + dinamik import
  // Gömülü örnek veri (sd.js yoksa kullanılacak)
  // new URL ile sağlam çözünürlük (özellikle file:// ve farklı serverlarda)
  // 2) Merkezi ayarlar ve log konfigürasyonu
  // 6) i18n metinleri (çok dillilik için anahtarlar)
  #####################
  DOSYA ADI : eFootball.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\eFootball.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, eFootball çekirdek mantığını sağlar: veri hazırlama, normalize, model orkestrasyonu, tablo render ve export; UI bağlayıcılarını yönetir, test/QA kancaları ve log altyapısı içerir, idempotent güncellemeler ve performans metrikleriyle güvenilir çalışır, fallback stratejileri uygular, raporlama üretir.
  // [ID:EFUTBOL] [ROLE:CORE] [INPUT:TEXT/ODDS] [OUTPUT:POST/VIEW] [SAFE:GUARDS]
  // [MODEL:FUSION] [PARSER:REGEX] [RENDER:TABLE] [QA:SUMMARY] [LOG:JSON]
  // [STATE:LIVE] [CFG:ENV] [CACHE:MEMO] [RETRY:3X] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:EV] [EXPORT:CSV]
  // [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: eFootball.js
  // Konum: C:\codes\bahis\futbol\js\eFootball.js
  // eFootball.js
  // Regex parsing utilities for futbol odds parsing (T1 implementation)
  // Güvenli sayı normalizasyonu: boşlukları kaldır, virgülü noktaya çevir, fazla noktaları sadeleştir
  // 1.90 gibi standardı tut
  // Parse Maç Sonucu (1 X 2) — returns {found, odds:[o1,oX,o2], method, raw}
  // Method A: explicit header + three-column odds line
  // Method B: nearby label 'MS' then three numbers
  // Method D: MS 1 / MS X / MS 2 başlıkları ve altındaki oranlar
  // Method E: başlık + satır aralıklı üç sayı (tab/çoklu boşluk toleranslı)
  // Method F: Inline tek satır: "MS: 1 2.05 | X 3.20 | 2 3.60"
  // Method C (fallback): dokümandaki ilk üç sayı (olasılık)
  // Parse OU 2.5 (Alt/Üst) — returns {found, odds:[alt, over], method, raw}
  // Method A: explicit 2,5 Gol Alt/Üst header with Alt/Üst on next line
  // Method B: find 'Alt' and 'Üst' nearby
  #####################
  DOSYA ADI : encokgololacakyari.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\encokgololacakyari.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: encokgololacakyari.js
  // Konum: C:\codes\bahis\futbol\js\encokgololacakyari.js
  // encokgololacakyari.js
  // En çok gol olacak yarı (1.Y, Eşit, 2.Y) için model
  // Bilimsel etki puanları ve kaynak bahisler
  // Bu modül, en çok gol olacak yarıyı belirlemek için yarı bazlı gol dağılımları ve farklılık sinyalleri hesaplar, olasılık/fair metrikleri üretir, tabloya yansıtır, kabul/QA ve log mekanizması sağlar, performans ölçer, idempotent render ve güvenli UI bağlayıcılarıyla entegrasyon sunar, raporlama yapar.
  // [ID:MAX-GOL-YARI] [ROLE:MARKET] [INPUT:OU/HALF] [OUTPUT:PROB] [SAFE:EPS]
  // [MODEL:HALF-POIS] [PARSER:LINES] [RENDER:ROW] [QA:CHECK] [LOG:STEP]
  // [STATE:MATCH] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:DIFF] [EXPORT:CSV]
  // [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // En Çok Gol Olacak Yarı (1.Y, Eşit, 2.Y) — Standart model
  // config
  // helpers
  // state
  // 1) Prior (opsiyonel) — MostGoalsHalf
  // 2) λ1H ve λ2H tahmini
  // FT_OU + α
  #####################
  DOSYA ADI : encokkorner.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\encokkorner.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: encokkorner.js
  // Konum: C:\codes\bahis\futbol\js\encokkorner.js
  // encokkorner.js
  // Bilimsel yüzdesel etki ağırlıkları ile model
  // Bu modül, en çok korner pazarında olasılık kütlesi tahmin eder, taraf/yarı bazlı dağılımları birleştirir, fair/edge/kelly üretir, tablo görünümünde sunar, kabul/QA ve loglama uygular, performans takibi yapar, idempotent render ve güvenli UI bağlayıcılarıyla entegrasyon sağlar, export uyumludur.
  // [ID:MAX-KORNER] [ROLE:MARKET] [INPUT:KORNER] [OUTPUT:CHOICE] [SAFE:BND]
  // [MODEL:DIST] [PARSER:RANGE] [RENDER:GRID] [QA:VALID] [LOG:FLOW]
  // [STATE:AGG] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT-MOD]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
  // [DEP:KORNER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  #####################
  DOSYA ADI : Ev_Sahibi_Korner_Alt_us.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\Ev_Sahibi_Korner_Alt_us.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: Ev_Sahibi_Korner_Alt_us.js
  // Konum: C:\codes\bahis\futbol\js\Ev_Sahibi_Korner_Alt_us.js
  // Ev_Sahibi_Korner_Alt_us.js
  // Bilimsel yüzdesel etki ağırlıkları ile model
  // Bu modül, Ev Sahibi Korner Alt/Üst pazarında oranları devig edip olasılığa çevirir, kova dağılım modeliyle fair/edge/kelly hesaplar, tabloya yansıtır, QA/kabul ve loglama sağlar, performans ölçer, idempotent render ve güvenli UI bağlayıcılarıyla entegre eder, export uyumluluğu sağlar.
  // [ID:HOME-KOR-AU] [ROLE:MARKET] [INPUT:KORNER-ODDS] [OUTPUT:BUCKET] [SAFE:BND]
  // [MODEL:DIST] [PARSER:RANGE] [RENDER:GRID] [QA:VALID] [LOG:FLOW]
  // [STATE:AGG] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT-MOD]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
  // [DEP:KORNER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  #####################
  DOSYA ADI : EvDepGolYemedenKazanir.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\EvDepGolYemedenKazanir.js
+ DOSYA AÇIKLAMALARI:
  // Bu modül, ev veya deplasman gol yemeden kazanır pazarını MS+BTTS/OU sinyalleriyle birleştirir, olasılık ve fair metriklerini üretir, fırsat/edge/kelly belirler, tabloya işler, QA/kabul ve loglarla izlenebilirlik sağlar, idempotent render ve güvenli UI bağlayıcılarıyla entegrasyon sunar.
  // [ID:CLEAN-WIN] [ROLE:MARKET] [INPUT:MS+BTTS] [OUTPUT:YES/NO] [SAFE:CLAMP]
  // [MODEL:FUSION] [PARSER:LINES] [RENDER:TABLE] [QA:ASSERT] [LOG:TRACE]
  // [STATE:MATCH] [CFG:TILT] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
  // [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Ev/Deplasman Gol Yemeden Kazanır — Parser (ESM) + ROM füzyonu
  // Bilimsel etki puanları ve kaynak bahisler (pazara özgü varsayılan)
  // Helpers
  // Parser
  // Beklenen: seçim satırı "Evet  Hayır" + oran satırı
  // ====== ROM Füzyonu ======
  // Bu pazarda “Gol yemeden kazanır” için basit sezgi:
  // - "Evet": ilgili taraf kazanma ihtimali (H veya A) ve KG=Yok eğilimiyle yükselir.
  // - "Hayır": tersi. KG sinyali yoksa prior 0.5 alınır.
  #####################
  DOSYA ADI : evsahibigol.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\evsahibigol.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, ev sahibi gol atar pazarını oranlardan olasılığa çevirip devig/kalibrasyon uygular, Poisson temelli lambda çıkarımıyla fırsat/edge/kelly metrikleri üretir, tabloya yansıtır; UI bağlayıcıları, log/QA ve idempotent render ile güvenilir analiz sağlar.
  // [ID:EV-GOL] [ROLE:MARKET] [INPUT:OU/TT] [OUTPUT:PROB] [SAFE:EPS]
  // [MODEL:POISSON] [PARSER:LINES] [RENDER:ROW] [QA:CHECK] [LOG:STEP]
  // [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
  // [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: evsahibigol.js
  // Konum: C:\codes\bahis\futbol\js\evsahibigol.js
  // evsahibigol.js
  // Ev sahibi gol modeli (1. yarı ve 2. yarı)
  // Bilimsel etki puanları ve kaynak bahisler
  // Ev Sahibi Gol (1. yarı ve 2. yarı) — Standart model
  // config
  // helpers
  // state
  // 1) Marketler → prior ve çizgiler
  // 2) λ invert (1H & 2H)
  // EWMA (varsa)
  // 3) Disiplin ve clamp
  #####################
  DOSYA ADI : EvSahibiHerİkiYariyidaKazanir.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\EvSahibiHerİkiYariyidaKazanir.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, ev sahibi her iki yarıyı da kazanır pazarını yarı-bazlı Poisson ile modelleyip Yes/No olasılıkları çıkarır, devig/kalibrasyon ve kelly uygular; tablo/QA/log ve idempotent render ile güvenli UI entegrasyonu, tutarlı raporlama ve testlenebilirlik sunar.
  // [ID:HWBH] [ROLE:MARKET] [INPUT:ODDS+STATE] [OUTPUT:YES/NO] [SAFE:CLAMP]
  // [MODEL:HALF-POIS] [PARSER:LINES] [RENDER:TABLE] [QA:ASSERT] [LOG:TRACE]
  // [STATE:MATCH] [CFG:TILT] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
  // [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: EvSahibiHerİkiYariyidaKazanir.js
  // Konum: C:\codes\bahis\futbol\js\EvSahibiHerİkiYariyidaKazanir.js
  // EvSahibiHerİkiYariyidaKazanir.js
  // Bilimsel yüzdesel etki (EffectWeights) ve model çıktısı
  // Ev Sahibi Her İki Yarıyı da Kazanır marketi için
  // Ev Sahibi Her İki Yarıyı da Kazanır — Standart model (Yes/No)
  // Model fonksiyonu: Ev Sahibi Her İki Yarıyı da Kazanır
  // inputData: tüm market oranları ve istatistikler
  // Her marketin etkisi EffectWeights ile çarpılır, normalize edilir
  #####################
  DOSYA ADI : handikap.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\handikap.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, handikap pazarında farklı fark çizgelerini olasılığa dönüştürür, dağılım ve normalize işlemleriyle fair/edge/kelly hesaplar, tabloya yansıtır; kabul/QA denetimleri, log ve idempotent render ile güvenilir, açıklanabilir ve tekrarlanabilir çıktı sağlar.
  // [ID:HANDICAP] [ROLE:MARKET] [INPUT:LINES] [OUTPUT:PROB] [SAFE:BND]
  // [MODEL:DIST] [PARSER:RANGE] [RENDER:GRID] [QA:VALID] [LOG:FLOW]
  // [STATE:PREMATCH] [CFG:SPREADS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
  // [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: handikap.js
  // Konum: C:\codes\bahis\futbol\js\handikap.js
  // handikap.js
  // Handikaplı Maç Sonucu (HMS1/HMSX/HMS2) — Standart model
  // config
  // helpers
  // HMS1: H−A > h, HMSX: H−A == h (tam sayı h), HMS2: H−A < h
  // state
  // 1) HMS devig (opsiyonel) → priorHMS ve line
  // 2) FT_OU → λ_total_FT
  #####################
  DOSYA ADI : HangiTakimKacFarklaKazanir.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\HangiTakimKacFarklaKazanir.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, fark bazlı kazanma pazarını skor farkı dağılımları üzerinden çözümler, olasılık ve fair metrikleri üretir, tablo görünümü ve QA denetimleri sağlar; loglama, idempotent render ve güvenli UI bağlayıcılarıyla sorunsuz, tekrarlanabilir analiz akışı oluşturur.
  // [ID:WIN-MARGIN] [ROLE:MARKET] [INPUT:ODDS] [OUTPUT:BUCKET] [SAFE:BND]
  // [MODEL:DIFF-DIST] [PARSER:LINES] [RENDER:GRID] [QA:CHECK] [LOG:TRACE]
  // [STATE:MATCH] [CFG:BINS] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EDGE] [EXPORT:CSV]
  // [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Hangi Takım Kaç Farkla Kazanır? — Parser (ESM) + ROM füzyonu
  // Bilimsel etki puanları ve kaynak bahisler (pazara özgü varsayılan)
  // Helpers
  // Parser
  // ====== Ek: EffectWeights normalize ======
  // ====== ROM Füzyonu ======
  #####################
  DOSYA ADI : hangiyariencokornerolacak.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\hangiyariencokornerolacak.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, hangi yarıda en çok korner olacağını tahmin etmek için kova/PMF yaklaşımıyla olasılıkları hesaplar, fair/edge metrikleri üretir; tablo/QA/log ve idempotent render akışıyla UI uyumlu, açıklanabilir ve testlenebilir çıktı sağlar.
  // [ID:MAX-KORNER-YARI] [ROLE:MARKET] [INPUT:KORNER] [OUTPUT:CHOICE] [SAFE:BND]
  // [MODEL:DIST] [PARSER:RANGE] [RENDER:GRID] [QA:VALID] [LOG:FLOW]
  // [STATE:MATCH] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT-MOD]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
  // [DEP:KORNER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: hangiyariencokornerolacak.js
  // Konum: C:\codes\bahis\futbol\js\hangiyariencokornerolacak.js
  // hangiyariencokornerolacak.js
  // Bilimsel yüzdesel etki (EffectWeights) ve model çıktısı
  // 2.Y 1, 2.Y X, 2.Y 2 ve diğer fırsatlar için
  // Model fonksiyonu: 2.Y 1, 2.Y X, 2.Y 2 ve diğer fırsatlar
  // inputData: tüm market oranları ve istatistikler
  // Basit örnek model: (daha sonra gelişmiş formüller eklenebilir)
  // Her marketin etkisi EffectWeights ile çarpılır, normalize edilir
  // Basit model: inputData[market] * weight
  #####################
  DOSYA ADI : IlkYariMacSonucu.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\IlkYariMacSonucu.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, ilk yarı maç sonucu pazarında 1/X/2 olasılıklarını Poisson’dan türetir, devig/kalibrasyon uygular, fair/edge/kelly hesaplar; tabloya yansıtır, QA/log ve idempotent render ile güvenli UI entegrasyonu sağlar, performans izler, test kancaları sunar.
  // [ID:IY-MS] [ROLE:MARKET] [INPUT:OU-H1] [OUTPUT:P(1/X/2)] [SAFE:EPS]
  // [MODEL:POIS-H1] [PARSER:LINES] [RENDER:ROW] [QA:ASSERT] [LOG:TRACE]
  // [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV] [EXPORT:CSV]
  // [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // İlk Yarı / Maç Sonucu — Parser (ESM) + ROM füzyonu
  // Bilimsel etki puanları ve kaynak bahisler (pazara özgü varsayılan)
  // Helpers
  // Parser
  // ====== Ek: EffectWeights normalize ======
  // ====== ROM Füzyonu ======
  // Yeni: tüm seçimler üzerinde devig (odds → pOddSel normalize)
  #####################
  DOSYA ADI : ikinciyarisonucu.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\ikinciyarisonucu.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, ikinci yarı sonucu pazarında 1/X/2 olasılıklarını yarı-bazlı Poisson ile hesaplar, devig/kalibrasyon uygular, fair/edge/kelly üretir; tablo/QA/log ve idempotent render ile güvenli UI entegrasyonu, tekrarlanabilir analiz akışı ve raporlama sağlar.
  // [ID:2Y-MS] [ROLE:MARKET] [INPUT:OU-H2] [OUTPUT:P(1/X/2)] [SAFE:EPS]
  // [MODEL:POIS-H2] [PARSER:LINES] [RENDER:ROW] [QA:ASSERT] [LOG:TRACE]
  // [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
  // [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: ikinciyarisonucu.js
  // Konum: C:\codes\bahis\futbol\js\ikinciyarisonucu.js
  // ikinciyarisonucu.js
  // 2. Yarı Sonucu — Standart model
  // FT λ ve MS payı
  // 2H μ/ν
  // UI
  // Acceptance
  #####################
  DOSYA ADI : ilkYari_Mac_Skoru.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\ilkYari_Mac_Skoru.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, ilk yarı/maç skoru pazarını birlikte değerlendirir, ortak dağılım üzerinden skor olasılıklarını üretir, fair/edge hesaplar; tabloya işler, kabul/QA ve log mekanizmalarıyla izlenebilirlik sağlar, idempotent render ve güvenli UI entegrasyonuna uygundur, testlenebilir.
  // [ID:IY_MSCORE] [ROLE:MARKET] [INPUT:LINES] [OUTPUT:JOINT-PMF] [SAFE:BND]
  // [MODEL:BIVAR-POIS] [PARSER:RANGE] [RENDER:GRID] [QA:CHECK] [LOG:TRACE]
  // [STATE:PREMATCH] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
  // [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: ilkYari_Mac_Skoru.js
  // Konum: C:\codes\bahis\futbol\js\ilkYari_Mac_Skoru.js
  // İlk Yarı / Maç Sonucu (HT/FT — 9 seçenek) — Standart model
  // config
  // yardımcılar
  // 9 outcome order: HH, HD, HA, DH, DD, DA, AH, AD, AA
  // state
  #####################
  DOSYA ADI : joker.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\joker.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, joker yardımcı işlevleri sağlar: veri/regex yardımcıları, güvenli bağlayıcılar, idempotent UI güncellemeleri, küçük test kancaları ve loglama; farklı pazar modüllerince paylaşılabilir, esnek ve hafif bir yardımcı katmandır, bakım kolaylığı ve tekrar kullanılabilirlik sunar.
  // [ID:JOKER-UTIL] [ROLE:UTIL] [INPUT:MISC] [OUTPUT:HELPERS] [SAFE:GUARDS]
  // [MODEL:NONE] [PARSER:REGEX] [RENDER:UI-HELP] [QA:N/A] [LOG:TRACE]
  // [STATE:ANY] [CFG:OPTIONS] [CACHE:NONE] [RETRY:N/A] [FALLBACK:SOFT]
  // [HOOK:UI] [HOOK:CLI] [TEST:SMOKE] [METRIC:NONE] [EXPORT:N/A]
  // [DEP:SHARED] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: joker.js
  // Konum: C:\codes\bahis\futbol\js\joker.js
  // joker.js
  // birinciyarigol.js, macsonucu.js ve handikap.js modellerini test eden protokol scripti
  // Test verisi - Birinci Yarı Gol Modeli
  // Test verisi - Maç Sonucu Modeli
  // Test verisi - Handikap Modeli
  #####################
  DOSYA ADI : karsilikligol.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\karsilikligol.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, karşılıklı gol var/yok pazarını OU/MS sinyalleriyle birleştirerek olasılık/fair metriklerini üretir, edge/kelly tespit eder; tabloya yansıtır, QA/kabul ve loglama sağlar, idempotent render ve güvenli UI bağlayıcılarıyla uyumlu, test edilebilir çıktı üretir.
  // [ID:BTTS] [ROLE:MARKET] [INPUT:MS+OU] [OUTPUT:YES/NO] [SAFE:CLAMP]
  // [MODEL:FUSION] [PARSER:LINES] [RENDER:TABLE] [QA:ASSERT] [LOG:TRACE]
  // [STATE:MATCH] [CFG:TILT] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
  // [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
  // [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]
  /* BÖY + %BAH (20 madde) — Karşılıklı Gol (BTTS)

### Dosya: ui.js

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\js\ui.js` konumunda bulunur ve `ui.html` sayfasının tüm dinamik işlevselliğini ve kullanıcı etkileşim mantığını yöneten beyin olarak görev yapar. Sayfa yüklendiğinde veri kaynaklarını kontrol etmek, kullanıcıların filtreleme, arama ve sıralama gibi eylemlerine yanıt vermek ve bu eylemler sonucunda elde edilen veriyi işleyerek HTML tablosunu dinamik olarak yeniden çizmek gibi kritik görevleri üstlenir. Mantığın HTML'den tamamen ayrılması, kodun daha modüler, test edilebilir ve yönetilebilir olmasını sağlar.

**İçerik Analizi (AI için):**

* **1. DOM Yardımcıları:** Sık kullanılan `document.querySelector` işlevi için `$` adında bir kısayol fonksiyonu tanımlanmıştır.
* **2. Global Durum (State):** Uygulamanın o anki durumunu tutan `allRows`, `sortKey`, `sortDir`, `pageIdx` gibi değişkenler tanımlanmıştır.
* **3. Yapılandırma Yükleme:** `loadConfigFromURL` fonksiyonu, sayfa URL'sindeki parametreleri (örn: sıralama bilgisi) okuyarak uygulamanın başlangıç durumunu ayarlar.
* **4. Geri Bildirim Mekanizması:** `setStatus` fonksiyonu, kullanıcıya işlemlerin durumu hakkında (örn: "Analiz tamamlandı") görsel ve erişilebilir geri bildirim sağlar.
* **5. Güvenlik ve Temizleme:** `sanitizeCell` ve `normalizeRows` fonksiyonları, dış kaynaklardan gelen veriyi potansiyel olarak tehlikeli kodlardan (XSS) arındırmak ve tutarlı bir veri yapısına dönüştürmek için kullanılır.
* **6. Veri Yükleme Zinciri:** `loadInputChain` fonksiyonu, kullanıcı tarafından girilen metin, bir metin dosyasından `fetch` ile çekilen veri veya diğer JavaScript modüllerinden `import` edilen veri gibi birden çok potansiyel kaynaktan öncelik sırasına göre veri yükler.
* **7. Veri Dönüştürme:** `flattenMarkets` fonksiyonu, iç içe geçmiş ham pazar verisini, tablonun satırlarına karşılık gelecek düz bir nesne dizisine dönüştürür.
* **8. DOM Güvenliği:** `hardenTBody` ve `guardBody` gibi IIFE (Immediately Invoked Function Expression) blokları, `innerHTML`'in tehlikeli kullanımını engelleyerek ve DOM manipülasyonlarını gözlemleyerek güvenlik katmanı ekler.
* **9. Dinamik Render Motoru:** `render` fonksiyonu, `DocumentFragment` kullanarak verimli bir şekilde DOM güncellemeleri yapar. Bu, yüzlerce satırın yeniden çizilmesi sırasında tarayıcının yavaşlamasını engeller.
* **10. Sıralama Mantığı:** Tablo başlıklarına tıklanınca `sortKey` ve `sortDir` durum değişkenlerini güncelleyerek veriyi yeniden sıralar ve render eder.
* **11. Filtreleme Mantığı:** `applyFilters` (henüz tam kodlanmamış) fonksiyonu, kullanıcının girdiği arama terimleri ve filtre seçeneklerine göre `allRows` dizisini filtrelemek için tasarlanmıştır.
* **12. Olay Yöneticileri (Event Listeners):** Sayfadaki butonlar, giriş alanları ve seçiciler gibi interaktif elementlere olay dinleyicileri atayarak kullanıcı etkileşimlerini yakalar ve ilgili fonksiyonları tetikler.
* **13. Ana İşlem Akışı:** `analyzeAndRender` fonksiyonu, veri yükleme, işleme, dönüştürme ve render etme adımlarını bir araya getiren ana orkestrasyon fonksiyonudur.
* **14. Başlatma (Initialization):** `DOMContentLoaded` olay dinleyicisi, sayfa tamamen yüklendiğinde uygulamanın ilk durumunu kuran ve gerekli fonksiyonları çağıran giriş noktasıdır.

### Dosya: ui.js

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\js\ui.js` konumunda bulunur ve `ui.html` sayfasının tüm dinamik işlevselliğini ve kullanıcı etkileşim mantığını yöneten beyin olarak görev yapar. Sayfa yüklendiğinde veri kaynaklarını kontrol etmek, kullanıcıların filtreleme, arama ve sıralama gibi eylemlerine yanıt vermek ve bu eylemler sonucunda elde edilen veriyi işleyerek HTML tablosunu dinamik olarak yeniden çizmek gibi kritik görevleri üstlenir. Mantığın HTML'den tamamen ayrılması, kodun daha modüler, test edilebilir ve yönetilebilir olmasını sağlar.

**İçerik Analizi (AI için):**
***1. DOM Yardımcıları:** Sık kullanılan `document.querySelector` işlevi için `$` adında bir kısayol fonksiyonu tanımlanmıştır.
***2. Global Durum (State):** Uygulamanın o anki durumunu tutan `allRows`, `sortKey`, `sortDir`, `pageIdx` gibi değişkenler tanımlanmıştır.
***3. Yapılandırma Yükleme:**`loadConfigFromURL` fonksiyonu, sayfa URL'sindeki parametreleri (örn: sıralama bilgisi) okuyarak uygulamanın başlangıç durumunu ayarlar.
***4. Geri Bildirim Mekanizması:**`setStatus` fonksiyonu, kullanıcıya işlemlerin durumu hakkında (örn: "Analiz tamamlandı") görsel ve erişilebilir geri bildirim sağlar.
***5. Güvenlik ve Temizleme:**`sanitizeCell` ve `normalizeRows` fonksiyonları, dış kaynaklardan gelen veriyi potansiyel olarak tehlikeli kodlardan (XSS) arındırmak ve tutarlı bir veri yapısına dönüştürmek için kullanılır.
***6. Veri Yükleme Zinciri:**`loadInputChain` fonksiyonu, kullanıcı tarafından girilen metin, bir metin dosyasından `fetch` ile çekilen veri veya diğer JavaScript modüllerinden `import` edilen veri gibi birden çok potansiyel kaynaktan öncelik sırasına göre veri yükler.
***7. Veri Dönüştürme:**`flattenMarkets` fonksiyonu, iç içe geçmiş ham pazar verisini, tablonun satırlarına karşılık gelecek düz bir nesne dizisine dönüştürür.
***8. DOM Güvenliği:**`hardenTBody` ve `guardBody` gibi IIFE (Immediately Invoked Function Expression) blokları, `innerHTML`'in tehlikeli kullanımını engelleyerek ve DOM manipülasyonlarını gözlemleyerek güvenlik katmanı ekler.
***9. Dinamik Render Motoru:**`render` fonksiyonu, `DocumentFragment` kullanarak verimli bir şekilde DOM güncellemeleri yapar. Bu, yüzlerce satırın yeniden çizilmesi sırasında tarayıcının yavaşlamasını engeller.
***10. Sıralama Mantığı:** Tablo başlıklarına tıklanınca `sortKey` ve `sortDir` durum değişkenlerini güncelleyerek veriyi yeniden sıralar ve render eder.
***11. Filtreleme Mantığı:**`applyFilters` (henüz tam kodlanmamış) fonksiyonu, kullanıcının girdiği arama terimleri ve filtre seçeneklerine göre `allRows` dizisini filtrelemek için tasarlanmıştır.
***12. Olay Yöneticileri (Event Listeners):** Sayfadaki butonlar, giriş alanları ve seçiciler gibi interaktif elementlere olay dinleyicileri atayarak kullanıcı etkileşimlerini yakalar ve ilgili fonksiyonları tetikler.
***13. Ana İşlem Akışı:**`analyzeAndRender` fonksiyonu, veri yükleme, işleme, dönüştürme ve render etme adımlarını bir araya getiren ana orkestrasyon fonksiyonudur.
***14. Başlatma (Initialization):**`DOMContentLoaded` olay dinleyicisi, sayfa tamamen yüklendiğinde uygulamanın ilk durumunu kuran ve gerekli fonksiyonları çağıran giriş noktasıdır.

### Dosya: ui.js

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\js\ui.js` konumunda bulunur ve `ui.html` sayfasının tüm dinamik işlevselliğini ve kullanıcı etkileşim mantığını yöneten beyin olarak görev yapar. Sayfa yüklendiğinde veri kaynaklarını kontrol etmek, kullanıcıların filtreleme, arama ve sıralama gibi eylemlerine yanıt vermek ve bu eylemler sonucunda elde edilen veriyi işleyerek HTML tablosunu dinamik olarak yeniden çizmek gibi kritik görevleri üstlenir. Mantığın HTML'den tamamen ayrılması, kodun daha modüler, test edilebilir ve yönetilebilir olmasını sağlar.

**İçerik Analizi (AI için):**
***1. DOM Yardımcıları:** Sık kullanılan `document.querySelector` işlevi için `$` adında bir kısayol fonksiyonu tanımlanmıştır.
***2. Global Durum (State):** Uygulamanın o anki durumunu tutan `allRows`, `sortKey`, `sortDir`, `pageIdx` gibi değişkenler tanımlanmıştır.
***3. Yapılandırma Yükleme:**`loadConfigFromURL` fonksiyonu, sayfa URL'sindeki parametreleri (örn: sıralama bilgisi) okuyarak uygulamanın başlangıç durumunu ayarlar.
***4. Geri Bildirim Mekanizması:**`setStatus` fonksiyonu, kullanıcıya işlemlerin durumu hakkında (örn: "Analiz tamamlandı") görsel ve erişilebilir geri bildirim sağlar.
***5. Güvenlik ve Temizleme:**`sanitizeCell` ve `normalizeRows` fonksiyonları, dış kaynaklardan gelen veriyi potansiyel olarak tehlikeli kodlardan (XSS) arındırmak ve tutarlı bir veri yapısına dönüştürmek için kullanılır.
***6. Veri Yükleme Zinciri:**`loadInputChain` fonksiyonu, kullanıcı tarafından girilen metin, bir metin dosyasından `fetch` ile çekilen veri veya diğer JavaScript modüllerinden `import` edilen veri gibi birden çok potansiyel kaynaktan öncelik sırasına göre veri yükler.
***7. Veri Dönüştürme:**`flattenMarkets` fonksiyonu, iç içe geçmiş ham pazar verisini, tablonun satırlarına karşılık gelecek düz bir nesne dizisine dönüştürür.
***8. DOM Güvenliği:**`hardenTBody` ve `guardBody` gibi IIFE (Immediately Invoked Function Expression) blokları, `innerHTML`'in tehlikeli kullanımını engelleyerek ve DOM manipülasyonlarını gözlemleyerek güvenlik katmanı ekler.
***9. Dinamik Render Motoru:**`render` fonksiyonu, `DocumentFragment` kullanarak verimli bir şekilde DOM güncellemeleri yapar. Bu, yüzlerce satırın yeniden çizilmesi sırasında tarayıcının yavaşlamasını engeller.
***10. Sıralama Mantığı:** Tablo başlıklarına tıklanınca `sortKey` ve `sortDir` durum değişkenlerini güncelleyerek veriyi yeniden sıralar ve render eder.
***11. Filtreleme Mantığı:**`applyFilters` (henüz tam kodlanmamış) fonksiyonu, kullanıcının girdiği arama terimleri ve filtre seçeneklerine göre `allRows` dizisini filtrelemek için tasarlanmıştır.
***12. Olay Yöneticileri (Event Listeners):** Sayfadaki butonlar, giriş alanları ve seçiciler gibi interaktif elementlere olay dinleyicileri atayarak kullanıcı etkileşimlerini yakalar ve ilgili fonksiyonları tetikler.
***13. Ana İşlem Akışı:**`analyzeAndRender` fonksiyonu, veri yükleme, işleme, dönüştürme ve render etme adımlarını bir araya getiren ana orkestrasyon fonksiyonudur.
***14. Başlatma (Initialization):**`DOMContentLoaded` olay dinleyicisi, sayfa tamamen yüklendiğinde uygulamanın ilk durumunu kuran ve gerekli fonksiyonları çağıran giriş noktasıdır.

### Dosya: ui.js

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\js\ui.js` konumunda bulunur ve `ui.html` sayfasının tüm dinamik işlevselliğini ve kullanıcı etkileşim mantığını yöneten beyin olarak görev yapar. Sayfa yüklendiğinde veri kaynaklarını kontrol etmek, kullanıcıların filtreleme, arama ve sıralama gibi eylemlerine yanıt vermek ve bu eylemler sonucunda elde edilen veriyi işleyerek HTML tablosunu dinamik olarak yeniden çizmek gibi kritik görevleri üstlenir. Mantığın HTML'den tamamen ayrılması, kodun daha modüler, test edilebilir ve yönetilebilir olmasını sağlar.

**İçerik Analizi (AI için):**
***1. DOM Yardımcıları:** Sık kullanılan `document.querySelector` işlevi için `$` adında bir kısayol fonksiyonu tanımlanmıştır.
***2. Global Durum (State):** Uygulamanın o anki durumunu tutan `allRows`, `sortKey`, `sortDir`, `pageIdx` gibi değişkenler tanımlanmıştır.
***3. Yapılandırma Yükleme:**`loadConfigFromURL` fonksiyonu, sayfa URL'sindeki parametreleri (örn: sıralama bilgisi) okuyarak uygulamanın başlangıç durumunu ayarlar.
***4. Geri Bildirim Mekanizması:**`setStatus` fonksiyonu, kullanıcıya işlemlerin durumu hakkında (örn: "Analiz tamamlandı") görsel ve erişilebilir geri bildirim sağlar.
***5. Güvenlik ve Temizleme:**`sanitizeCell` ve `normalizeRows` fonksiyonları, dış kaynaklardan gelen veriyi potansiyel olarak tehlikeli kodlardan (XSS) arındırmak ve tutarlı bir veri yapısına dönüştürmek için kullanılır.
***6. Veri Yükleme Zinciri:**`loadInputChain` fonksiyonu, kullanıcı tarafından girilen metin, bir metin dosyasından `fetch` ile çekilen veri veya diğer JavaScript modüllerinden `import` edilen veri gibi birden çok potansiyel kaynaktan öncelik sırasına göre veri yükler.
***7. Veri Dönüştürme:**`flattenMarkets` fonksiyonu, iç içe geçmiş ham pazar verisini, tablonun satırlarına karşılık gelecek düz bir nesne dizisine dönüştürür.
***8. DOM Güvenliği:**`hardenTBody` ve `guardBody` gibi IIFE (Immediately Invoked Function Expression) blokları, `innerHTML`'in tehlikeli kullanımını engelleyerek ve DOM manipülasyonlarını gözlemleyerek güvenlik katmanı ekler.
***9. Dinamik Render Motoru:**`render` fonksiyonu, `DocumentFragment` kullanarak verimli bir şekilde DOM güncellemeleri yapar. Bu, yüzlerce satırın yeniden çizilmesi sırasında tarayıcının yavaşlamasını engeller.
***10. Sıralama Mantığı:** Tablo başlıklarına tıklanınca `sortKey` ve `sortDir` durum değişkenlerini güncelleyerek veriyi yeniden sıralar ve render eder.
***11. Filtreleme Mantığı:**`applyFilters` (henüz tam kodlanmamış) fonksiyonu, kullanıcının girdiği arama terimleri ve filtre seçeneklerine göre `allRows` dizisini filtrelemek için tasarlanmıştır.
***12. Olay Yöneticileri (Event Listeners):** Sayfadaki butonlar, giriş alanları ve seçiciler gibi interaktif elementlere olay dinleyicileri atayarak kullanıcı etkileşimlerini yakalar ve ilgili fonksiyonları tetikler.
***13. Ana İşlem Akışı:**`analyzeAndRender` fonksiyonu, veri yükleme, işleme, dönüştürme ve render etme adımlarını bir araya getiren ana orkestrasyon fonksiyonudur.
***14. Başlatma (Initialization):**`DOMContentLoaded` olay dinleyicisi, sayfa tamamen yüklendiğinde uygulamanın ilk durumunu kuran ve gerekli fonksiyonları çağıran giriş noktasıdır.

### Dosya: ui.css

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\css\ui.css` konumunda bulunur. Temel amacı, `ui.html` belgesinin tüm görsel sunum katmanını tek bir merkezde toplamaktır. HTML'in sadece iskelet yapıyla ilgilenmesini sağlarken, bu CSS dosyası renkler, boşluklar, yazı tipleri, elementlerin yerleşimi ve hatta animasyonlar gibi tüm stil kurallarını tanımlar. Bu "içerik ve sunumun ayrılması" prensibi, kodun okunabilirliğini artırır, bakımını kolaylaştırır ve gelecekteki tasarım değişikliklerinin sadece bu dosyayı düzenleyerek yapılabilmesine olanak tanır.

**İçerik Analizi (AI için):**
***1. Tema Değişkenleri:**`:root` seçicisi içinde `--bg`, `--fg`, `--border` gibi CSS özel değişkenleri tanımlanarak açık/koyu mod gibi temalandırma yetenekleri için bir altyapı kurulmuştur.
***2. Global Stiller:**`body` için varsayılan `font-family`, arka plan ve metin renkleri atanmıştır.
***3. Toolbar Yerleşimi:**`#toolbar` için `position: sticky` kullanılarak sayfa kaydırıldığında bile üstte sabit kalması sağlanmıştır. `display: flex` ile içindeki elementler esnek bir şekilde hizalanmıştır.
***4. Excel Tablo Yapısı:**`.excel` sınıfı, ana tabloya `width: 100%` ve `table-layout: fixed` gibi temel Excel benzeri görünüm özelliklerini verir.
***5. Sabit Başlıklar:**`.excel thead th` için `position: sticky` ve `top: 56px` değerleri, tablo içeriği kaydırılırken başlıkların görünür kalmasını sağlar.
***6. Hücre Stilleri:**`tbody td` için iç boşluk (`padding`), metin taşmasını önlemek için `overflow: hidden` ve `text-overflow: ellipsis` kuralları tanımlanmıştır.
***7. Zebra Desen:**`tbody tr:nth-child(even)` kuralı ile tablodaki çift sıralı satırlara farklı bir arka plan rengi verilerek okunabilirlik artırılmıştır.
***8. Koşullu Vurgu:**`.row-green`, `.row-yellow`, `.row-red` sınıfları, satırları belirli veri koşullarına göre (örneğin risk seviyesi) renklendirmek için kullanılır.
***9. Seçim Vurgusu:**`.sel` sınıfı, tıklandığında bir satırın etrafında belirgin bir çerçeve (`outline`) gösterir.
***10. Yardımcı Sınıflar:**`.sr` (ekran okuyucular için) gibi yardımcı sınıflar, erişilebilirlik için kullanılır ve elementleri görsel olarak gizler ama teknolojiye açık tutar.
***11. Panel Stilleri:**`#col-panel` ve `#pager` gibi UI bileşenleri için özel yerleşim ve görünürlük kuralları içerir.
***12. Buton Stilleri:**`#analyze-btn` gibi ana eylem butonları için belirgin font boyutu, renk, gölge ve `:hover` efekti gibi dikkat çekici stiller tanımlanmıştır.

```
### Dosya: ui.css

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\css\ui.css` konumunda bulunur. Temel amacı, `ui.html` belgesinin tüm görsel sunum katmanını tek bir merkezde toplamaktır. HTML'in sadece iskelet yapıyla ilgilenmesini sağlarken, bu CSS dosyası renkler, boşluklar, yazı tipleri, elementlerin yerleşimi ve hatta animasyonlar gibi tüm stil kurallarını tanımlar. Bu "içerik ve sunumun ayrılması" prensibi, kodun okunabilirliğini artırır, bakımını kolaylaştırır ve gelecekteki tasarım değişikliklerinin sadece bu dosyayı düzenleyerek yapılabilmesine olanak tanır.

**İçerik Analizi (AI için):**
*   **1. Tema Değişkenleri:** `:root` seçicisi içinde `--bg`, `--fg`, `--border` gibi CSS özel değişkenleri tanımlanarak açık/koyu mod gibi temalandırma yetenekleri için bir altyapı kurulmuştur.
*   **2. Global Stiller:** `body` için varsayılan `font-family`, arka plan ve metin renkleri atanmıştır.
*   **3. Toolbar Yerleşimi:** `#toolbar` için `position: sticky` kullanılarak sayfa kaydırıldığında bile üstte sabit kalması sağlanmıştır. `display: flex` ile içindeki elementler esnek bir şekilde hizalanmıştır.
*   **4. Excel Tablo Yapısı:** `.excel` sınıfı, ana tabloya `width: 100%` ve `table-layout: fixed` gibi temel Excel benzeri görünüm özelliklerini verir.
*   **5. Sabit Başlıklar:** `.excel thead th` için `position: sticky` ve `top: 56px` değerleri, tablo içeriği kaydırılırken başlıkların görünür kalmasını sağlar.
*   **6. Hücre Stilleri:** `tbody td` için iç boşluk (`padding`), metin taşmasını önlemek için `overflow: hidden` ve `text-overflow: ellipsis` kuralları tanımlanmıştır.
*   **7. Zebra Desen:** `tbody tr:nth-child(even)` kuralı ile tablodaki çift sıralı satırlara farklı bir arka plan rengi verilerek okunabilirlik artırılmıştır.
*   **8. Koşullu Vurgu:** `.row-green`, `.row-yellow`, `.row-red` sınıfları, satırları belirli veri koşullarına göre (örneğin risk seviyesi) renklendirmek için kullanılır.
*   **9. Seçim Vurgusu:** `.sel` sınıfı, tıklandığında bir satırın etrafında belirgin bir çerçeve (`outline`) gösterir.
*   **10. Yardımcı Sınıflar:** `.sr` (ekran okuyucular için) gibi yardımcı sınıflar, erişilebilirlik için kullanılır ve elementleri görsel olarak gizler ama teknolojiye açık tutar.
*   **11. Panel Stilleri:** `#col-panel` ve `#pager` gibi UI bileşenleri için özel yerleşim ve görünürlük kuralları içerir.
*   **12. Buton Stilleri:** `#analyze-btn` gibi ana eylem butonları için belirgin font boyutu, renk, gölge ve `:hover` efekti gibi dikkat çekici stiller tanımlanmıştır.

---

### Dosya: ui.js

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\js\ui.js` konumunda bulunur ve `ui.html` sayfasının tüm dinamik işlevselliğini ve kullanıcı etkileşim mantığını yöneten beyin olarak görev yapar. Sayfa yüklendiğinde veri kaynaklarını kontrol etmek, kullanıcıların filtreleme, arama ve sıralama gibi eylemlerine yanıt vermek ve bu eylemler sonucunda elde edilen veriyi işleyerek HTML tablosunu dinamik olarak yeniden çizmek gibi kritik görevleri üstlenir. Mantığın HTML'den tamamen ayrılması, kodun daha modüler, test edilebilir ve yönetilebilir olmasını sağlar.

**İçerik Analizi (AI için):**
*   **1. DOM Yardımcıları:** Sık kullanılan `document.querySelector` işlevi için `$` adında bir kısayol fonksiyonu tanımlanmıştır.
*   **2. Global Durum (State):** Uygulamanın o anki durumunu tutan `allRows`, `sortKey`, `sortDir`, `pageIdx` gibi değişkenler tanımlanmıştır.
*   **3. Yapılandırma Yükleme:** `loadConfigFromURL` fonksiyonu, sayfa URL'sindeki parametreleri (örn: sıralama bilgisi) okuyarak uygulamanın başlangıç durumunu ayarlar.
*   **4. Geri Bildirim Mekanizması:** `setStatus` fonksiyonu, kullanıcıya işlemlerin durumu hakkında (örn: "Analiz tamamlandı") görsel ve erişilebilir geri bildirim sağlar.
*   **5. Güvenlik ve Temizleme:** `sanitizeCell` ve `normalizeRows` fonksiyonları, dış kaynaklardan gelen veriyi potansiyel olarak tehlikeli kodlardan (XSS) arındırmak ve tutarlı bir veri yapısına dönüştürmek için kullanılır.
*   **6. Veri Yükleme Zinciri:** `loadInputChain` fonksiyonu, kullanıcı tarafından girilen metin, bir metin dosyasından `fetch` ile çekilen veri veya diğer JavaScript modüllerinden `import` edilen veri gibi birden çok potansiyel kaynaktan öncelik sırasına göre veri yükler.
*   **7. Veri Dönüştürme:** `flattenMarkets` fonksiyonu, iç içe geçmiş ham pazar verisini, tablonun satırlarına karşılık gelecek düz bir nesne dizisine dönüştürür.
*   **8. DOM Güvenliği:** `hardenTBody` ve `guardBody` gibi IIFE (Immediately Invoked Function Expression) blokları, `innerHTML`'in tehlikeli kullanımını engelleyerek ve DOM manipülasyonlarını gözlemleyerek güvenlik katmanı ekler.
*   **9. Dinamik Render Motoru:** `render` fonksiyonu, `DocumentFragment` kullanarak verimli bir şekilde DOM güncellemeleri yapar. Bu, yüzlerce satırın yeniden çizilmesi sırasında tarayıcının yavaşlamasını engeller.
*   **10. Sıralama Mantığı:** Tablo başlıklarına tıklanınca `sortKey` ve `sortDir` durum değişkenlerini güncelleyerek veriyi yeniden sıralar ve render eder.
*   **11. Filtreleme Mantığı:** `applyFilters` (henüz tam kodlanmamış) fonksiyonu, kullanıcının girdiği arama terimleri ve filtre seçeneklerine göre `allRows` dizisini filtrelemek için tasarlanmıştır.
*   **12. Olay Yöneticileri (Event Listeners):** Sayfadaki butonlar, giriş alanları ve seçiciler gibi interaktif elementlere olay dinleyicileri atayarak kullanıcı etkileşimlerini yakalar ve ilgili fonksiyonları tetikler.
*   **13. Ana İşlem Akışı:** `analyzeAndRender` fonksiyonu, veri yükleme, işleme, dönüştürme ve render etme adımlarını bir araya getiren ana orkestrasyon fonksiyonudur.
*   **14. Başlatma (Initialization):** `DOMContentLoaded` olay dinleyicisi, sayfa tamamen yüklendiğinde uygulamanın ilk durumunu kuran ve gerekli fonksiyonları çağıran giriş noktasıdır.
```


```
### Dosya: ui.css

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\css\ui.css` konumunda bulunur. Temel amacı, `ui.html` belgesinin tüm görsel sunum katmanını tek bir merkezde toplamaktır. HTML'in sadece iskelet yapıyla ilgilenmesini sağlarken, bu CSS dosyası renkler, boşluklar, yazı tipleri, elementlerin yerleşimi ve hatta animasyonlar gibi tüm stil kurallarını tanımlar. Bu "içerik ve sunumun ayrılması" prensibi, kodun okunabilirliğini artırır, bakımını kolaylaştırır ve gelecekteki tasarım değişikliklerinin sadece bu dosyayı düzenleyerek yapılabilmesine olanak tanır.

**İçerik Analizi (AI için):**
*   **1. Tema Değişkenleri:** `:root` seçicisi içinde `--bg`, `--fg`, `--border` gibi CSS özel değişkenleri tanımlanarak açık/koyu mod gibi temalandırma yetenekleri için bir altyapı kurulmuştur.
*   **2. Global Stiller:** `body` için varsayılan `font-family`, arka plan ve metin renkleri atanmıştır.
*   **3. Toolbar Yerleşimi:** `#toolbar` için `position: sticky` kullanılarak sayfa kaydırıldığında bile üstte sabit kalması sağlanmıştır. `display: flex` ile içindeki elementler esnek bir şekilde hizalanmıştır.
*   **4. Excel Tablo Yapısı:** `.excel` sınıfı, ana tabloya `width: 100%` ve `table-layout: fixed` gibi temel Excel benzeri görünüm özelliklerini verir.
*   **5. Sabit Başlıklar:** `.excel thead th` için `position: sticky` ve `top: 56px` değerleri, tablo içeriği kaydırılırken başlıkların görünür kalmasını sağlar.
*   **6. Hücre Stilleri:** `tbody td` için iç boşluk (`padding`), metin taşmasını önlemek için `overflow: hidden` ve `text-overflow: ellipsis` kuralları tanımlanmıştır.
*   **7. Zebra Desen:** `tbody tr:nth-child(even)` kuralı ile tablodaki çift sıralı satırlara farklı bir arka plan rengi verilerek okunabilirlik artırılmıştır.
*   **8. Koşullu Vurgu:** `.row-green`, `.row-yellow`, `.row-red` sınıfları, satırları belirli veri koşullarına göre (örneğin risk seviyesi) renklendirmek için kullanılır.
*   **9. Seçim Vurgusu:** `.sel` sınıfı, tıklandığında bir satırın etrafında belirgin bir çerçeve (`outline`) gösterir.
*   **10. Yardımcı Sınıflar:** `.sr` (ekran okuyucular için) gibi yardımcı sınıflar, erişilebilirlik için kullanılır ve elementleri görsel olarak gizler ama teknolojiye açık tutar.
*   **11. Panel Stilleri:** `#col-panel` ve `#pager` gibi UI bileşenleri için özel yerleşim ve görünürlük kuralları içerir.
*   **12. Buton Stilleri:** `#analyze-btn` gibi ana eylem butonları için belirgin font boyutu, renk, gölge ve `:hover` efekti gibi dikkat çekici stiller tanımlanmıştır.

---

### Dosya: ui.js

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\js\ui.js` konumunda bulunur ve `ui.html` sayfasının tüm dinamik işlevselliğini ve kullanıcı etkileşim mantığını yöneten beyin olarak görev yapar. Sayfa yüklendiğinde veri kaynaklarını kontrol etmek, kullanıcıların filtreleme, arama ve sıralama gibi eylemlerine yanıt vermek ve bu eylemler sonucunda elde edilen veriyi işleyerek HTML tablosunu dinamik olarak yeniden çizmek gibi kritik görevleri üstlenir. Mantığın HTML'den tamamen ayrılması, kodun daha modüler, test edilebilir ve yönetilebilir olmasını sağlar.

**İçerik Analizi (AI için):**
*   **1. DOM Yardımcıları:** Sık kullanılan `document.querySelector` işlevi için `$` adında bir kısayol fonksiyonu tanımlanmıştır.
*   **2. Global Durum (State):** Uygulamanın o anki durumunu tutan `allRows`, `sortKey`, `sortDir`, `pageIdx` gibi değişkenler tanımlanmıştır.
*   **3. Yapılandırma Yükleme:** `loadConfigFromURL` fonksiyonu, sayfa URL'sindeki parametreleri (örn: sıralama bilgisi) okuyarak uygulamanın başlangıç durumunu ayarlar.
*   **4. Geri Bildirim Mekanizması:** `setStatus` fonksiyonu, kullanıcıya işlemlerin durumu hakkında (örn: "Analiz tamamlandı") görsel ve erişilebilir geri bildirim sağlar.
*   **5. Güvenlik ve Temizleme:** `sanitizeCell` ve `normalizeRows` fonksiyonları, dış kaynaklardan gelen veriyi potansiyel olarak tehlikeli kodlardan (XSS) arındırmak ve tutarlı bir veri yapısına dönüştürmek için kullanılır.
*   **6. Veri Yükleme Zinciri:** `loadInputChain` fonksiyonu, kullanıcı tarafından girilen metin, bir metin dosyasından `fetch` ile çekilen veri veya diğer JavaScript modüllerinden `import` edilen veri gibi birden çok potansiyel kaynaktan öncelik sırasına göre veri yükler.
*   **7. Veri Dönüştürme:** `flattenMarkets` fonksiyonu, iç içe geçmiş ham pazar verisini, tablonun satırlarına karşılık gelecek düz bir nesne dizisine dönüştürür.
*   **8. DOM Güvenliği:** `hardenTBody` ve `guardBody` gibi IIFE (Immediately Invoked Function Expression) blokları, `innerHTML`'in tehlikeli kullanımını engelleyerek ve DOM manipülasyonlarını gözlemleyerek güvenlik katmanı ekler.
*   **9. Dinamik Render Motoru:** `render` fonksiyonu, `DocumentFragment` kullanarak verimli bir şekilde DOM güncellemeleri yapar. Bu, yüzlerce satırın yeniden çizilmesi sırasında tarayıcının yavaşlamasını engeller.
*   **10. Sıralama Mantığı:** Tablo başlıklarına tıklanınca `sortKey` ve `sortDir` durum değişkenlerini güncelleyerek veriyi yeniden sıralar ve render eder.
*   **11. Filtreleme Mantığı:** `applyFilters` (henüz tam kodlanmamış) fonksiyonu, kullanıcının girdiği arama terimleri ve filtre seçeneklerine göre `allRows` dizisini filtrelemek için tasarlanmıştır.
*   **12. Olay Yöneticileri (Event Listeners):** Sayfadaki butonlar, giriş alanları ve seçiciler gibi interaktif elementlere olay dinleyicileri atayarak kullanıcı etkileşimlerini yakalar ve ilgili fonksiyonları tetikler.
*   **13. Ana İşlem Akışı:** `analyzeAndRender` fonksiyonu, veri yükleme, işleme, dönüştürme ve render etme adımlarını bir araya getiren ana orkestrasyon fonksiyonudur.
*   **14. Başlatma (Initialization):** `DOMContentLoaded` olay dinleyicisi, sayfa tamamen yüklendiğinde uygulamanın ilk durumunu kuran ve gerekli fonksiyonları çağıran giriş noktasıdır.
```


1) BÖY: BTTS oranlarından de-vig prior (Yes/No).
2) BÖY: FT_OU üzeri olasılığından λ_total_FT tersleme (bisection).
3) BÖY: MS’ten home share s = pH/(pH+pA) klipsli (0.1..0.9).
4) BÖY: μ = λ*s, ν = λ-μ hesapları (Poisson parametreleri).
5) BÖY: Kapalı form BTTS = 1 - e^-μ - e^-ν + e^-(μ+ν).
6) BÖY: Geometrik kalibrasyon (sqrt(core*prior)) ve normalizasyon.
7) BÖY: Posterior harmanı (weights.prior/pois/calib).
8) BÖY: Fair odds, edge ve Kelly stake hesabı.
9) BÖY: Acceptance kontrolleri (posterior aralık/ toplam, fair uyumu).
10) BÖY: EWMA/discipline/tilt kancaları için genişletilebilir yapı.
11) %BAH: Pazar esnek girişi (array/obj) ve robust parse.
12) %BAH: Eksik veri durumunda güvenli default (0.5/0.5).
13) %BAH: UI dışa vurum tablo üretici (getBTTSTable).
14) %BAH: Parametre aşırı yükleme (paramsOverride.weights) ile strateji değişimi.
15) %BAH: Hata/uyarı log’ları tanılama amaçlı.
16) %BAH: Vig kaynağı farklılaştırılabilir (GG alias desteği).
17) %BAH: İleri aşamada ROM entegrasyonu için arayüz uyumu.
18) %BAH: Dakika/score/reds alanlarını taşımaya uygun signature.
19) %BAH: NaN ve negatif korumaları (EPS, clamp).
20) %BAH: Tek sorumluluk ilkesi; DOM ve render’dan bağımsız çekirdek.
    */
    // Telif Hakkı © 2025 Salih Çelebi
    // Ticari kullanım yasaktır.
    // Dosya: karsilikligol.js
    // Konum: C:\codes\bahis\futbol\js\karsilikligol.js
    // karsilikligol.js
    // Karşılıklı Gol (BTTS) — Standart model (Evet/Hayır)
    // Prior (BTTS)
    // MS + FT_OU → μ/ν
    // Çekirdek BTTS
    #####################
    DOSYA ADI : Macingerikalaninikimkazanir.js

+ DOSYA KONUMU : C:\codes\bahis\futbol\js\Macingerikalaninikimkazanir.js
+ DOSYA AÇIKLAMALARI:
  /* BÖY + %BAH (20 madde) — Maçın Geri Kalanını Kim Kazanır?

1) BÖY: De-vig (MS ve ROM_WDW) ile piyasa olasılıklarının vig-sizleştirilmesi.
2) BÖY: FT_OU (2.5 vb.) üzeri olasılıktan toplam λ_total_FT tersleme (bisection).
3) BÖY: CE (cross-entropy) minimizasyonu ile λ bölüşümü (μ,ν) (home/away oranı).
4) BÖY: Kalan süre oranı share = tRemain/90 ile μ_rem, ν_rem projeksiyonu.
5) BÖY: Kırmızı kart disiplin etkileri (redOffense, redOpponent) ve λ clamp (maks. sapma).
6) BÖY: Poisson 2D tekli sonuç olasılıkları → H/D/A olasılıkları.
7) BÖY: Geometrik blend (calib) ile prior ve çekirdek harmanı.
8) BÖY: Posterior karışımı (weights.prior/pois/calib/tilt) ile nihai olasılık.
9) BÖY: Fair odds, edge ve Kelly stake önerisi.
10) BÖY: EWMA (ρ) ile λ_total_FT yumuşatma (zaman sürekliliği).
11) BÖY: Acceptance denetimleri (posterior 0..1, toplam=1, fair*prob=1, tilt ve λ clamp).
12) BÖY: Self-test örneği, tanı ve log satırları.
13) %BAH: Etki puanları EffectWeights — birden fazla pazar sinyalinin ağırlık seti.
14) %BAH: Weights parametreleri (prior/pois/calib/tilt) ile strateji ayarı.
15) %BAH: Dakika-özel modelleme (stoppage_expected_min dâhil) ve sahaya-uyum.
16) %BAH: Odds kaynaklarının esnek girişi (array/object varyantları).
17) %BAH: Hedef pazar yoksa default parametrelerle robust davranış.
18) %BAH: UI sunumuna uygun tablo üreticileri (getROMTable/getRemainingWinnerTable).
19) %BAH: Model meta ve id’ler ile orkestrasyon uyumu.
20) %BAH: State taşıyıcı (minute/score/reds) ile gerçek-zamanlı güncellenebilir akış.
    */
    // Telif Hakkı © 2025 Salih Çelebi
    // Ticari kullanım yasaktır.
    // Dosya: Macingerikalaninikimkazanir.js
    // Konum: C:\codes\bahis\futbol\js\Macingerikalaninikimkazanir.js
    // Macingerikalaninikimkazanir.js
    // Maçın geri kalanını kim kazanır (MS1, MSX, MS2)
    // Bilimsel etki puanları ve kaynak bahisler
    // Bilimsel etki puanları ve kaynak bahisler
    // Basit model: MS1, MSX, MS2 için olasılıklar
    // Girdi: inputs = { Rest_MS: [MS1_Odds, MSX_Odds, MS2_Odds] }
    #####################
    DOSYA ADI : macsonucu.js

+ DOSYA KONUMU : C:\codes\bahis\futbol\js\macsonucu.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: macsonucu.js
  // Konum: C:\codes\bahis\futbol\js\macsonucu.js
  // macsonucu.js
  // Maç Sonucu (FT) — Standart model (MS + FT_OU ile μ/ν çözümü)
  // 2) FT_OU → λ_total
  // 3) μ/ν CE-min bölüşümü
  // 4) Çekirdek/kalibrasyon/posterior
  // 5) Fair/Edge/Kelly
  // 6) Acceptance
  #####################
  DOSYA ADI : MacSonucuVeKarsilikliGol.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\MacSonucuVeKarsilikliGol.js
+ DOSYA AÇIKLAMALARI:
  /* BÖY + %BAH (20 madde) — Maç Sonucu ve Karşılıklı Gol

1) BÖY: Unicode/whitespace normalizasyonu (NBSP, uzun tire -> '-') ile deterministik parse.
2) BÖY: Sekme/boşluk tabanlı tokenizasyon; seçim/oran satırı ayrımı için heuristik eşikler.
3) BÖY: Virgül-nokta dönüşümü, sayı doğrulama, '-' → null oran toleransı.
4) BÖY: Başlık regex’i esnek (case-insensitive, TR diakritik uyumlu).
5) BÖY: Seçim etiketinden taraf kodu (MS1→H, MSX→D, MS2→A) ve KG varyantı (Var/Yok) çıkarımı.
6) BÖY: ROM (kalan maç) posteriorunu (H/D/A) dış kaynaktan alıp taraf düzeyinde bilimsel pSci üretimi.
7) BÖY: KG varyantı için prior p(Var)/p(Yok) (kgPriorVar) ve varyant ağırlık düzeltmesi.
8) BÖY: EffectWeights normalizasyonu, pazar-payının seçimlere eşit dağıtılması (pay/n).
9) BÖY: Füzyon formülü p_final = α*pSci + (1-α)*pW_adj (alpha kontrollü bilimsel/euristik harman).
10) BÖY: FairSuggested = 1 / fusedProb (0-koruma) ile adil oran önerisi.
11) BÖY: Null-toleranslı akış; pSci yoksa ağırlık tabanına düşüş.
12) BÖY: Yan etkisiz saf fonksiyonlar; DOM bağımsızlık.
13) BÖY: Log kancası (log) ile non-fatal analiz notları.
14) %BAH: Seçim-bazlı ağırlık (effectWeights) ile pazara özel pay verme (bu marketin yüzdesi).
15) %BAH: KG varyantı lehine küçük itki (0.5+0.5*pKG) ile satışa uygun skorlama.
16) %BAH: Seçim sayısı değişse de eşit pay dağılımı ve tutarlı önerme.
17) %BAH: Esnek alpha (0..1) ile bilimsel/euristik dengesini pazara göre ayarlama.
18) %BAH: Pazar meta’sı (alpha, ewKey, effectWeights) UI’da izlenebilir.
19) %BAH: Var/Yok çift blok algısı; bloklar ayrı market nesneleri olarak döndürülebilir.
20) %BAH: Uygun olmadığı durumda füzyon devre dışı bırakılabilir (alpha=0) — yalnız fiyat ağırlığı.
    */
    // Maç Sonucu ve Karşılıklı Gol — Parser (ESM)
    // Bilimsel etki puanları ve kaynak bahisler
    #####################
    DOSYA ADI : modelMod.js

+ DOSYA KONUMU : C:\codes\bahis\futbol\js\modelMod.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: modelMod.js
  // Konum: C:\codes\bahis\futbol\js\modelMod.js
  // js/modelMod.js
  #####################
  DOSYA ADI : normalizeMod.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\normalizeMod.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: normalizeMod.js
  // Konum: C:\codes\bahis\futbol\js\normalizeMod.js
  // Dairesel bağımlılık ve global sızıntı yok. Sadece module scope kullanılıyor.
  // js/normalizeMod.js
  // Gerekirse veri üzerinde düzenleme yapın
  // Oran dizisini normalize et: stringleri float'a çevir, geçersizleri -1 yap
  #####################
  DOSYA ADI : opportunity_engine.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\opportunity_engine.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: opportunity_engine.js
  // Konum: C:\codes\bahis\futbol\js\opportunity_engine.js
  // opportunity_engine.js — Fırsat motoru (RevX/DelilX uyumlu)
  /**

* Tutarlılık kontrolü (örnek): MS vs DC kaba sınamalar
  */
  /**
* Sd.js parse + özet
  */
  /**
* MS pazarından fırsatlar üret
  */
  #####################
  DOSYA ADI : orchestrator.js

+ DOSYA KONUMU : C:\codes\bahis\futbol\js\orchestrator.js
+ DOSYA AÇIKLAMALARI:
  /**

* Bu orkestratör, metin girdisinden pazarları parse edip ROM ile zenginleştirir, adapter kayıtlarıyla akışı yönetir, acceptance ve QA özetini üretir, UI bağlamında rapor/JSON yazar ve Node CLI ile otomatik kullanım sağlar. filtreleme, raporlama, hata, toleransı, esnekliği.
* [REGISTRY:MARKETS] [PARSE:ADAPTERS] [ENRICH:ROM] [ACCEPT:FN] [QA:LIST]
* [MERGE:ALL] [FILTER:ACCEPTED] [REJECT:REST] [REPORT:SUMMARY] [REPORT:PERMARKET]
* [UI:HOOKS] [UI:RUNBTN] [UI:OUTPUT] [CFG:OPTIONS] [JSON:EMIT]
* [CLI:DETECT] [CLI:ARGS] [CLI:STDIN] [CLI:ROM] [CLI:PRINT]
* [ERROR:SAFE] [ARRAY:ENSURE] [MAP:PARSED] [MAP:ENRICHED] [MAP:ACCEPTED]
  */
  /**
* Bu dosya, metin girdisinden pazarları ayrıştırıp ROM ile zenginleştirerek kabul değerlendirmesi yapar, QA raporu üretir, UI/CLI entegrasyonu sağlar ve modüler pazar adaptörleri için kayıt ve çalışma akışını koordine eder, esnek filtreleme, raporlama ve hata yönetimi.
*
* AI maddeleri (her satır 5 madde, toplam 25):
* parse:MSKG, parse:IY_MSCORE, parse:PLY_ANY, parse:PLY_FST, ensureArray
* enrich:ROM-fusion, enrichMSKGMarketWithROM, enrichIYMSCOREMarketWithROM, enrichPlayerAnytimeMarketWithROM, enrichPlayerFirstMarketWithROM
* acceptance:adapter-fn, acceptanceFusedMSKG, acceptanceFusedIYMSCORE, acceptanceFusedPlayerAnytime, acceptanceFusedPlayerFirst
* qaList:stat-collector, failReason:heuristics, MarketRegistry:array, registerMarket:api, orchestrateMarkets:flow
* parsedMap:per-adapter, enrichedMap:per-adapter, allConcat:flatten, acceptedFilter:key-match, report:summary+perMarket
  */
  // Orchestrator — BİLX: parse → enrich(ROM) → acceptance → rapor
  // ========== KAYIT DEFTERİ (REGISTRY) — Çok enstrümanlı orkestra ==========
  /**
* Bir pazar modülünü kaydeder.
* adapter: { id, parse(text), enrich(markets, romPosterior, options), acceptance(market) }
  */
  // Mevcut 4 enstrümanı önkayıt
  // ========================================================================
  #####################
  DOSYA ADI : OyuncuGolAtar.js

+ DOSYA KONUMU : C:\codes\bahis\futbol\js\OyuncuGolAtar.js
+ DOSYA AÇIKLAMALARI:
  // Oyuncu Gol Atar (Anytime) — Parser (ESM) + ROM füzyonu (BİLX)
  // Helpers
  // Parser (iki satır bir grup)
  // Füzyon
  // Gruplar (çift kolon)
  #####################
  DOSYA ADI : OyuncuIlkGoluAtar.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\OyuncuIlkGoluAtar.js
+ DOSYA AÇIKLAMALARI:
  // Oyuncu İlk Golü Atar — Parser (ESM) + ROM füzyonu
  // Pazara özgü varsayılan EffectWeights
  // Helpers
  // Parser — iki satır bir grup
  // ====== Ek: EffectWeights normalize ======
  // ====== ROM Füzyonu ======
  // Gruplar hazır
  #####################
  DOSYA ADI : parseMod.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\parseMod.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: parseMod.js
  // Konum: C:\codes\bahis\futbol\js\parseMod.js
  // js/parseMod.js
  // Not: normalizeMod.js içinde hem normalizeMod (yardımcı nesne) hem de
  // normalizeOdds fonksiyonu bulunur. Önceden yanlışlıkla normalizeMarket adıyla
  // içe aktarım yapılıyordu ve .splitCols/.normalizeHeaders gibi metodlar bulunamadığı için
  // parser çalışmıyordu. Doğrusu normalizeMod nesnesini kullanmaktır.
  // Inline oranlı başlık desteği (tek satırda hem başlık hem oranlar)
  // Örn: "OU 2.5: Over 1.95 | Under 1.85" veya "MS: 1 2.05 | X 3.20 | 2 3.60"
  // Basitçe satırdaki sayı dizilerini yakala ve defaultSelections ile eşle.
  #####################
  DOSYA ADI : regex_test.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\regex_test.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: regex_test.js
  // Konum: C:\codes\bahis\futbol\js\regex_test.js
  /**

* 40 Maddelik Test Planı (regex_test.js)
* 1) parseMS: SampleData → found
* 2) parseMS: Method-B (etikete yakın üç sayı)
* 3) parseOU25: SampleData → found
* 4) parseHomeTT15: SampleData → found (veya graceful fallback)
* 5) parseDoubleChance: Sentetik → found
* 6) parseHandicap: Sentetik → found (line + iki oran)
* 7) parseFirstHalf: Sentetik → found
* 8) calculateImplied(ms): uzunluk=3 ve pozitif
* 9) removeVig: normalize → toplam≈1
* 10) solveMuTotal: pozitif çözüm
* 11) solveMuTotal: p artarsa mu artar (monotonluk)
* 12) solveMuHome: pozitif çözüm
* 13) solveMuAway: mu_total - mu_home → >= 0.1 clamp
* 14) poisson(k=0): e^-mu
* 15) calculateMSModel: P_H+P_X+P_A≈1
* 16) calculateEV: 3 sonuç döner
* 17) calculateFairOdds: fair*p≈1
* 18) computeSignals: S ∈ [0,1]
* 19) decideOpportunity: eşik kuralları
* 20) generateCards: pozitif varsa fırsat kartları
* 21) parseAllMarkets: özet alanları
* 22) calculateImplied: NaN içerenlerde invalid işlenir
* 23) removeVig: NaN girdilerde sağlamlık
* 24) solveMuTotal: geçersiz hedef → NaN
* 25) solveMuHome: geçersiz hedef → NaN
* 26) calculateMSModel: büyük mu stabilitesi
* 27) calculateEV: detay log üretimi var (yalnızca kontrol)
* 28) calculateFairOdds: 0’a yakın p → NaN koruması
* 29) renderOpportunityCard: string üretir
* 30) generateCards: fallback 3 kart
* 31) parseMS Method-C: fallback triple
* 32) parseOU25 Method-C: minimal metin
* 33) parseHomeTT15 Method-C: minimal metin
* 34) parseDoubleChance Method-C: minimal metin
* 35) parseHandicap Method-A: line + iki oran
* 36) parseFirstHalf Method-B: alternatif başlık
* 37) parseMS Method-D: MS 1 / MS X / MS 2 başlıklı
* 38) parseHomeTT15 Method-D: Ev Sahibi 1,5 başlıklı
* 39) parseDoubleChance Method-D: ÇŞ 1X/1-2/X-2 başlıklı
* 40) Özet: passed/failed ve JSON rapor
      */
      // import { SampleData } from './sd.js';  // KALDIRILDI
      // sd.js güvenli yükleyici + fallback (dinamik import)
      // Statik import yerine dinamik SampleData sembolü oluştur
      #####################
      DOSYA ADI : sampleData.js

+ DOSYA KONUMU : C:\codes\bahis\futbol\js\sampleData.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: sd.js
  // Konum: C:\codes\bahis\futbol\js\sd.js
  // sd.js — Örnek oran metni (ES Module)
  // 📌 15 maddelik amaç açıklaması
  // 1. HTML veya metin tabanlı bahis tablolarından verileri ayrıştırmak.
  // 2. Maç başlangıç saatini (örnek: 18:00) güvenilir şekilde yakalamak.
  // 3. Takım adlarının yapısal olarak değişkenliğine rağmen doğru eşleştirmek.
  // 4. Unicode karakterleri ve aksanlı isimleri (Örn: Kuşadası, Atlético) desteklemek.
  // 5. NBSP, uzun tire gibi karakterleri normalize etmek.
  // 6. Oran değerlerinin (örnek: 3.71, 1.56) başladığı yeri tanımak.
  // 7. "Ev Takımı - Deplasman Takımı" şeklindeki yapıyı ayıklamak.
  // 8. Satır başı-satır sonu gibi biçimsel bozukluklardan etkilenmemek.
  // 9. Yorum satırı, skor bilgisi gibi karma verilerle karışmamak.
  // 10. Regex ile minimum belirsizlikle maksimum doğruluk sağlamak.
  // 11. Satırdan alınan tüm verileri bir JSON objesi olarak döndürmek.
  // 12. Oranları ayırmak yerine takımları net olarak tespit etmeye odaklanmak.
  // 13. Olmadıysa bile en esnek C regex’i ile yine de tespit denemek.
  // 14. Satırdan alınan bilgileri başka sistemlere (veritabanı, analiz motoru) taşımaya uygun hale getirmek.
  // 15. Kodun sd.js içinde yeniden kullanılabilir, modüler ve sade şekilde saklanması.
  #####################
  DOSYA ADI : sd.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\sd.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, ortak yardımcı veri ve fonksiyonları standartlaştırır, dönüştürme ve doğrulama akışlarını birleştirir, test edilebilir yapı sunar, performans izler, hataları loglar, idempotent çalışır, UI ile uyumlu sonuçlar üretir, otomasyonla entegre olup bakımı kolaylaştırır ve süreçleri.
  // veri akışı kontrol
  // oran devig kalibrasyon
  // poisson dağılım hesaplama
  // kabul kuralları denetim
  // log üretim izleme
  // performans ölçüm metrik
  // idempotent render güncelleme
  // tablo yapısı uyumluluk
  // dışa aktar uyumluluk
  // ev sıralama desteği
  // hata strateji tekrar
  // önbellek temizleme varyasyon
  // alternatif modül çağrısı
  // veri küçültme fallback
  // güvenli buton bağlayıcı
  // export olay yönlendirme
  // test kancaları smoke
  // qa özet raporlama
  // json yapı çıktısı
  // rom füzyon zenginleştirme
  // regex desen eşleşme
  // range kova dağılım
  // lambda tahmin çözümü
  // ewma yumuşatma parametre
  // cli ui entegrasyon
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: sd.js
  // Konum: C:\codes\bahis\futbol\js\sd.js
  // sd.js — Örnek oran metni (ES Module)
  #####################
  DOSYA ADI : smart_filter.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\smart_filter.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, akıllı filtreleme kurallarını uygular, veri setlerini puanlar, eşikleme ve temizleme adımlarını yönetir, gürültüyü azaltır, hatalı girdileri dışlar, sonuçları sıralar, testlenebilir ve tekrarlanabilir sonuçlar sağlar, performansı ölçer, otomasyonla entegre, güvenilir, kararlı ve hızlı.
  // veri akışı kontrol
  // oran devig kalibrasyon
  // poisson dağılım hesaplama
  // kabul kuralları denetim
  // log üretim izleme
  // performans ölçüm metrik
  // idempotent render güncelleme
  // tablo yapısı uyumluluk
  // dışa aktar uyumluluk
  // ev sıralama desteği
  // hata strateji tekrar
  // önbellek temizleme varyasyon
  // alternatif modül çağrısı
  // veri küçültme fallback
  // güvenli buton bağlayıcı
  // export olay yönlendirme
  // test kancaları smoke
  // qa özet raporlama
  // json yapı çıktısı
  // rom füzyon zenginleştirme
  // regex desen eşleşme
  // range kova dağılım
  // lambda tahmin çözümü
  // ewma yumuşatma parametre
  // cli ui entegrasyon
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: smart_filter.js
  // Konum: C:\codes\bahis\futbol\js\smart_filter.js
  // smart_filter.js — Akıllı filtre (RevX/DelilX uyumlu, saf fonksiyonlar)
  /**

* applySmartFilter
* @param {Array} opportunities  // [{market:'MS', sel:'MS1', p_model, odd, valuePct, kelly, score}, ...]
* @param {Object} state         // { minute, score:{home,away}, reds:{home,away}, momentum:{xg5,shots5,corners5} }
* @param {Object} cfgOverride   // { minuteSoft, maxScoreDiffClose, redWeights, momentumWeights, decayBase }
* @returns {{rows:Array, logs:Array}}
  */
  // 1) Dakika filtresi — zaman bazlı decay
  // 2) Skor farkı filtresi
  // 3) Kırmızı kart durumu
  #####################
  DOSYA ADI : test_full_pipeline.js

+ DOSYA KONUMU : C:\codes\bahis\futbol\js\test_full_pipeline.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: test_full_pipeline.js
  // Konum: C:\codes\bahis\futbol\js\test_full_pipeline.js
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, tam uçtan uca test hattını çalıştırır, veri hazırlama ve parse aşamalarını yürütür, modelleme ile render adımlarını doğrular, log ve rapor üretir, hatalara karşı stratejik tekrarlar uygular, idempotent sonuç verir, otomasyonla bütünleşik raporlar üretir.
  // veri akışı kontrol
  // oran devig kalibrasyon
  // poisson dağılım hesaplama
  // kabul kuralları denetim
  // log üretim izleme
  // performans ölçüm metrik
  // idempotent render güncelleme
  // tablo yapısı uyumluluk
  // dışa aktar uyumluluk
  // ev sıralama desteği
  // hata strateji tekrar
  // önbellek temizleme varyasyon
  // alternatif modül çağrısı
  // veri küçültme fallback
  // güvenli buton bağlayıcı
  // export olay yönlendirme
  // test kancaları smoke
  // qa özet raporlama
  // json yapı çıktısı
  // rom füzyon zenginleştirme
  // regex desen eşleşme
  // range kova dağılım
  // lambda tahmin çözümü
  // ewma yumuşatma parametre
  // cli ui entegrasyon
  #####################
  DOSYA ADI : test_implied_mu.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\test_implied_mu.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, oranlardan çıkarımsal mu tahmini testlerini çalıştırır, devig ve olasılık dönüşümlerini doğrular, Poisson yaklaştırmalarını kontrol eder, hata durumlarını yakalar, sınır koşullarını dener, log üretir, güvenilirlik ölçer, tekrarlanabilir ve idempotent sonuçlar sağlar, otomasyona uygundur tam.
  // veri akışı kontrol
  // oran devig kalibrasyon
  // poisson dağılım hesaplama
  // kabul kuralları denetim
  // log üretim izleme
  // performans ölçüm metrik
  // idempotent render güncelleme
  // tablo yapısı uyumluluk
  // dışa aktar uyumluluk
  // ev sıralama desteği
  // hata strateji tekrar
  // önbellek temizleme varyasyon
  // alternatif modül çağrısı
  // veri küçültme fallback
  // güvenli buton bağlayıcı
  // export olay yönlendirme
  // test kancaları smoke
  // qa özet raporlama
  // json yapı çıktısı
  // rom füzyon zenginleştirme
  // regex desen eşleşme
  // range kova dağılım
  // lambda tahmin çözümü
  // ewma yumuşatma parametre
  // cli ui entegrasyon
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: test_implied_mu.js
  // Konum: C:\codes\bahis\futbol\js\test_implied_mu.js
  // MS implied and vig
  // We'll run model later after mus
  // p(Ev>=2) -> from TT's 'Üst' index (we assume index 1 = Üst)
  // Now compute mu_away, MS model, EVs and fair odds
  #####################
  DOSYA ADI : test_run.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\test_run.js
+ DOSYA AÇIKLAMALARI:
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: test_run.js
  // Konum: C:\codes\bahis\futbol\js\test_run.js
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, birim ve senaryo testlerini koşturmak için kolay çalıştırıcı görevi görür, paketleri yükler, test dosyalarını keşfeder, sırayla çalıştırır, sonuçları özetler, çıkış kodlarını ayarlar, log üretir, otomasyonla entegre, güvenli ve idempotent davranır, kararlı ve hızlı.
  // veri akışı kontrol
  // oran devig kalibrasyon
  // poisson dağılım hesaplama
  // kabul kuralları denetim
  // log üretim izleme
  // performans ölçüm metrik
  // idempotent render güncelleme
  // tablo yapısı uyumluluk
  // dışa aktar uyumluluk
  // ev sıralama desteği
  // hata strateji tekrar
  // önbellek temizleme varyasyon
  // alternatif modül çağrısı
  // veri küçültme fallback
  // güvenli buton bağlayıcı
  // export olay yönlendirme
  // test kancaları smoke
  // qa özet raporlama
  // json yapı çıktısı
  // rom füzyon zenginleştirme
  // regex desen eşleşme
  // range kova dağılım
  // lambda tahmin çözümü
  // ewma yumuşatma parametre
  // cli ui entegrasyon
  #####################
  DOSYA ADI : toplamgol.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\toplamgol.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, toplam gol pazarını OU çizgilerinden modelleyip olasılık, fair ve edge metriklerini hesaplar, kelly önerir, tabloya yansıtır, kabul ve QA denetimlerini uygular, idempotent render sağlar, performansı izler, güvenli bağlayıcılarla UI entegrasyonu sunar, kararlı çalışır.
  // veri akışı kontrol
  // oran devig kalibrasyon
  // poisson dağılım hesaplama
  // kabul kuralları denetim
  // log üretim izleme
  // performans ölçüm metrik
  // idempotent render güncelleme
  // tablo yapısı uyumluluk
  // dışa aktar uyumluluk
  // ev sıralama desteği
  // hata strateji tekrar
  // önbellek temizleme varyasyon
  // alternatif modül çağrısı
  // veri küçültme fallback
  // güvenli buton bağlayıcı
  // export olay yönlendirme
  // test kancaları smoke
  // qa özet raporlama
  // json yapı çıktısı
  // rom füzyon zenginleştirme
  // regex desen eşleşme
  // range kova dağılım
  // lambda tahmin çözümü
  // ewma yumuşatma parametre
  // cli ui entegrasyon
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: toplamgol.js
  // Konum: C:\codes\bahis\futbol\js\toplamgol.js
  // toplamgol.js
  // FT Toplam Gol Alt/Üst — Standart model
  // UI
  #####################
  DOSYA ADI : ToplamKornerAraligi.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\ToplamKornerAraligi.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, toplam korner aralığı pazarını kova dağılımlarıyla modelleyip olasılık ve fair fiyatları hesaplar, edge/kelly üretir, tablo görünümüne işler, QA ve kabul kuralları uygular, idempotent günceller, performansı izler, UI uyumlu güvenli entegrasyon sağlar, kararlı çalışır.
  // veri akışı kontrol
  // oran devig kalibrasyon
  // poisson dağılım hesaplama
  // kabul kuralları denetim
  // log üretim izleme
  // performans ölçüm metrik
  // idempotent render güncelleme
  // tablo yapısı uyumluluk
  // dışa aktar uyumluluk
  // ev sıralama desteği
  // hata strateji tekrar
  // önbellek temizleme varyasyon
  // alternatif modül çağrısı
  // veri küçültme fallback
  // güvenli buton bağlayıcı
  // export olay yönlendirme
  // test kancaları smoke
  // qa özet raporlama
  // json yapı çıktısı
  // rom füzyon zenginleştirme
  // regex desen eşleşme
  // range kova dağılım
  // lambda tahmin çözümü
  // ewma yumuşatma parametre
  // cli ui entegrasyon
  // Telif Hakkı © 2025 Salih Çelebi
  // Ticari kullanım yasaktır.
  // Dosya: ToplamKornerAraligi.js
  // Konum: C:\codes\bahis\futbol\js\ToplamKornerAraligi.js
  // ToplamKornerAraligi.js
  // FT Toplam Korner Aralığı (0–8, 9–11, 12+)
  #####################
  DOSYA ADI : xbutonlar.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\xbutonlar.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, güvenli buton bağlayıcılarını sağlar, idempotent event eklemeleriyle çift tetiklemeyi önler, UI işlemleri için eylem haritaları kurar, export çağrılarını yönlendirir, hata yakalama ve log üretimi yapar, test edilebilir, performans izlenebilir ve sürdürülebilir hâle getirir.
  // veri akışı kontrol
  // oran devig kalibrasyon
  // poisson dağılım hesaplama
  // kabul kuralları denetim
  // log üretim izleme
  // performans ölçüm metrik
  // idempotent render güncelleme
  // tablo yapısı uyumluluk
  // dışa aktar uyumluluk
  // ev sıralama desteği
  // hata strateji tekrar
  // önbellek temizleme varyasyon
  // alternatif modül çağrısı
  // veri küçültme fallback
  // güvenli buton bağlayıcı
  // export olay yönlendirme
  // test kancaları smoke
  // qa özet raporlama
  // json yapı çıktısı
  // rom füzyon zenginleştirme
  // regex desen eşleşme
  // range kova dağılım
  // lambda tahmin çözümü
  // ewma yumuşatma parametre
  // cli ui entegrasyon
  // xbutonlar.js — Tüm UI butonları için garanti bağlayıcı (fallback orchestrator UI)
  // sd.js opsiyonel: varsa örnek veri ve yardımcıları kullan
  // Tablo-only: olası kart/başlık eklemelerini kökten engelle (savunma katmanı)
  // xbutonlar içinde kart başlığı/kapsayıcısı üretme - tüm injection'lar no-op
  // Görünür/gizli kontroller
  // Görünmez “dgm” etiketi ekle
  #####################
  DOSYA ADI : xtablolala.js
+ DOSYA KONUMU : C:\codes\bahis\futbol\js\xtablolala.js
+ DOSYA AÇIKLAMALARI:
  // * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
  // * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
  // * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
  // Bu modül, tablo üretimi ve düzenini yönetir, Excel-benzeri stillerle okunabilir görünüm oluşturur, tek tbody ilkesine uyar, idempotent satır günceller, CSV/TSV uyumluluğu gözetir, EV sıralama desteği sağlar, performansı izler, güvenilir ve tekrarlanabilir render akışları sunar.
  // veri akışı kontrol
  // oran devig kalibrasyon
  // poisson dağılım hesaplama
  // kabul kuralları denetim
  // log üretim izleme
  **// performans ölçüm metrik**
  // idempotent render güncelleme
  // tablo yapısı uyumluluk
  // dışa aktar uyumluluk
  // ev sıralama desteği
  // hata strateji tekrar
  // önbellek temizleme varyasyon
  // alternatif modül çağrısı
  // veri küçültme fallback
  // güvenli buton bağlayıcı
  // export olay yönlendirme
  // test kancaları smoke
  // qa özet raporlama
  // json yapı çıktısı
  // rom füzyon zenginleştirme
  // regex desen eşleşme
  // range kova dağılım
  // lambda tahmin çözümü
  // ewma yumuşatma parametre
  // cli ui entegrasyon
  // Tablo görselleştirme katmanı (TR)
  // TABLE_UI_ONLY modunda bu dosya pasif: UI ana tabloyu (oppAggBlock) çizer

### Dosya: ui.js

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\js\ui.js` konumunda bulunur ve `ui.html` sayfasının tüm dinamik işlevselliğini ve kullanıcı etkileşim mantığını yöneten beyin olarak görev yapar. Sayfa yüklendiğinde veri kaynaklarını kontrol etmek, kullanıcıların filtreleme, arama ve sıralama gibi eylemlerine yanıt vermek ve bu eylemler sonucunda elde edilen veriyi işleyerek HTML tablosunu dinamik olarak yeniden çizmek gibi kritik görevleri üstlenir. Mantığın HTML'den tamamen ayrılması, kodun daha modüler, test edilebilir ve yönetilebilir olmasını sağlar.

**İçerik Analizi (AI için):**

* **1. DOM Yardımcıları:** Sık kullanılan `document.querySelector` işlevi için `$` adında bir kısayol fonksiyonu tanımlanmıştır.
* **2. Global Durum (State):** Uygulamanın o anki durumunu tutan `allRows`, `sortKey`, `sortDir`, `pageIdx` gibi değişkenler tanımlanmıştır.
* **3. Yapılandırma Yükleme:** `loadConfigFromURL` fonksiyonu, sayfa URL'sindeki parametreleri (örn: sıralama bilgisi) okuyarak uygulamanın başlangıç durumunu ayarlar.
* **4. Geri Bildirim Mekanizması:** `setStatus` fonksiyonu, kullanıcıya işlemlerin durumu hakkında (örn: "Analiz tamamlandı") görsel ve erişilebilir geri bildirim sağlar.
* **5. Güvenlik ve Temizleme:** `sanitizeCell` ve `normalizeRows` fonksiyonları, dış kaynaklardan gelen veriyi potansiyel olarak tehlikeli kodlardan (XSS) arındırmak ve tutarlı bir veri yapısına dönüştürmek için kullanılır.
* **6. Veri Yükleme Zinciri:** `loadInputChain` fonksiyonu, kullanıcı tarafından girilen metin, bir metin dosyasından `fetch` ile çekilen veri veya diğer JavaScript modüllerinden `import` edilen veri gibi birden çok potansiyel kaynaktan öncelik sırasına göre veri yükler.
* **7. Veri Dönüştürme:** `flattenMarkets` fonksiyonu, iç içe geçmiş ham pazar verisini, tablonun satırlarına karşılık gelecek düz bir nesne dizisine dönüştürür.
* **8. DOM Güvenliği:** `hardenTBody` ve `guardBody` gibi IIFE (Immediately Invoked Function Expression) blokları, `innerHTML`'in tehlikeli kullanımını engelleyerek ve DOM manipülasyonlarını gözlemleyerek güvenlik katmanı ekler.
* **9. Dinamik Render Motoru:** `render` fonksiyonu, `DocumentFragment` kullanarak verimli bir şekilde DOM güncellemeleri yapar. Bu, yüzlerce satırın yeniden çizilmesi sırasında tarayıcının yavaşlamasını engeller.
* **10. Sıralama Mantığı:** Tablo başlıklarına tıklanınca `sortKey` ve `sortDir` durum değişkenlerini güncelleyerek veriyi yeniden sıralar ve render eder.
* **11. Filtreleme Mantığı:** `applyFilters` (henüz tam kodlanmamış) fonksiyonu, kullanıcının girdiği arama terimleri ve filtre seçeneklerine göre `allRows` dizisini filtrelemek için tasarlanmıştır.
* **12. Olay Yöneticileri (Event Listeners):** Sayfadaki butonlar, giriş alanları ve seçiciler gibi interaktif elementlere olay dinleyicileri atayarak kullanıcı etkileşimlerini yakalar ve ilgili fonksiyonları tetikler.
* **13. Ana İşlem Akışı:** `analyzeAndRender` fonksiyonu, veri yükleme, işleme, dönüştürme ve render etme adımlarını bir araya getiren ana orkestrasyon fonksiyonudur.
* **14. Başlatma (Initialization):** `DOMContentLoaded` olay dinleyicisi, sayfa tamamen yüklendiğinde uygulamanın ilk durumunu kuran ve gerekli fonksiyonları çağıran giriş noktasıdır.

### Dosya: ui.js

**Amaç ve Yol:**
Bu dosya, `C:\codes\bahis\futbol\js\ui.js` konumunda bulunur ve `ui.html` sayfasının tüm dinamik işlevselliğini ve kullanıcı etkileşim mantığını yöneten beyin olarak görev yapar. Sayfa yüklendiğinde veri kaynaklarını kontrol etmek, kullanıcıların filtreleme, arama ve sıralama gibi eylemlerine yanıt vermek ve bu eylemler sonucunda elde edilen veriyi işleyerek HTML tablosunu dinamik olarak yeniden çizmek gibi kritik görevleri üstlenir. Mantığın HTML'den tamamen ayrılması, kodun daha modüler, test edilebilir ve yönetilebilir olmasını sağlar.

**İçerik Analizi (AI için):**

* **1. DOM Yardımcıları:** Sık kullanılan `document.querySelector` işlevi için `$` adında bir kısayol fonksiyonu tanımlanmıştır.
* **2. Global Durum (State):** Uygulamanın o anki durumunu tutan `allRows`, `sortKey`, `sortDir`, `pageIdx` gibi değişkenler tanımlanmıştır.
* **3. Yapılandırma Yükleme:** `loadConfigFromURL` fonksiyonu, sayfa URL'sindeki parametreleri (örn: sıralama bilgisi) okuyarak uygulamanın başlangıç durumunu ayarlar.
* **4. Geri Bildirim Mekanizması:** `setStatus` fonksiyonu, kullanıcıya işlemlerin durumu hakkında (örn: "Analiz tamamlandı") görsel ve erişilebilir geri bildirim sağlar.
* **5. Güvenlik ve Temizleme:** `sanitizeCell` ve `normalizeRows` fonksiyonları, dış kaynaklardan gelen veriyi potansiyel olarak tehlikeli kodlardan (XSS) arındırmak ve tutarlı bir veri yapısına dönüştürmek için kullanılır.
* **6. Veri Yükleme Zinciri:** `loadInputChain` fonksiyonu, kullanıcı tarafından girilen metin, bir metin dosyasından `fetch` ile çekilen veri veya diğer JavaScript modüllerinden `import` edilen veri gibi birden çok potansiyel kaynaktan öncelik sırasına göre veri yükler.
* **7. Veri Dönüştürme:** `flattenMarkets` fonksiyonu, iç içe geçmiş ham pazar verisini, tablonun satırlarına karşılık gelecek düz bir nesne dizisine dönüştürür.
* **8. DOM Güvenliği:** `hardenTBody` ve `guardBody` gibi IIFE (Immediately Invoked Function Expression) blokları, `innerHTML`'in tehlikeli kullanımını engelleyerek ve DOM manipülasyonlarını gözlemleyerek güvenlik katmanı ekler.
* **9. Dinamik Render Motoru:** `render` fonksiyonu, `DocumentFragment` kullanarak verimli bir şekilde DOM güncellemeleri yapar. Bu, yüzlerce satırın yeniden çizilmesi sırasında tarayıcının yavaşlamasını engeller.
* **10. Sıralama Mantığı:** Tablo başlıklarına tıklanınca `sortKey` ve `sortDir` durum değişkenlerini güncelleyerek veriyi yeniden sıralar ve render eder.
* **11. Filtreleme Mantığı:** `applyFilters` (henüz tam kodlanmamış) fonksiyonu, kullanıcının girdiği arama terimleri ve filtre seçeneklerine göre `allRows` dizisini filtrelemek için tasarlanmıştır.
* **12. Olay Yöneticileri (Event Listeners):** Sayfadaki butonlar, giriş alanları ve seçiciler gibi interaktif elementlere olay dinleyicileri atayarak kullanıcı etkileşimlerini yakalar ve ilgili fonksiyonları tetikler.
* **13. Ana İşlem Akışı:** `analyzeAndRender` fonksiyonu, veri yükleme, işleme, dönüştürme ve render etme adımlarını bir araya getiren ana orkestrasyon fonksiyonudur.
* **14. Başlatma (Initialization):** `DOMContentLoaded` olay dinleyicisi, sayfa tamamen yüklendiğinde uygulamanın ilk durumunu kuran ve gerekli fonksiyonları çağıran giriş noktasıdır.
