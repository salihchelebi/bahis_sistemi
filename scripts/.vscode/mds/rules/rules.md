## 📘 Operasyon Günlüğü Kuralı (Zorunlu)

Bu kuralların amacı, yapılan işlemlerin kolayca **takip edilebilmesi** ve **Task’a bağlı görevler** ile **Task dışı bağımsız işlemlerin** ayrı ayrı net biçimde kaydedilmesidir.

---

### 🔹 Temel Mantık

1. **Task Bazlı Günlükler** : Eğer işlem bir `tasks.json` ya da belirli bir Task dosyasına bağlıysa, kayıt **o Task’ın kendi başlığı altında** tutulur. (Örn: `### 🗂️ Task: anax_task.json`)
2. **Bağımsız İşlemler Günlüğü** : Eğer işlem bir Task dosyasına ait değilse, kayıt **ayrı bir bölümde** tutulur. (Örn: `### 🔧 Bağımsız İşlem`)
3. **Başarılı / Başarısız** : Her kayıtta checkbox + emoji ile durum işaretlenir.
4. **Başarısız İşlemler** : 5–15 arası düzeltme talimatı yazılır → uygulanır → tekrar değerlendirilir.
5. **Kanıtlar** : Her kayıtta log ve dosya yolları mutlaka belirtilir.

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
- Log: `C:\\codes\\bahis\\rapor.txt` / `C:\\codes\\bahis\\logs\\*.log`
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

`C:\\codes\\bahis\\.vscode\\basarili-basarisiz.md`

Bu yapıyla:

* **Task’ler** tek başlık altında gruplanır, altına tüm görev kayıtları yazılır.
* **Task dışı bağımsız işler** başka başlık altında toplanır.
* Takip kolaylaşır, karışıklık engellenir.
