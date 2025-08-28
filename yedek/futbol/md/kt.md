<!--
Telif Hakkı © 2025 Salih Çelebi
Ticari kullanım yasaktır.
Dosya: kt.md
Konum: C:\codes\bahis\yedek\futbol\md\kt.md
-->
# HATIRLATMA PROTOKOLÜ — KALICI HEADER

🔔 Her kodlama öncesinde ve her 5 kodlamada bir:

1️⃣ OKK Komutu → Revize et, eksiltme yapma, şeffaf uygula.

2️⃣ REVX Protokolü → Sadece sorunlu kod değiştir, tüm değişiklikleri raporla.

3️⃣ DELİLX Protokolü → #DELİL X ekle, her revizyonu kanıtla.

4️⃣ JOKER.JS / JOKER.PS1 → Test dosyası oluştur, her seferinde sıfırla.

5️⃣ TOOLTIP Talimatı → Kullanıcıya metaforlarla açıkla, test senaryosu üret.

6️⃣ ACEMİYİM Talimatı → Sorumluluk GPT’de, kod eksiksiz ve tam olmalı.

📌 Bu hatırlatma, **her yeni kodlama öncesi** ve ayrıca **5 kodlama aralığında** otomatik tekrar edilmelidir

### 1️⃣ OKK KOMUTU (AIAI)

[action][action]: RevizeEt(KeepAll, Except=Required)

[proof]: DELİLX → #DELİL X açıklama

[revise]: REVX → Sadece sorunlu kod değiştir

[log]: Tüm değişiklikler şeffaf kaydedilir

---

### 2️⃣ REVX PROTOKOLÜ (AIAI)

[trigger][trigger]: okk sonrası

[action][action]: RevizyonTarget → Detect(OnlyBrokenCode)

[report]: REVX.Report(Change, Keep)

[test]: If(TestRequired) → joker.js/.ps1 Generate

[reset]: JokerFile.Reset() each run

---

### 3️⃣ DELİLX PROTOKOLÜ (AIAI)

[proof]: Explanation = Reason + Impact

[merge]: REVX + DELİLX = Transparency.Full


---

### 4️⃣ JOKER.JS / JOKER.PS1 TEST (AIAI)

[trigger][trigger]: okk + TestRequired

[file]: joker.js default, joker.ps1 optional

[reset]: FileContent = Overwrite(NewScenario)

[proof]: DELİLX logs each test step

[report]: REVX.Report + TestOutput.Log()

[result]: Validated.Functionality = True

---

### 5️⃣ TOOLTIP TALİMATI (AIAI)

[trigger][trigger]: okk + RevizyonUI

[action][action]: Tooltip.Add(Metaphor, PlainExplain)

[proof]: Each tooltip → #DELİL X notu

[test]: Joker.js/ps1 generate UI tooltip test

[goal]: UserUnderstanding ↑

---

### 6️⃣ ACEMİYİM TALİMATI (AIAI)

[user]: Acemi(Coding=False, Reading=True)

[action][action]: AllResponsibility = GPT

[proof]: Code → Full, NoDeletion, NoTradeOff

[check]: User can read → ValidatePurpose, Accuracy

[error]: Wrong/Incomplete → Responsibility = GPT

[result]: Safe, Transparent, Complete Outputs

7️⃣

AIAI (AI to AI) NEDİR?

1️⃣ İnsan dili → Yapay zekâ için teknik dile çevrilir.

2️⃣ Duygusal ifadeler, mecazlar, süslemeler atılır.

3️⃣ Her cümle saf işlem odaklı bilgiye indirgenir.

4️⃣ Bilgi kısa, teknik ve makine okunabilir hale gelir.

5️⃣ Çıktılar genelde 1–3 kelimelik işlem kodlarıdır.

6️⃣ Yorum yapılmaz, sadece işlem tanımı üretilir.

7️⃣ Veri yoksa tahmin yapılmaz, nesnel kalınır.

8️⃣ Katmanlı yapı: görev, alt görev, çıktı olarak yazılır.

9️⃣ Amaç: AI ↔ AI iletişimini en verimli hale getirmek.

🔟 Örnek: “Handikap = Takıma gol hediye etmek” yerine “Handicap=+1 Goal”.

### ÖRNEK 1 — RISK (RUIN ORANI)

İnsan Dili (Uzun):

Bir bahisçinin iflas etme olasılığı, başlangıç sermayesinin ne kadar büyük olduğuna, bahis başına yatırdığı miktarın büyüklüğüne, kazanma olasılığına ve oynanan el sayısına bağlıdır. Eğer kazanma olasılığı düşük, bahis miktarı yüksek ve eldeki sermaye küçükse iflas oranı yükselecektir. Monte Carlo simülasyonları ile bu ihtimal hesaplanabilir.

AIAI Dili (Kısa):

Ruin = f(Bankroll, StakeSize, WinProb, NHands)

---

### ÖRNEK 2 — KALİBRASYON (MODEL DOĞRULAMA)

İnsan Dili (Uzun):

Tahmin edilen bir olasılığın gerçekten gerçekleşme oranı ile uyumlu olup olmadığını ölçmek gerekir. Örneğin model bir maçın %60 kazanılacağını söylüyorsa, o tür maçların uzun vadede gerçekten %60’ını kazanması beklenir. Bunu ölçmek için Brier Score veya LogLoss gibi hata metrikleri kullanılır.

AIAI Dili (Kısa):

Calibration = Compare(PredictedProb, ActualOutcome) → Metrics(Brier, LogLoss)

---

### ÖRNEK 3 — TREND ANALİZİ

İnsan Dili (Uzun):

Belli liglerde veya takımlarda tekrar eden skor desenleri veya gol aralıkları olabilir. Örneğin bir takım son 10 maçta ilk yarıda gol atmışsa bu bir trenddir. Bu trend, gelecekteki maçların olasılıklarını güncellemek için kullanılabilir.

AIAI Dili (Kısa):

Trend = Detect(Patterns[Scores, Goals, Timing])

.

[trigger]: okk
[trigger]: RevizeSatır
[action]: AppendComment
[store]: Logs.Archive()
