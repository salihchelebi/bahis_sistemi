# ===============================
# 🔹 KISAYOLLARIN AÇIKLAMASI
# ===============================

* **inx** = `C:\codes\bahis\futbol\ui.html` dosyasındaki **input alanı**
* **sdx** = `C:\codes\bahis\futbol\js\sd.js` + `C:\codes\bahis\futbol\js\sampleData.js` (birlikte)
* **bahx** = `C:\codes\bahis\test\xx-bahis-oranlari.txt`
* **kulx / verx** = Kullanıcı manuel veri girdiğinde öncelik **kullanıcı verisidir** → bahx/sdx devre dışı kalır.
* **dosx** = Yüklediğin `dos.txt` (lokalde: `C:\codes\bahis\XXX-DOSYALAR.md`). Projedeki tüm dosyaların görevlerini içerir, hangi pazar hangi dosyada çözülüyor, regex hangi dosyada uygulanıyor vb.
* **uix** = `C:\codes\bahis\futbol\ui.html` arayüz dosyası
* **anax** = uix içinde bulunan **Analiz butonu**; regex + lambda mantığıyla tüm js dosyalarını işleyip tek tabloya toplar.
* **tabx** = uix’te oluşturulacak tablo → excel mantığıyla çalışır, fırsatları **trafik ışığı renkleri** ile sıralar, filtrelenebilir, uzman tasarımlı.
* **filx** = dosx’e göre seçilen, regex + filtreleme yapan js dosyaları; veriler anax tetiklendiğinde doğru şekilde süzülür.

---

# Geliştirilmiş 10 Adımlı Eylem Planı

---

### **GÖREV 1: Veri Yükleme Zincirinin Kurulması ve Önceliklendirilmesi**

Bu görev, `uix` arayüzündeki `inx` input alanının, belirlenen hiyerarşiye göre her zaman dolu olmasını garanti altına almayı amaçlar.

1.  **Talimat 1.1:** Sistemin ilk adımı olarak, `bahx` dosyasındaki (`xx-bahis-oranlari.txt`) verileri okuyarak `inx` input alanına yüklemeyi dene.
2.  **Talimat 1.2:** Eğer `bahx` kaynağına erişilemez veya dosya boş ise, ikinci öncelik olarak `sdx` içerisindeki `sd.js` dosyasına yönelmelisin.
3.  **Talimat 1.3:** `sd.js` dosyasının da başarısız olması durumunda, üçüncü ve son otomatik kaynak olan `sampleData.js` dosyasının içeriğini kullanmalısın.
4.  **Talimat 1.4:** `kulx / verx` senaryosunu sürekli dinle; kullanıcı `inx` alanına manuel veri girdiğinde bu durum en yüksek önceliğe sahip olacaktır.
5.  **Talimat 1.5:** Kullanıcı manuel veri girişi yaptığında (`kulx / verx` aktif), diğer tüm otomatik veri yükleme mekanizmalarını (`bahx`, `sdx`) anında devre dışı bırak.
6.  **Talimat 1.6:** Veri kaynağı ne olursa olsun, `inx` alanına yüklenen ham metnin sonraki analiz adımları için hazır olduğundan emin olmalısın.
7.  **Talimat 1.7:** Bu görevin başarıyla tamamlanması, `inx` alanının içeriğinin sonraki regex pipeline sürecine güvenli bir şekilde aktarılmasını tetikleyecektir.
8.  **Talimat 1.8:** Veri yükleme sürecinde `dosx` dosyası kullanılmaz, çünkü bu aşama yalnızca doğru veri kaynağını seçmekle ilgilidir ve dosya analizi gerektirmez.
9.  **Talimat 1.9:** Her bir yükleme adımının sonucunu logla; hangi kaynaktan veri alındığını veya hangi kaynakların başarısız olduğunu kaydetmelisin.
10. **Talimat 1.10:** Nihai olarak, `inx` alanının dolu ve sonraki görevin başlaması için hazır olduğunu sisteme bildiren bir tamamlanma sinyali gönder.

---

### **GÖREV 2: Arayüz (UI) Elementlerinin Hazırlanması ve Yapılandırılması**

Bu görev, `XXX111.ps1` scripti tetiklendiğinde, `uix` arayüzünün kullanıcı etkileşimine hazır hale getirilmesini kapsar.

1.  **Talimat 2.1:** `XXX111.ps1` scripti çalıştığında, ilk olarak Görev 1'in başarıyla tamamlandığını ve `inx` input alanının dolu olduğunu doğrula.
2.  **Talimat 2.2:** `eFootball.js` modülünü, `inx` alanındaki verileri ayrıştıracak birincil regex handler olarak yapılandır ve önbelleğe al.
3.  **Talimat 2.3:** Arayüzdeki `anax` analiz butonunu, mevcut olsa bile her seferinde yeniden oluşturarak tutarlı bir kullanıcı deneyimi sağla.
4.  **Talimat 2.4:** `anax` butonunun stilini `dosx` içinde belirtildiği gibi ayarla: 56 punto kalın yazı, yeşil arka plan ve geniş yuvarlatılmış kenarlar.
5.  **Talimat 2.5:** `tabx` olarak adlandırılan sonuç tablosunun iskelet yapısını HTML içinde oluştur, ancak başlangıçta içini boş bırakarak veri bekler halde tut.
6.  **Talimat 2.6:** `tabx` tablosuna, Excel benzeri bir görünüm ve his kazandırmak için gerekli olan temel CSS sınıflarını ve yapısal etiketleri ata.
7.  **Talimat 2.7:** Trafik ışığı renk kodlaması (`yeşil`, `sarı`, `kırmızı`) için kullanılacak CSS sınıflarını `tabx` tablo yapısına önceden tanımla.
8.  **Talimat 2.8:** `filx` mantığını kullanarak, arayüzdeki arama kutusuna yazılan metne göre tablo içeriğini anlık olarak filtreleme yeteneği ekle.
9.  **Talimat 2.9:** `eFootball.js`, `normalizeMod.js` ve `parseMod.js` gibi çekirdek `filx` modüllerinin `anax` butonu tetiklendiğinde erişilebilir olmasını sağla.
10. **Talimat 2.10:** Tüm UI hazırlık adımları tamamlandığında, arayüzün kullanıcıdan `anax` butonu ile komut beklemeye hazır olduğunu sisteme bildir.

---

### **GÖREV 3: Analiz Sürecinin Tetiklenmesi ve Veri İşleme Akışı**

Bu görev, `anax` butonuna tıklandığında başlayan ve `orchestrator.js` tarafından yönetilen karmaşık veri işleme sürecini detaylandırır.

1.  **Talimat 3.1:** `anax` butonuna yapılan `onclick` eylemini dinle ve tıklandığında tüm analiz sürecini başlatan lambda fonksiyonunu tetikle.
2.  **Talimat 3.2:** Lambda fonksiyonu içinde, `inx` alanındaki ham veriyi `eFootball.js` kullanarak ön ayrıştırma işleminden geçir ve yapılandırılmış hale getir.
3.  **Talimat 3.3:** Sürecin merkez yöneticisi olan `orchestrator.js` modülünü, ayrıştırılmış veriyle birlikte çağırarak ana işleme akışını başlat.
4.  **Talimat 3.4:** `orchestrator.js` ilk olarak `parse` adımını uygulamalı, gelen verinin temel yapısını ve geçerliliğini kontrol etmelidir.
5.  **Talimat 3.5:** `parse` adımından sonra, `enrich` adımını başlatarak veriyi `dosx` içinde tanımlanan ek pazar bilgileriyle zenginleştirmelisin.
6.  **Talimat 3.6:** Zenginleştirilmiş veriyi, `acceptance` adımında önceden tanımlanmış iş kurallarına ve eşik değerlerine göre bir dizi teste tabi tut.
7.  **Talimat 3.7:** `acceptance` testlerini geçen tüm geçerli veri setlerini, bir sonraki pazar analizi görevi için ayrı bir havuzda topla.
8.  **Talimat 3.8:** `acceptance` testlerini geçemeyen tüm veri setlerini ise nedenleriyle birlikte loglayarak ayrı bir `rapor` çıktısı olarak hazırla.
9.  **Talimat 3.9:** `orchestrator.js`'in her bir adımı (parse, enrich, acceptance) tamamlama süresini ve sonuçlarını performans takibi için kaydetmelisin.
10. **Talimat 3.10:** Geçerli veriler havuzu hazır olduğunda, pazar analizi ve fırsat hesaplama görevinin başlaması için bir sonraki adımı tetikle.

---

### **GÖREV 4: Pazar Analizi ve Fırsatların Hesaplanması**

Bu görev, `orchestrator.js`'ten gelen geçerli verilerin, `dosx`'te tanımlı pazar modülleri ve `opportunity_engine.js` ile işlenerek somut fırsatlara dönüştürülmesini içerir.

1.  **Talimat 4.1:** `dosx` dosyasını referans alarak, geçerli veri setinde bulunan her bir pazar türü için ilgili JavaScript modülünü dinamik olarak yükle.
2.  **Talimat 4.2:** `macsonucu.js`, `karsilikligol.js`, `handikap.js` gibi her bir pazar modülünü, kendi pazar türüne ait veriyle besleyerek çalıştır.
3.  **Talimat 4.3:** Her pazar modülünün, gelen veri için olasılık, adil oran (fair odds) ve beklenen değer (EV) gibi spesifik hesaplamaları yapmasını sağla.
4.  **Talimat 4.4:** Tüm pazar modüllerinden gelen işlenmiş ve zenginleştirilmiş sonuçları, tek bir ana veri yapısı altında tutarlı bir formatta birleştir.
5.  **Talimat 4.5:** Birleştirilmiş ve zenginleştirilmiş bu veri setini, fırsatları tespit etmekle görevli olan `opportunity_engine.js` modülüne girdi olarak sağla.
6.  **Talimat 4.6:** `opportunity_engine.js` içinde, önceden tanımlanmış "fırsat" kriterlerine (örn: value > %5) uyan satırları belirlemesini sağla.
7.  **Talimat 4.7:** Fırsat olarak belirlenen her bir satıra, `tabx` tablosunda trafik ışığı renkleriyle gösterilecek olan risk seviyesini (yüksek, orta, düşük) ata.
8.  **Talimat 4.8:** Pazar modüllerinin çalışması sırasında oluşan hataları veya eksik verileri yakala ve bu durumları sonuç raporuna ekle.
9.  **Talimat 4.9:** Fırsat motorunun analiz ettiği toplam satır sayısını ve bulduğu potansiyel fırsat sayısını istatistiksel olarak kaydet.
10. **Talimat 4.10:** Analizi tamamlanmış, renklendirilmiş ve sıralamaya hazır nihai veri setini, `tabx`'te görselleştirilmek üzere son göreve gönder.

---

### **GÖREV 5: Sonuçların Görselleştirilmesi ve Filtrelenmesi**

Bu son görev, analiz edilmiş nihai verinin, kullanıcı dostu ve interaktif `tabx` tablosunda sunulmasını ve filtrelenmesini sağlar.

1.  **Talimat 5.1:** Görev 4'ten gelen nihai veri setini al ve `tabx` tablosunun gövdesini (`tbody`) bu verilerle dinamik olarak doldur.
2.  **Talimat 5.2:** Her bir satırı oluştururken, `opportunity_engine.js` tarafından atanan risk seviyesine göre trafik ışığı renklerini (CSS sınıflarını) uygula.
3.  **Talimat 5.3:** `tabx` tablosunun başlıklarına (`thead th`), tıklandığında ilgili sütuna göre artan veya azalan sıralama yapacak olay dinleyicileri ekle.
4.  **Talimat 5.4:** `filx` mantığını kullanarak, arayüzdeki arama kutusuna yazılan metne göre tablo içeriğini anlık olarak filtreleme yeteneği ekle.
5.  **Talimat 5.5:** Pazar türü, risk seviyesi veya diğer kategorilere göre `tabx` içeriğini süzmek için kullanılan dropdown filtrelerini işlevsel hale getir.
6.  **Talimat 5.6:** Tablonun genel görünümünün, `dosx` içinde tanımlanan "uzman tasarım" kriterlerine (temiz, okunaklı, profesyonel) uygun olduğundan emin ol.
7.  **Talimat 5.7:** `normalizeMod.js` ve `parseMod.js` gibi çekirdek `filx` modüllerinin, filtreleme işlemleri sırasında veriyi tutarlı tutmak için aktif olmasını sağla.
8.  **Talimat 5.8:** Kullanıcı bir filtre uyguladığında veya sıralama yaptığında, tablonun mevcut durumunu (örn: "50 sonuçtan 15'i gösteriliyor") kullanıcıya bildir.
9.  **Talimat 5.9:** Tüm görselleştirme ve filtreleme işlemleri tamamlandığında, sistemin "Hazır" ve etkileşime açık olduğunu belirten son bir durum güncellemesi yap.
10. **Talimat 5.10:** Kullanıcının mevcut tablo görünümünü (sıralama ve filtrelerle birlikte) CSV veya başka bir formatta dışa aktarabilmesi için bir buton ekle.