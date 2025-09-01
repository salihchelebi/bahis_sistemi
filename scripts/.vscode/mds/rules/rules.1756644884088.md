## 📘 Operasyon Günlüğü Kuralı (Zorunlu)

Bu kuralların amacı, yapılan işlemlerin kolayca **takip edilebilmesi** ve **Task’a bağlı görevler** ile **Task dışı bağımsız işlemlerin** ayrı ayrı net biçimde kaydedilmesidir.

---

### 🔹 Temel Mantık

1. **Task Bazlı Günlükler** : Eğer işlem bir `tasks.json` ya da belirli bir Task dosyasına bağlıysa, kayıt **o Task’ın kendi başlığı altında** tutulur. (Örn: `### 🗂️ Task: anax_task.json`)
2. **Bağımsız İşlemler Günlüğü** : Eğer işlem bir Task dosyasına ait değilse, kayıt **ayrı bir bölümde** tutulur. (Örn: `### 🔧 Bağımsız İşlem`)
3. **Başarılı / Başarısız** : Her kayıtta checkbox + emoji ile durum işaretlenir.
4. **Başarısız İşlemler** : 5–15 arası düzeltme talimatı yazılır → uygulanır → tekrar değerlendirilir.
5. **Kanıtlar** : Her kayıtta log ve dosya yolları mutlaka belirtilir.

   şimdiki ve bundan sonraki tüm cevaplarında kesinlikle ve kesinlikle konuştuğumuz bu alanda ne yapmak istediğini bana  her zaman metaforik olarak bir şirketin yönetilmesi metaforu üzerinden açıkla teknik terimlerle açıklama yapmadan metaforik olarak açıkla . böylece ne olduğunu çok net bir şekilde anlayabilirim. bana burda metaforik olarak yaptığın anlatımda kısa maddeler halinde her biri 10 kelimeyi geçmeyecek 5 er maddelik şeklinde yaz tüm metaforları .hala aşırı teknik bir dil kullanıyorsun ve hiçbirşey anlamıyorum . benden ne istediğini bile anlamıyorum . lütfen şimdi ve bundan sonra yaptığın tüm işleri bu şekilde metaforize ederek anlat .
   kısa ama son derece anlaşılır şirket işleyişi metaforu üzerinden .

   1- Light mode ile ağır işler ertelenip hızlı rapor alınsın ama full işlemler için kod içersine todolar eklensin gelecekte yapılması gerekenler şeklinde boş bir zamanımızda onlarıda yaparız.

   2- ayrıca neden yapılanları her zaman buraya eklemiyorsun C:\codes\bahis\.vscode\basarili-basarisiz.md ( içindeki formatı okuyarak doldur her zaman şimdi ve gelecekte yapılacak herşey için )
   3-
   zaten dilinden anlamıyorum sen benden görev bekliyorsun ai olan sensin ben değilim kendi yapabileceklerini bana yıkma . uzun sürecek işleri ; ai zekan ile işin büyüklüğü ve tamamlanma süresini düşünerek 2 dakikanın üzerinde olabilecek işleri 2 şer dakikada çözülecek bloklar halinde planla .

---

### 🗂️ Task Bazlı Günlük Şablonu

```md
### 🗂️ Task: <Task Dosyası Adı>

#### 📝 Kayıt
- Tarih-Saat: YYYY-MM-DDTHH:mm:ssZ
- Task label adı: …
- Özet/Çıktı: …

**Durum:**
- Başarılı: - [ ] / - [x] ✅
- Başarısız: - [ ] / - [x] ❌

**(Başarısızsa) Düzeltme Talimatları (5–15):**
1. …
2. …
3. …
…

**Uygulama Raporu:**
- Uygulanan adımlar: …
- Notlar/Log: …

**Tekrar Değerlendirme:**
- Başarılı: - [ ] / - [x] ✅
- Başarısız: - [ ] / - [x] ❌

**Kanıtlar:**
- Log: `C:\\codes\\bahis\\rapor.txt` / `C:\\codes\\logs\\*.log`
- İlgili dosyalar: …
```

---

### 🔧 Bağımsız İşlemler Günlüğü Şablonu

```md
### 🔧 Bağımsız İşlem

#### 📝 Kayıt
- Tarih-Saat: YYYY-MM-DDTHH:mm:ssZ
- İşlem adı: …
- Açıklama: …

**Durum:**
- Başarılı: - [ ] / - [x] ✅
- Başarısız: - [ ] / - [x] ❌

**(Başarısızsa) Düzeltme Talimatları (5–15):**
1. …
2. …
…

**Uygulama Raporu:**
- Adımlar: …
- Notlar: …

**Tekrar Değerlendirme:**
- Başarılı: - [ ] / - [x] ✅
- Başarısız: - [ ] / - [x] ❌
```

---

### 📑 Günlük dosyası yolu

`C:\codes\bahis\.vscode\basarili-basarisiz.md`

Bu yapıyla:

* **Task’ler** tek başlık altında gruplanır, altına tüm görev kayıtları yazılır.
* **Task dışı bağımsız işler** başka başlık altında toplanır.
* Takip kolaylaşır, karışıklık engellenir.
