# 📘 CELEBİ HOLDİNG – ŞİRKET REHBERİ
*(Bahis Analiz Şirketi, 75 Aşamalık Yaşam Döngüsü)*

---

## 🔹 Kısaltmaların Anlamı

- **inx** = `C:\codes\bahis\futbol\ui.html` içindeki input alanı ✍️  
- **sdx** = `C:\codes\bahis\js\sd.js` + `C:\codes\bahis\js\sampleData.js` (yedekçiler) 📦🗃️  
- **bahx** = `C:\codes\bahis\test\xx-bahis-oranlari.txt` (ana kaynak, eski oran defteri) 📑  
- **kulx/verx** = Kullanıcı verisi (manuel input) → tüm kaynakları bypass eder ✋  
- **dosx** = `C:\codes\bahis\XXX-DOSYALAR.md` (tüm dosyaların görev açıklamaları) 📚  
- **uix** = `C:\codes\bahis\futbol\ui.html` (arayüz) 🎨  
- **anax** = Analiz butonu 👨‍💼 (regex + lambda ile js dosyalarını toplar)  
- **tabx** = Tablo 🎨 (excel mantığı, trafik ışığı + lazer renkleri 🌈🔫)  
- **filx** = Filtre modülleri 🔍 (arama, dropdown, regex filtreleme)  

---

## 📂 XX-meslekler.md (Kim Kimdir? Dosya – Karakter – Görev)

### 📑 Veri Kaynakları  
- xx-bahis-oranlari.txt → 📑 Arşiv Bahx  
- sd.js → 📦 Depocu Sdx  
- sampleData.js → 🗃️ Arşivci SampleData  

### 🎨 Arayüz  
- ui.html → 🎨 Tasarımcı Uix  
- ui.css → 👗 Moda Tasarımcısı Cssix  

### 👶 İlk İşçiler  
- eFootball.js → 👶 Çırak Regexçi  
- parseMod.js → 📐 Mühendis Parse  
- normalizeMod.js → 🧹 Temizlikçi Normalize  

### 👔 Yönetim  
- orchestrator.js → 👔 Genel Müdür Orchestrator  
- XXX111.ps1 → 🛠️ Başlatıcı Script  

### 🚬☕ Uzman Analistler  
- macsonucu.js → 🚬☕ Maç Sonucu Uzmanı  
- karsilikligol.js → ⚽ Gol Uzmanı  
- handikap.js → ➕➖ Handikapçı  
- ou.js (oluşturulmalı) → 📊 Üst-Alt Uzmanı  
- tt.js (oluşturulmalı) → 🏠 Takım Golcüsü  

### 🌈🔫 Yatırım Danışmanları  
- opportunity_engine.js → 🌈🔫 Lazer Danışmanları  

### 🎨 Görselleştirme  
- tabx (ui.html) → 🎨 Tablo Sanatçısı  
- filx (seçili js’ler) → 🔍 Filtreci  

### 📖 Çevirmen  
- turkceci.js (oluşturulmalı) → 📖 Türkçe Öğretmeni  

### 👑 Yönetim  
- ceo.js (oluşturulmalı) → 👑 CEO  
- testekibi.js (oluşturulmalı) → 👥 Test Ekibi (25 kişilik kalite kontrol ordusu)  

---

## 🎭 Şirket Hikâyesi – 1’den 75’e

### 🔹 1–5. Aşamalar
1️⃣ Arşiv Bahx 📑 inx alanına ilk veriyi enjekte eder.  
2️⃣ Test Ekibi 👥: “Bahx geldi mi? Eksik satır var mı?”  
3️⃣ Eğer yoksa → Depocu Sdx 📦 yedek verileri getirir.  
4️⃣ Testçiler kontrol eder: “Sdx doğru aktı mı?”  
5️⃣ Eğer o da yoksa → Arşivci SampleData 🗃️ eski kutuları açar.  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Sdx fallback: hazır ✅  
- SampleData: stand-by ✅  

---

### 🔹 6–10. Aşamalar
6️⃣ Testçiler: SampleData düzgün mü?  
7️⃣ Eğer kullanıcı kulx/verx ✍️ veri girdiyse → her şey bypass.  
8️⃣ Türkçeci 📖 halka açıklar: “Kendi verinizi girdiniz → sadece o kullanılacak.”  
9️⃣ Tasarımcı Uix 🎨 inx kutusunu doldurur.  
🔟 Test Ekibi 👥 inputu kontrol eder: boş/dolu loglar.  

🧪 [Ajan QA Test]  
- Kullanıcı veri girişi = pas geçildi ❌  
- Bahx → inx aktif ✅  

---

### 🔹 11–15. Aşamalar
1️⃣1️⃣ Baş Analist Anax 👨‍💼 butona basar → süreç başlar.  
1️⃣2️⃣ Çırak Regexçi 👶 (eFootball.js) bahis desenlerini yakalar.  
1️⃣3️⃣ Test Ekibi 👥 Regex sonuçlarını kontrol eder.  
1️⃣4️⃣ Genel Müdür Orchestrator 👔 parse/enrich/acceptance sürecini başlatır.  
1️⃣5️⃣ Testçiler 👥 Orchestrator’un raporunu CEO’ya yollar.  

🧪 [Ajan QA Test]  
- Regex çalıştı ✅  
- Orchestrator ilk rapor = başarılı ✅  

---

### 🔹 16–20. Aşamalar
🚬☕ Maç Sonucu Uzmanı masasına oturur, elinde cigarası, önünde kahvesi:  
“Bu maçı kim kazanır, kim kaybeder? Hadi hesaplayalım!”  
⚽ Gol Uzmanı bağırır: “İki taraf da gol atar mı? Hemen bakarım!”  
➕➖ Handikapçı: “Ev sahibine 1 gol ekledim, deplasmandan çıkardım. Oran ne oldu?”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Sdx fallback: standby  
- SampleData: pasif  

---

### 🔹 21–25. Aşamalar
📊 Üst-Alt Uzmanı (ou.js): “Toplam gol 2.5 üst mü, alt mı? Hesap bende!”  
🏠 Takım Golcüsü (tt.js): “Ev sahibi kaç gol atar, deplasman kaç gol atar → tek tek hesaplıyorum.”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Gol + Handikap + Üst/Alt uzmanları → aktif ✅  

---

### 🔹 26–30. Aşamalar
🧹 Normalize: “Verileri temizledim, boşlukları sildim.”  
📐 Parse: “Ham veriyi parçaladım, düzenledim.”  
👔 Orchestrator: “Tüm raporları bana verin, ben birleştireceğim!”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Normalize + Parse → çalıştı ✅  
- Orchestrator rapor = başarılı  

---

### 🔹 31–35. Aşamalar
🌈🔫 Lazer Danışmanları: “Fırsatları bulacağız, renklerle işaretleyeceğiz.”  
11 renk lazer sistemi devreye girer.  
📖 Türkçeci: “%5 üstü fırsatlar yeşil ve lazer renklerinde parlıyor.”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Lazer renkleri → başarıyla dağıtıldı 🌈  

---

### 🔹 36–40. Aşamalar
Danışmanlar: “Beklenen Değer (EV) %5’ten yüksek → bu fırsat!”  
Tabloya risk seviyeleri eklendi: yeşil (güvenli), sarı (orta), kırmızı (tehlikeli).  
📖 Türkçeci halka: “Yeşil güvenli, kırmızı riskli, lazer en büyük fırsat.”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Risk renkleri tabloya işlendi 🌈  

---

### 🔹 41–45. Aşamalar
🎨 Tablo Sanatçısı Tabx: “Artık verileri tabloya yerleştiriyorum.”  
🔍 Filtreci Filx: “Arama kutusu + dropdown hazır.”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Tablo kurulumu tamamlandı 🎨  
- Filtreler çalışıyor 🔍  

---

### 🔹 46–50. Aşamalar
👗 Moda Tasarımcısı Cssix: “Butonlar, renkler, 56 punto → hazır!”  
📤 İhracat Departmanı: “CSV indir + TSV indir ekledim.”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- CSS uyumlu ✅  
- Export butonları hazır ✅  

---

### 🔹 51–55. Aşamalar
Filtreci Filx: “Gol yazınca sadece gol satırları kaldı.”  
🎨 Tabx: “Renk kodlarını uyguladım.”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Filtre çalıştı 🔍  
- Renk kodlaması doğru 🌈  

---

### 🔹 56–60. Aşamalar
↕️ Sıralama Mekanizması: “En yüksek EV → en üstte.”  
ℹ️ Tablo Durum Bilgisi: “Toplam: 100 | Filtreli: 25 | Sayfa: 1/5”  
👑 CEO: “Harika iş çıkardınız!”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Sıralama → OK  
- CEO onayı ✅  

---

### 🔹 61–65. Aşamalar
Kullanıcı filtreyi dener: “Handikap bahislerini göster.”  
Kullanıcı renkleri görür 🌈: “Yeşil güvenli, lazer en büyük fırsat.”  
Kullanıcı sıralama yapar ↕️.  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Filtre ve sıralama çalıştı 👍  

---

### 🔹 66–70. Aşamalar
Kullanıcı CSV indirir 📥.  
📖 Türkçeci halka: “Artık en cahil insan bile tabloyu anlayabilir.”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- CSV export → başarılı  
- Türkçeci onayladı 📖  

---

### 🔹 71–75. Aşamalar
👔 Orchestrator final raporu hazırlar.  
👥 Test Ekibi CEO’ya rapor yollar.  
👑 CEO: “Sevgili çalışanlarım, mükemmel iş çıkardınız.”  
🎉 Final: Şirket ışıkları kapanır, tablo kalır 🌈.  
📖 Türkçeci halka: “Yeni veri gelince yine buradayız.”  

🧪 [Ajan QA Test]  
- inx içerik: Bahx ✅  
- Final rapor: tamamlandı 🎉  
