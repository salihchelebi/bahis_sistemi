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
