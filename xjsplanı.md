# BİLX, BÖY ve %BAH — Tanımlar, İlişki ve Örneklerle Hızlı Kılavuz

- BÖY (Bilimsel Yöntemler): Olasılık ve istatistik tabanlı çekirdek hesaplar. Örnekler:
  - De-vig (piyasadaki marjı arındırma), Poisson (μ,ν), FT_OU’den λ tersleme, CE minimizasyonu, geometrik kalibrasyon, EWMA, acceptance testleri, Kelly.
- %BAH (Bahis Oranlarının Zekice Kurgulanması): Pazar-özel ağırlıklandırma ve seçime akıllı pay verme. Örnekler:
  - EffectWeights (pazar etkisi yüzdeleri), seçim başına pay dağıtımı, varyant öncelleri (ör. KG Var/Yok), alpha/beta karışımı, guardrail-klipsleri.
- BİLX = BÖY + %BAH: Bilimsel olasılık ile pazar-özel ağırlıkları birleştiren birleşik plan.
  - Genel füzyon: p_final = α · p_sci + (1−α) · p_weight_adj
  - İsteğe bağlı odds-devig karışımı: γ = β · p_sci + (1−β) · p_odd; sonra p_final = α · γ + (1−α) · p_weight

BİLX boru hattı (özet)
1) Metni ayrıştır (başlık/seçim/oran normalizasyonu).
2) BÖY: De-vig ile priorları üret (MS/OU/BTTS…).
3) BÖY: FT_OU’den λ_total_FT; MS’den home-share s; Poisson ile μ,ν; sonuç olasılıkları.
4) BÖY: Kalibrasyon (geometrik harman) ve acceptance kontrolleri.
5) %BAH: EffectWeights’i normalize et, pazar payını seçimlere dağıt.
6) %BAH: Varyant öncel (örn. KG Var/Yok) ile ağırlığı ince ayarla.
7) BİLX: α/β ile bilimsel sinyal + odds devig + ağırlık füzyonu.
8) Fair öner (1/p_final), meta ve diag’ları ekle.

Örnek A — MS + KG (Maç Sonucu ve Karşılıklı Gol)
- Varsayım:
  - ROM posterior: H=0.45, D=0.28, A=0.27 (bilimsel p_sci tarafları).
  - EffectWeights: bu pazarda yüzde 2 (0.02); 3 seçimli blokta p_weight ≈ 0.02/3 ≈ 0.0067.
  - KG prior: p(Var)=0.60, p(Yok)=0.40 → p_weight_adj = p_weight · (0.5 + 0.5 · pKG).
  - α=0.70.
- “MS1 & Var” için:
  - p_sci(side=H)=0.45
  - p_weight_adj ≈ 0.0067 · (0.5 + 0.5 · 0.60) = 0.0067 · 0.80 ≈ 0.00536
  - p_final ≈ 0.70 · 0.45 + 0.30 · 0.00536 ≈ 0.315 + 0.0016 ≈ 0.3166
  - fairSuggested ≈ 1 / 0.3166 ≈ 3.16

Örnek B — BTTS (Var/Yok)
- Varsayım:
  - BTTS odds: Var 1.80, Yok 1.95 ⇒ de-vig prior ≈ (0.520, 0.480).
  - OU (2.5) odds: Over 1.95, Under 1.85 ⇒ pOver ≈ 0.487 ⇒ λ_total_FT ≈ 2.60.
  - MS odds: [2.40, 3.10, 2.90] ⇒ pH≈0.384, pA≈0.318 ⇒ s≈0.547 ⇒ μ≈1.42, ν≈1.18.
  - pBTTS = 1 − e^-μ − e^-ν + e^-(μ+ν) ≈ 1 − 0.241 − 0.307 + 0.074 ≈ 0.526.
  - Geometrik kalibrasyon ve harman sonrası posterior ≈ 0.52–0.53 bandı (senaryoya bağlı).

Örnek C — İY/MS (1/1, 1/X, …, 2/2)
- İkinci sembol tarafı (FT tarafı) ROM ile eşlenir (H/D/A).
- Odds devig (tüm kombinasyonlar) → p_odd; β ile p_sci/p_odd iç harmanı; α ile ağırlık füzyonu.

EffectWeights override örneği
```js
import { fuseIYMSWithROM, EffectWeights as IYMS_WE } from './IlkYariMacSonucu.js';
const customWeights = IYMS_WE.map(w => w.name==='İlk Yarı/Maç Sonucu' ? { ...w, percent: 24 } : w);
const fused = fuseIYMSWithROM(parsedMarket, romPosterior, { alpha: 0.75, beta: 0.6, weights: customWeights });
```

Notlar
- α/β/weights parametreleri pazara göre ayarlanabilir; acceptance ihlali varsa α düşürülür veya paylar yeniden dağılır.
- BİLX; pazar ayrıştırıcıları (parse…) ile model bileşenleri (estimate…) arasında gevşek bağlıdır.

---

<!-- Aşağıdan itibaren mevcut ana şablon korunur -->
# xjsplanı — BİLX (BÖY + %BAH) Ortak Şablon

Aşağıdaki prensipler tüm pazar modüllerinde aynen uygulanır.

1) Unicode/whitespace normalizasyonu (NBSP, en-dash/em-dash → '-'; çoklu boşluk → tek).
2) Tokenizasyon önceliği: sekme → çoklu boşluk → tek boşluk.
3) Seçim/Oran satırı ayrımı için heuristik: oran satırında ≥%66 numerik/dash.
4) Virgül→nokta dönüşümü; '-'/'—' → null oran kabulü.
5) Başlık regex’leri TR diakritik ve varyantlarına toleranslı (i/ı, ü/u vb.).
6) Pazar başlığı tekrar ederse blok sınırı hedeftir; üst üste bindirme yapılmaz.
7) De-vig fonksiyonları: çift (OU/BTTS) ve üçlü (MS/WDW) varyantlar.
8) FT_OU üzeri olasılığından λ_total_FT bisection ile tersleme.
9) MS devig’den home-share s türetimi; s clamp (0.1..0.9).
10) Poisson çekirdeği: μ,ν parametreleri ve 2D skor konvolüsyonu.
11) Kalan süre projeksiyonu: share = tRemain/90; μ_rem, ν_rem.
12) Disiplin etkileri (kırmızı kart): redOffense<1, redOpponent>1; clamp ile güvenlik.
13) Kalibrasyon: geometrik harman (sqrt veya pow) ya da logistic blend.
14) Posterior harmanı: weights.prior/pois/calib/tilt — stratejiye göre ayarlı.
15) Fair odds: 1/p, edge: p - p_mkt, Kelly: (bp-q)/b.
16) Acceptance: [0..1], toplam=1, fair*prob≈1, tilt/λ-shift limitleri.
17) EWMA (ρ) ile parametre yumuşatma; zaman sürekliliği.
18) EffectWeights: pazar etkileri yüzdesel; normalize edilip seçimlere dağıtılır.
19) Füzyon: p_final = α*pSci + (1-α)*pWeight (opsiyonel β ile pOdd harmanı).
20) Variant prior’ları: KG Var/Yok gibi alt varyantlara küçük öncel.
21) Null-tolerans: bilimsel sinyal yoksa ağırlık veya odds-devig’e düşüş.
22) Meta: extra.effectWeights, alpha/beta, ewKey; diag: sumFused/nullSci.
23) Saf fonksiyon yapısı: dış durum/DOM’dan bağımsız, test edilebilir.
24) Parse/Model ayrımı: ayrıştırıcı modüller ve model modülleri ayrık.
25) Çoklu input varyantı (array/object) desteği ve robust alan adları (home/1, draw/X, away/2).
26) Hata/uyarı log kancası; non-fatal işleyiş, güvenli geri dönüş.
27) Render yardımcıları yalnız bilgi amaçlı; çekirdeğe bağımlı değil.
28) Parametre override (paramsOverride) ile taktik ayarı (weights/clamps/ρ).
29) Birim sınırlar: EPS koruması, oran ve olasılık klipsleri.
30) Self-test kancaları: örnek input, acceptance ve diag ile hızlı sağlık kontrolü.

Not: %bah = “bahis oranlarının pazar bazında zekice kurgulanması”, böy = “bilimsel yöntemler”. bilx = %bah + böy birleşik uygulamasıdır.

## Çok Enstrümanlı Orkestra (Registry)

- Amaç: 40+ pazar modülünün (enstrüman) tek şef (orchestrator.js) ile birlikte çalması.
- Yöntem: Kayıt defteri (MarketRegistry) ve registerMarket(adapter) API’si.

Adapter sözleşmesi
- id: Pazar kimliği (market.key ile aynı olmalı), örn: 'MSKG', 'IY_MSCORE'.
- parse(text): Metinden bu pazarı döndürür (array).
- enrich(markets, romPosterior, options): ROM füzyonu ve BİLX enrich (array döner).
- acceptance(market): Fused seçimlerde kalite kontrolü (true/false).

Orchestrator’a ekleme (örnek)
```js
// Yeni dosya: c:\codes\bahis\futbol\js\CifteSans.js
export function parse(text){ /* ... */ }
export function enrich(markets, rom, options){ /* ... */ }
export function acceptance(m){ /* ... */ return true; }
// orchestrator’da:
import * as CS from './CifteSans.js';
registerMarket({ id:'CS', parse:CS.parse, enrich:CS.enrich, acceptance:CS.acceptance });
```

Not
- options[id] ile her pazara ayrı alpha/beta/weights geçilir.
- orchestrateMarkets → parsed/enriched/accepted çıktıları id’ler ile anahtarlanır.
- renderQAReport, acceptance istatistiklerini tablo olarak verir.

# HTML’leri UI’ye Basma — 60 Talimat (Doküman Modu, UI Tek Girdi)

Not: [x] tamam, [ ] bekliyor.

1) [x] Tüm pazar HTML’lerinde ayrı input/textarea/buton kullanılmayacak; veri yalnız ui.html’deki tek inputtan gelir.
2) [x] Her HTML, body’ye doc-hide sınıfı alarak legacy girişlerini gizleyecek.
3) [x] Her HTML, MARKET_ID sabitini tanımlar (ör. IY_G, MS, FT_CORNER_RANGE).
4) [x] UI, opp:summary sonrası seçili pazarlara ait satırları iframelere postMessage ile gönderir (type='market:rows').
5) [x] HTML, yalnız kendi MARKET_ID’sine gelen satırları işler.
6) [x] 4 sütun ve tooltipler UI ile birebir: ANABAHİS ADI, ALT BAHİS ADI, BİLİMSEL GÖSTERGELER, STANDART SAPMA.
7) [x] Bilimsel göstergeler kısa TR: P%, Fair, EV%.
8) [x] Standart sapma yüzde ve yön (+/−) ile gösterilir.
9) [x] EV’ye göre kart başlığı renk skalası (çok iyi/iyi/sınır/kötü).
10) [x] Boş veri mesajı TR ve zarif: “Henüz analiz yok veya bu pazar için uygun fırsat bulunamadı.”
11) [x] Responsive kırılım 4→2→1 (900px/520px).
12) [x] Doküman modu init’te mount ve stil yoksa enjekte edilir (ensureMount/ensureStyles).
13) [x] Render idempotent: önce temizle sonra çiz.
14) [x] Hatalar kısa TR log (console.warn).
15) [x] XSS’e karşı sadece beklenen alanlar şablona yazılır.
16) [x] UI tarafı pazar seçimini buton ızgarası ile yapar (checkbox yok).
17) [x] UI’da Test Pipeline pazarı görünmez.
18) [x] UI iframeler load olduğunda satırları tekrar gönderir (boş ekran engeli).
19) [x] UI, pazara karşı JS dosyasını klasik <script> ile yükler, onload/onerror ile rozet basar.
20) [x] “Deplasman Gol” JS dosyası adı doğru: deplasmangol.js.
21) [x] Doküman modu CSS’inde tüm legacy girişler (h1/textarea/button) gizlenir.
22) [x] Her HTML’de accent rengiyle profesyonel kontrast (—accent).
23) [x] Tüm tooltip metinleri TR, mobilde sade (title).
24) [x] Büyük DOM eklemeleri DocumentFragment ile yapılır.
25) [x] Aynı pazar eşleme: r.main === başlık veya r.mainKey === MARKET_ID.
26) [x] Aynı origin postMessage hedefi (parent) kullanılır.
27) [x] UI mini sonuç alanı (panel içi) ve iframe içi görünüm tutarlı.
28) [x] UI’da pazar butonları yumuşak kontrast ve erişilebilir.
29) [x] Başlık bantları gradient ile EV durumuna göre değişir.
30) [x] Cache-bust yalnız xbutonlar.js’de; HTML’ler statik kalır.
31) [ ] Henüz güncellenmeyen HTML’lerin (deplasmangol.html vb.) doküman moduna geçirilmesi.
32) [ ] Tüm HTML’lerde ensureMount/ensureStyles ortak kütüphane haline getirilebilir.
33) [ ] UI’da pazar başlıklarında kısa açıklama tooltipleri (sol panel).
34) [ ] Panel başlıklarına “kayıt sayısı” rozeti (n satır) ekleme.
35) [ ] EV eşiğine göre kart filtreleme (panel içi).
36) [ ] Sütun görünürlük toggles (mini ayarlar).
37) [ ] Kart içi kopyala/kaydet butonu (yalın).
38) [ ] I18N hazırlığı (en/tr anahtarları).
39) [ ] Tema değişimi (koyu/açık) destek kancası.
40) [ ] Büyük listelerde sanal listeleme (opsiyon).
41) [ ] Panel kolaps/expand controls.
42) [ ] Panel sıralama (sürükle-bırak).
43) [ ] UI tarafında pazar arama (filter).
44) [ ] Doküman modu render performans ölçümü (timing).
45) [ ] EV renk eşiği ayarlanabilir kanca.
46) [ ] Fair odaklı ek sütun (opsiyonel).
47) [ ] Panel başına “son güncelleme” damgası.
48) [ ] İframe hatalarında retry/backoff.
49) [ ] UI’da “tümünü kapat/aç” kısa yolları.
50) [ ] Çoklu maç destekli veri yapısına geçiş kancası.
51) [ ] Ağır hesaplayan pazarlara öncelik azaltma.
52) [ ] QA raporundan pazar paneline atlama (link).
53) [ ] Log’a panel bazlı filtre.
54) [ ] Sütun genişlikleri otomatik/manuel mod.
55) [ ] Erişilebilirlik: role/aria düzeltmeleri gözden geçirme.
56) [ ] Mobilde başlıklar tek satır kırpma + title ile tam gösterim.
57) [ ] Panel içi yerel arama (betLong içinde).
58) [ ] Panel boş → öneri/ipuçları gösterimi.
59) [ ] UI’dan HTML’e tema değişikliği (postMessage ile).
60) [ ] Otomatik regression listesi (güncelleme sonrası kontrol).

## Ekran Görseline Göre Hata Listesi (20 madde)

1) Pazarlar bölümü iki sütunlu/iframe’li tezgâh yerine tek, birleşik “Excel benzeri” tabloya dönüştürülmemiş (hala kart/ızgara yerleşimi izleri var).
2) Üstteki dört başlık (ANABAHİS ADI, ALT BAHİS ADI, BİLİMSEL GÖSTERGELER, STANDART SAPMA) alt satırlarda “kart içi başlık gibi” tekrar ediyor; tablo hücresi hiyerarşisi yanlış.
3) Zebra sıra ve sticky başlık çalışmıyor; satırlar arasında okunabilirlik ve başlığın görünür kalması sağlanmamış.
4) Seçim buton ızgarası görünmüyor; pazar seçimi yok veya aktif değil (varsayılan “tümü” ya da seçili pazar filtresi çalışmıyor).
5) EV rozeti (yeşil/kırmızı gradient badge) eksik; bilimsel hücrede yalnız ham metin var.
6) Bilimsel göstergeler hücresinde P/Fair/EV tek satır kısa özet formatına çevrilmemiş (UI’ye uygun kısa TR cümle yok).
7) Standart sapma yüzde ve yön (+/−) tek hücrede konsolide edilmemiş; sütun boş/yanlış formatta.
8) “Bazı pazarlar eksik; fallback gösteriliyor” benzeri uyarı ve “###########/kalp” gibi debug/fallback artıkları ekrana sızmış; sanitizer kaçırıyor.
9) “Tamamlandı” satırı fırsat tablosunun içine karışmış; tablo-dışı durum mesajları ile sonuçların sınırları ayrılmamış.
10) Kart bazlı görsel bloklar (opp-card/opp-body/pill) birleşik tablo hedefiyle uyumsuz; hücre gibi görünen “kutu”lar var.
11) Pazar başlığıyla satır ilişkilendirmesi hatalı; “ANABAHİS ADI” sütunu bazı satırlarda başlık metnini değil açıklama/fallback metnini gösteriyor.
12) Seçim filtresi yok; seçili pazarlar yokken hepsini gösterme kuralı uygulanmıyor (veya hep boş/pasif).
13) Modül yüklenme durumu (JS var/yok) panel rozeti kaldırıldığı için kullanıcı görünürlüğü yok; hata teşhisi zorlaşıyor.
14) Scroll alanı ve iç boşluklar dengesiz; tablo üstünde gereksiz geniş boş bloklar var (görsel yükseklik israfı).
15) Tablo sütun genişlikleri (22/28/32/18) uygulanmamış; sütunlar rastgele genişlikte.
16) Tooltip’ler başlıklarda var ancak hücrelerde (özellikle bilimsel/standart sapma) konsolide tooltiplere uyarlanmamış.
17) opp:summary tetiklenince tabloyu yeniden kurma (idempotent render) eksik; eski/fallback satırlar kalıyor.
18) “Pazarlar” başlığının altında beklenen kısa açıklama/metin yok; kullanıcıya seçim/filtre davranışı anlatılmıyor.
19) Fallback odds yazımı sonrası otomatik input tetikleme çalışsa da birleşik tabloya veri yansımıyor (köprü eksik).
20) Renk kontrastı ve arkaplan geçişleri (sticky header koyu mavi, satır zebra koyu ton) hedef tasarımla aynı değil; okuma konforu düşük.

## Görsele göre 25 düzeltme ve uygulama

1) [x] oppHeadStatic tekrarlı başlık gizlendi; sütun başlıkları artık yalnız 1 kez görünüyor.
2) [x] İframe ve kart paneli kalıntıları kaldırıldı; tek tablo yapısı korundu.
3) [x] Fallback/####/emoji/“Tamamlandı” gibi gürültüler regex ile ayıklanıyor; tabloya girmiyor.
4) [x] Seçim buton ızgarası görünür; seçime göre tablo filtreleniyor (seçim yoksa tümü).
5) [x] Sticky başlık ve sticky filtre satırı düzenlendi; görünürlük kalıcı.
6) [x] Bilimsel hücre kısa TR özet (P/Fair/EV) formatında; badge ile EV vurgusu var.
7) [x] EV NaN/sonsuz değerleri bastırılıyor (rozetsiz metin).
8) [x] Standart sapma yüzde ve yön tek hücrede gösteriliyor.
9) [x] Sıralama (main/bet/ev/sd) eklendi; asc/desc toggle.
10) [x] Başlık altında 4 filtre kutusu var; canlı süzme.
11) [x] Regex modlu filtre seçeneği eklendi; hatalı pattern’ler otomatik yok sayılıyor.
12) [x] Filtreleri Temizle butonu eklendi; hızlı reset.
13) [x] Debounce ile filtre performansı iyileştirildi.
14) [x] Satır <tr>’lere data-main/bet/ev/sd attribute’ları eklendi (regex ile yakalanabilirlik).
15) [x] Sütun genişlikleri sabitlendi (22/28/32/18) ve zebra satırlar aktif.
16) [x] opp:summary sonrası idempotent render; eski/fallback satırlar kalmıyor.
17) [x] Pazar→JS dosya eşleşmeleri net; Deplasman Gol → deplasmangol.js doğrulandı.
18) [x] Hata/uyarılar kısa TR log (console.warn) kullanır.
19) [x] XSS risklerine karşı sadece beklenen küçük şablonlar innerHTML ile yazıldı.
20) [x] Masaüstü/mobilde erişilebilirlik (title tooltip, sticky header) sağlandı.
21) [x] Tablo kontrol çubuğu (regex/temizle) minimal ve temayla uyumlu.
22) [x] Gürültü ayıklama satır bazında çalışır (main/bet/note alanları).
23) [x] Seçim kaldırıldığında tablo otomatik tüm satırlara döner.
24) [x] Kod parçaları minimal invaziv; ...existing code... blokları korundu.
25) [x] Tüm değişiklikler tek yenilemede etkin; mevcut akış ve cache-bust korunur.

## Birleşik Tablo — Fırsat Skoru ve Trafik Işığı (EK)

1) [x] Varsayılan sıralama “fırsat skoru (score)” desc; fırsatlar en üstte.
2) [x] Skor = EV + 0.4×min(|sd|,20) + 2×accept(0/1); sade ve genel.
3) [x] Bilimsel hücrede “• FırsatSkoru=..” metni gösterilir.
4) [x] Satırlar skora göre renklendirilir: ≥15 koyu yeşil (row-big), >0 sarımsı (row-pos), ≤0 kırmızı (row-neg).
5) [x] Başlık sütun sayısı 4’tür; ekstra sütun eklenmez, skor bilimsel hücrede sunulur.
6) [x] Sıralama anahtarları: main, bet, score (ev/score başlıkta), sd.
7) [x] Regex filtre ve filtre temizleme kontrolleri korunur.
8) [x] <tr> üzerinde data-main/bet/ev/sd/score/mid attribute’ları ile regex yakalanabilirlik güçlendirilir.
9) [x] Gürültü satırları regex ile elenir; tablo temiz tutulur.
10) [x] Mevcut akış (opp:summary, buton ızgarası, cache-bust) değişmeden çalışır.
