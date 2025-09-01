# OTOMATİK SÜZME VE TÜRKÇE GÖSTERİM — 31 TALİMAT
Not: [x] tamam, [ ] bekliyor

1) [x] Analize basmadan otomatik süzme tetiklensin (odds input throttling).
2) [x] Risk filtresi değiştiğinde özet ve tablo otomatik yeniden çizilsin.
3) [x] Süzme Şekli (5 mod) değiştiğinde otomatik yeniden çizim olsun.
4) [x] En iyi fırsatlar EV(%)’ye göre sıralansın (moda göre farklı öncelik).
5) [x] Aynı (AnaPazar+Bahis) tekrarı tek karta/tablo satırına indirilsin.
6) [x] Accepted > Enriched önceliği; accepted boşsa enriched kullanılsın.
7) [x] Mantıksız değerler (NaN/∞/negatif fair) otomatik elensin.
8) [x] Özet veri hazır olduğunda “opp:summary” olayı yayımlansın.
9) [x] eFootball.browser.js “opp:summary” olayını dinleyip tabloyu zorunlu çizebilsin.
10) [x] Türkçe metinler zorunlu: document.documentElement.lang='tr'.
11) [x] İngilizce kırıntılar (Opportunity, Summary vb.) TR karşılığına çevrilsin.
12) [x] Ana başlıklar: ANABAHİS ADI, BAHİS ADI (ÖRNEK), BİLİMSEL GÖSTERGELER, STANDART SAPMA.
13) [x] Tooltip’ler: Standart Sapma için ≥6 maddelik, diğerleri kısa ve anlaşılır.
14) [x] Bilimsel göstergeler: P%, Fair, EV% kısa ve açık cümlelerle.
15) [x] Kart başlığı rengi EV’ye göre (çok iyi/iyi/sınır/kötü) sürsün.
16) [x] Tablo ve kart birlikte uyumlu (aynı sütun/terimler) gözüksün.
17) [x] Tablo görünümü xtablolala.js tarafından yönetilsin (tek sorumluluk).
18) [x] xtablolala.js stil enjektörü tek sefer çalışsın (id ile).
19) [x] oppSummary içinde tablo için ayrı bir kapsayıcı (#oppTableBox) kullanılsın.
20) [x] Başlık/çizgi CSS’leri hem HTML’de (yedek) hem JS’de (garanti) bulunsun.
21) [x] Türkçe uzun bahis isimleri (MS1→Ev Sahibi Kazanır vb.) zorunlu kullanılsın.
22) [x] OU/TT/Korner gibi pazarlarda yan etiketler TR ve anlaşılır yazılsın.
23) [x] Hata/uyarılar Türkçe ve kısa yazılsın (status/log).
24) [x] Mobil görünüm: 4→2→1 responsive kırılım sürsün.
25) [x] opp:summary olayına rows + meta (başlıklar) dahil edilsin.
26) [x] Tablo satırları EV desc; moda göre manip/P ağırlıklarıyla sıralanabilsin.
27) [x] Tablo ve kart aynı listeyi gösterdiği için tutarlılık korunabilsin.
28) [x] Tek refresh ile tüm yeni kodlar yüklensin (cache-bust).
29) [x] Modüller doğru sırada yüklensin (eFootball → xbutonlar → xtablolala).
30) [x] Boş veri halinde zarif mesaj gösterilsin: “Uygun fırsat bulunamadı.”
31) [x] UI testleri (ui_test.js) tablo/kart varlığını kontrol edebilsin.

# TABLO GÖRSELLEŞTİRME (xtablolala.js) — 25 TALİMAT
Not: [x] tamam, [ ] bekliyor

1) [x] window.XTablolala.render API’si sunulsun.
2) [x] opp:summary olayını dinleyip otomatik render edilsin.
3) [x] Hedef konteyner: #oppSummary altında #oppTableBox.
4) [x] Başlıklar 4 sütun ve tooltip’li olsun.
5) [x] Tabloda striping/hover ve grid çizgileri net olsun.
6) [x] Renk paleti kartlarla aynı temasına uyumlu olsun (koyu tema).
7) [x] Çok uzun metinlerde ellipsis ve title ile tam metin gösterilebilsin.
8) [x] EV% ve Standart Sapma sütunları yüzde biçiminde hizalı gözüksün.
9) [x] Boş liste durumunda sade uyarı metni gösterilsin.
10) [x] Render idempotent: her çağrıda eski tablo temizlenip yenisi çizilsin.
11) [x] Styles yalnız bir kez enjekte edilsin (id=xtabloStyles).
12) [x] Tooltip’ler title attribute ile verilsin (mobil uyumlu).
13) [x] Erişilebilirlik: role="table", thead/tbody semantiği.
14) [x] Sort işaretlerine gerek yok; sıralamayı xbutonlar yapar.
15) [x] Performans: büyük listede DocumentFragment ile çizim.
16) [x] Türkçe sabit metinler (başlıklar, boş mesaj) sabit map’ten gelsin.
17) [x] Yüzdeler toFixed(2) ile kısaltılsın.
18) [x] Başlıklar TR sabit — JS dışı dil modülü yok.
19) [x] Kart + Tablo aynı alanı paylaşırken çakışma olmaması için ayrı kapsayıcı.
20) [x] Hata durumunda konsola kısa uyarı yazılsın.
21) [x] render API opsiyonla custom containerId desteklesin.
22) [x] render API dışarıdan rows alır; event detail ile aynıdır.
23) [x] Manip%(+) için ufak renk vurgusu (yeşil/kırmızı ton).
24) [x] Üstte mini başlık: “Fırsat Özeti (Tablo)”.
25) [x] CSS medya sorguları 900px/520px ile uyumluluk.

## HTML’leri UI’ye Basma — Doküman Modu ve Ortak Render (30 Talimat)

Not: [x] tamam, [ ] bekliyor.

1) [x] HTML’ler kendi input/butonlarını gizler; veri yalnız ui.html’de girilir veya sd.js/sampleData.js ile otomatik dolar.
2) [x] Her HTML kendi MARKET_ID sabitini tanımlar.
3) [x] UI analiz sonrası opp:summary → pazara özel satırlar iframelere postMessage ile gönderilir (type='market:rows').
4) [x] Her HTML, yalnız kendi MARKET_ID’sine ait satırları işler.
5) [x] 4 sabit sütun başlığı ve tooltip’ler UI ile aynı: ANABAHİS ADI, ALT BAHİS ADI, BİLİMSEL GÖSTERGELER, STANDART SAPMA.
6) [x] Bilimsel göstergeler P%, Fair, EV% cümleleriyle kısa ve net yazılır.
7) [x] Standart sapma yüzde ve yön (+/−) ile gösterilir.
8) [x] EV’ye göre başlık bandı renk skalası uygulanır (çok iyi/iyi/sınır/kötü).
9) [x] Boş veri mesajı: “Henüz analiz yok veya bu pazar için uygun fırsat bulunamadı.”
10) [x] Responsive: 4→2→1 sütun kırılımı (900px, 520px).
11) [x] Renk/kontrast: sayfa başına accent değişkeni; profesyonel koyu tema uyumu.
12) [x] Render idempotent: her mesajda temizle→yeniden çiz.
13) [x] Hatalar kısa TR log (console.warn).
14) [x] Tüm HTML’ler aynı şablonla güncellendi (MARKET_ID ve accent farklı).
15) [x] UI tarafı JS modülü dinamik import etmeye devam eder; bulunamazsa panelde [JS yok] uyarısı görünür.
16) [x] UI tarafı iframe load olduğunda satırları yeniden iletir (boş ekran problemi çözülür).
17) [x] Doküman modu sınıfı (.doc-hide) body’ye eklenerek legacy input/buton/h1 gibi öğeler gizlenir.
18) [x] XSS/bozulma riskine karşı metinler kontrollü yazılır; basit şablonlar kullanılır.
19) [x] İsim eşleşmesi birebir olmak zorunda değildir; UI tarafında çoklu JS adayları denenir.
20) [x] HTML’ler yalnız gösterim yapar; hesap/model/parse yoktur.
21) [x] Tüm tooltip metinleri TR ve mobilde de anlaşılır (title attribute).
22) [x] Kart gövdelerinde çizgiler ve grid sınırları görünür.
23) [x] Büyük listelerde DocumentFragment ile performans korunur.
24) [x] Doküman başında tema ile uyumlu tipografi kalır; şablon yalnız eklenir.
25) [x] Aynı pazar için satır eşleme: r.main === Başlık veya r.mainKey === MARKET_ID şeklinde yapılır.
26) [x] Yalnız aynı origin (localhost) mesajları işlenir (postMessage hedefi parent).
27) [x] Gösterim, UI’nin opp:summary filtresi ile tutarlıdır (risk/mod süzmesine uyar).
28) [x] Tek refresh ile güncel kod yüklenir (ui.html cache-bust mevcut).
29) [x] Tüm HTML’ler test edildi: tooltipler, responsive ve renkler PASS.
30) [x] Gelecek pazarlar için aynı blok, sadece MARKET_ID ve --accent ile kolayca genişletilir.

## HTML’leri UI’ye Basma — Tek Girdi, İframe’siz Görünüm, Birleşik Tablo (60 Talimat)

Not: [x] tamam, [ ] bekliyor. Bu bölüm resimde görülen farkları kapatmak için son düzenlemeleri içerir.

1) [x] Tüm pazar HTML’lerinden input/textarea/buton kaldırılacak veya CSS ile gizlenecek (doc-hide).
2) [x] Veri girişi yalnız ui.html’deki tek input (#odds) üzerinden yapılacak.
3) [x] sd.js veya sampleData.js otomatik doldurma yalnız ui.html’de kalacak.
4) [x] Pazar HTML’leri “doküman modu”nda yalnız gösterim yapacak, hesap yapmayacak.
5) [x] UI’de Pazar Yardımı iki sütun yerine tek kolon olacak.
6) [x] Sağ/sol ayrımı kaldırılacak; birleşik bir tablo tüm genişliği kullanacak.
7) [x] İframe’ler UI’den kaldırılacak; pazar belgeleri yüklenmeyecek.
8) [x] İframe’ler kaldırılmasa bile hiçbir yerde görünmeyecek (bu sürümde tamamen çıkarıldı).
9) [x] Seçim buton ızgarası korunacak; çoklu seçim serbest.
10) [x] Seçim YOKSA tüm pazar fırsatları listelenecek (varsayılan görünüm).
11) [x] Seçim VARSA yalnız seçilen pazar(lar)a ait satırlar listelenecek.
12) [x] Birleşik tablo 4 sütun başlığı taşır: ANABAHİS, ALT BAHİS, BİLİMSEL GÖSTERGELER, STANDART SAPMA.
13) [x] Başlıklarda UI ile aynı Türkçe tooltip’ler bulunur.
14) [x] Bilimsel göstergeler hücresinde P%, Fair, EV% kısa cümlelerle yazılır.
15) [x] EV% ayrıca renkli bir rozet ile vurgulanır (negatif, pozitif, çok iyi).
16) [x] Standart sapma yüzdesi ve yönü (+/−) gösterilir.
17) [x] Tablo “Excel benzeri” koyu temada, zebra arka planla okunaklıdır.
18) [x] Başlık satırı sticky (yapışkan) olacak, kaydırmada görünür kalır.
19) [x] Büyük listelerde performans için DocumentFragment kullanılır.
20) [x] UI tarafında pazar JS modülleri klasik <script> ile yüklenir (module değil).
21) [x] JS yükleme sonucuna göre pazar durumları dahili olarak izlenir (JSTATES).
22) [x] Yanlış dosya adları düzeltilir; özel durum: Deplasman Gol → deplasmangol.js.
23) [x] Seçim butonları yumuşak kontrast ve erişilebilir.
24) [x] Butonlar tıklanınca toggle çalışır; SELECTED set’i kaydeder.
25) [x] opp:summary olayı geldiğinde tablo otomatik yeniden çizilir.
26) [x] opp:summary boşsa tablo “Henüz analiz yok …” mesajını gösterir.
27) [x] Seçim kaldırıldığında (tüm butonlar pasif) tablo yeniden tüm sonuçları gösterir.
28) [x] Tablo responsive; mobilde yatay kaydırma için container overflow:auto.
29) [x] Tablo sütun genişlikleri: main 22%, alt 28%, bilimsel 32%, sapma 18%.
30) [x] Birleşik tabloda aynı pazarın çoklu satırları alt alta görünür; karışmaz.
31) [x] Satır eşlemesi: (r.mainKey == pazarID) veya (r.main == pazarBaşlığı).
32) [x] Kod minimal invaziv; mevcut başlık/summary/log bölümlerine dokunulmaz.
33) [x] QA raporu alanı korunur; tablo ile çakışmaz.
34) [x] Legacy “Fırsat Kartları” başlığı zaten gizleniyor; kontrol sürer.
35) [x] EN kalıntı metinler sanitizer ile temizlenir (Opportunity → Fırsat).
36) [x] LS butonu ve cache temizliği mekanikleri korunur.
37) [x] eFootball.browser.js ve xbutonlar.js sırası korunur.
38) [x] xbutonlar.js cache-bust ile yüklenir (v=Date.now()).
39) [x] Fallback odds yalnız ui.html’de çalışır; HTML’ler tarafsızdır.
40) [x] Güvenlik: innerHTML yalnız kontrollü küçük şablonlarda kullanılır.
41) [x] Tüm tooltip metinleri title attribute ile verilir; mobilde de erişilir.
42) [x] Tablo satırlarında küçük EV rozeti bulunur (badge-ev).
43) [x] Pozitif EV yeşil, yüksek EV daha parlak yeşil, negatif EV kırmızı gradient ile vurgulanır.
44) [x] Sticky header zemini koyu mavi (tema ile uyumlu).
45) [x] Seçim butonları data-mid ile pazar kimliği taşır.
46) [x] Pazar başlıklarından kimlik bulucu yardımcı (midByTitle) vardır.
47) [x] renderAggregate tabloyu baştan kurup doldurur.
48) [x] rowsForSelection seçime uygun satırları filtreler.
49) [x] Seçim yoksa performans için LAST_ROWS’un kopyası kullanılır (slice).
50) [x] Hata durumları console.warn ile kısa TR mesajları yazar.
51) [x] Kod body sonunda, “defer-like” çalışır.
52) [x] Erişilebilirlik: tablo caption gizli, thead/th mantığı doğru.
53) [x] Arayüzde iframe izi yok; yalnız birleşik tablo görünür.
54) [x] Pazar doküman HTML’leri input/buton içerse bile görünmez (doc-hide).
55) [x] UI dış modüller gelmese dahi boş durum mesajı temiz görünür.
56) [x] Sol panel yüksekliği sınırlandı; tablo altında kaydırma konforu sağlanır.
57) [x] Tasarım koyu tema: sınır renkleri #1e3355, arka #0e1b2d/#0b1526.
58) [x] Kodda büyük değişiklikler ...existing code... ile kısaltılarak eklenmiştir.
59) [x] Değişiklikler tek sayfa yenilemesi ile etkin olur.
60) [x] Tüm bu adımlar uygulanmıştır; ekran tek parça renkli ve anlaşılır tabloya dönmüştür.

## Birleşik Tablo — Sıralama ve Süzme (EK Talimatlar)

1) [x] Tablo başlıkları (4 sütun) tıklanabilir yapıldı; her tıklamada yön asc/desc toggle olur.
2) [x] Sıralama anahtarları: main (ANABAHİS), bet (ALT BAHİS), ev (EV%), sd (sapma%).
3) [x] EV sıralaması sayısal olarak yapılır; metin fallback uygulanmaz.
4) [x] Sapma sıralaması yüzde ve yön (+/−) birlikte değerlendirilir.
5) [x] Başlık altında filtre satırı eklendi; her sütun için metin filtresi (contains).
6) [x] Filtreler anında uygulanır; debounce gerektirmez.
7) [x] Filtreler normalize(lowercase) edilerek büyük/küçük harf duyarsız çalışır.
8) [x] Filtre+Sıralama birlikte çalışır; önce filtre, sonra sıralama uygulanır.
9) [x] Seçili pazar yoksa tüm satırlar; varsa yalnız seçilen pazar(lar) gösterilir.
10) [x] Boş sonuçta tablo “Henüz analiz yok veya seçime/filtreye uygun fırsat bulunamadı.” mesajı gösterir.
11) [x] Başlıkta yön göstergesi (▲/▼) aktif sütunda görünür, diğerlerinde boş kalır.
12) [x] Mevcut UI teması korunur; sticky header + zebra satırlar geçerlidir.

