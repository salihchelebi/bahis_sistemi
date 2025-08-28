<!--
Telif Hakkı © 2025 Salih Çelebi
Ticari kullanım yasaktır.
Dosya: ne_ise_yarar.md
Konum: C:\codes\bahis\yedek\futbol\md\ne_ise_yarar.md
-->
ui.html

{

  "project_name": "Futbol Bahis Pazarları Standardizasyonu",

  "task_title": "harikalalastirma_plani",

  "purpose": "Bu master task.json’un amacı, proje içerisindeki tüm futbol bahis pazarlarına ait JavaScript dosyalarını tek ve bütünleşik bir formalizasyona çekmektir. Amaç: her dosyada yalnızca basit oran hesaplamaları değil, aynı zamanda Poisson/Skellam temelli matematiksel modelleme, tilt ve kart düzeltmeleri, kalibrasyon, posterior birleşim, edge/Kelly analizi, loglama ve UI entegrasyonu gibi gelişmiş özelliklerin standart hale getirilmesidir. Böylece tüm sistem bilimsel doğruluk, güvenilirlik ve kullanıcı arayüzü açısından homojenleşir.",

  "scope": {

    "main_modules": [

    "C:\\codes\\eFootball.js",

    "C:\\codes\\eFootball.browser.js",

    "C:\\codes\\efutbol_script_tmp.js"

    ],

    "core_market_files": [

    "C:\\codes\\macsonucu.js",

    "C:\\codes\\ciftesans.js",

    "C:\\codes\\toplamgol.js",

    "C:\\codes\\handikap.js",

    "C:\\codes\\karsilikligol.js"

    ],

    "half_modules": [

    "C:\\codes\\birinciyariciftesans.js",

    "C:\\codes\\birinciyarigol.js",

    "C:\\codes\\birinciyarikorneraraligi.js",

    "C:\\codes\\ilkYari_Mac_Skoru.js",

    "C:\\codes\\ikinciyarisonucu.js"

    ],

    "home_away_modules": [

    "C:\\codes\\evsahibigol.js",

    "C:\\codes\\deplasmangol.js",

    "C:\\codes\\Ev_Sahibi_Korner_Alt_us.js",

    "C:\\codes\\Deplasman_Korner_Alt_us.js",

    "C:\\codes\\EvSahibiHerİkiYariyidaKazanir.js",

    "C:\\codes\\DeplasmanHerikiYariyidaKazanir.js"

    ],

    "special_experimental_modules": [

    "C:\\codes\\encokkorner.js",

    "C:\\codes\\encokgololacakyari.js",

    "C:\\codes\\hangiyariencokornerolacak.js",

    "C:\\codes\\joker.js",

    "C:\\codes\\Macingerikalaninikimkazanir.js",

    "C:\\codes\\ToplamKornerAraligi.js"

    ],

    "test_utility_files": [

    "C:\\codes\\regex_test.js",

    "C:\\codes\\sd.js",

    "C:\\codes\\test_full_pipeline.js",

    "C:\\codes\\test_implied_mu.js",

    "C:\\codes\\test_run.js",

    "C:\\codes\\normalizeMod.js",

    "C:\\codes\\parseMod.js",

    "C:\\codes\\modelMod.js"

    ]

  },

  "instructions": [

    {

    "id": "1",

    "title": "Dosya Tanımları ve Metadata Standardizasyonu",

    "description": "Her JS dosyası master task.json içinde`id`, `name`, `version`, `target_file`, `description` alanlarıyla tanımlanmalıdır. Böylece dosya hangi pazara ait olursa olsun açıklamasıyla beraber şeffaf bir şekilde sistemde görünecek, ileride izlenebilirlik sağlanacaktır. Her metadata alanı zorunlu olacak, eksik tanım tespit edilirse dosya çalıştırılmadan önce hata loguna yazılacaktır."

    },

    {

    "id": "2",

    "title": "State Parametrelerinin Zorunlu Eklenmesi",

    "description": "Tüm dosyalara aynı`state` şablonu uygulanmalıdır: dakika aralığı (0–120), skor bilgisi (home/away), kırmızı kart sayıları, uzatma dakikası beklentisi. Böylece hangi market çalıştırılırsa çalıştırılsın, kalan süre modellemeleri doğru yapılabilir. Eksik state parametresi olursa sistem varsayılan değer atar, ayrıca log’da “Eksik state parametresi düzeltildi” notu düşer."

    },

    {

    "id": "3",

    "title": "Inputs (Girdi) Yapısının Bütünleştirilmesi",

    "description": "Her dosya için`markets_required` ve `markets_optional` ayrı ayrı tanımlanmalıdır. Örneğin `macsonucu.js` için zorunlu market “MS” ve “FT_OU” olabilir, `birinciyarigol.js` için “1H_OU” zorunlu olur. Bu ayrım sayesinde her model sadece kendi çekirdeğini çalıştırırken yine de diğer pazarlardan sinyal toplayabilir. Eksik veya yanlış input verilirse sistem test datasından örnekle doldurur."

    },

    {

    "id": "4",

    "title": "DeVig Hesaplamasının Her Dosyada Zorunlu Olması",

    "description": "Tüm oranlar önce komisyon temizleme (deVig) işleminden geçirilmelidir. Bu işlem`p̂_i = (1/O_i)/Σ(1/O_j)` formülüyle yapılır. Eğer bir dosya bu hesaplamayı içermezse sonuçlar adil olmaz. Master task.json her modelde otomatik deVig fonksiyonunu çağırır. Böylece kullanıcı her zaman vig-free olasılıklarla başlar, yanılgıya düşmez."

    },

    {

    "id": "5",

    "title": "Poisson Çekirdeği ile Olasılıkların Hesaplanması",

    "description": "Gol, korner, kart gibi olay sayıları için tüm dosyalar Poisson dağılımı üzerinden modelleme yapmak zorundadır. Formül:`P(N≥K|λ) = 1 – e^–λ Σ λ^j/j!`. Her modelde önce λ tahmini yapılır, sonra tail olasılıkları çıkarılır. Böylece sadece basit oranlar değil, matematiksel tahmin gücü de devreye girer."

    },

    {

    "id": "6",

    "title": "Skellam Dağılımı ile Fark Olasılıklarının Hesaplanması",

    "description": "Ev–deplasman farkı ile çalışan tüm pazarlar için Skellam modeli uygulanmalıdır. Formül:`P(D=d)=e^(–(μ+ν))(μ/ν)^(d/2)I|d|(2√μν)`. Böylece örneğin “kim kazanır” pazarlarında kalan süre için doğru şekilde ev/deplasman/beraberlik olasılıkları çıkar. Bu adım tüm dosyalarda standart hale getirilmelidir."

    },

    {

    "id": "7",

    "title": "Tilt (Canlı Sinyal Entegrasyonu) Zorunluluğu",

    "description": "Her model skor, ilk gol, sıradaki gol, kırmızı kart, tempo, korner sayısı gibi canlı sinyallerden tilt düzeltmeleri almak zorunda olmalıdır. Bu düzeltmeler standartlaştırılmış z-score çevirisiyle hesaplanır. Böylece sadece statik olasılık değil, gerçek maç dinamikleri modele yansır. Tilt uygulanmazsa sistem çalıştırmayı reddeder."

    },

    {

    "id": "8",

    "title": "Kırmızı Kart ve Disiplin Çarpanları",

    "description": "Kırmızı kart gören takımın kalan sürede gol olasılığı 0.70 çarpanla azaltılmalı, rakibin gol olasılığı 1.20 çarpanla artırılmalıdır. Bu oranlar parametreler içinde ayarlanabilir olmalı. Ayrıca fazla sarı kart veya yoğun korner temposu küçük hızlandırma/ yavaşlatma etkisi yapmalıdır. Tüm bu disiplin faktörleri her dosyada zorunludur."

    },

    {

    "id": "9",

    "title": "Posterior Birleşim Karışımı",

    "description": "Her dosya çıktılarını`posterior = w_prior·prior + w_pois·core + w_calib·calib + w_tilt·tilt` karışımı ile oluşturmalıdır. Ağırlıklar parametrelerden alınmalı (`prior=0.25`, `pois=0.35`, `calib=0.20`, `tilt=0.20`). Böylece tüm dosyalar tek standarda bağlanır, farklı pazarlardan gelen veriler tutarlı birleşir."

    },

    {

    "id": "10",

    "title": "Kalibrasyon Aşaması ile Pazarlara Hizalama",

    "description": "Her model kendi pazarını, mevcut market verisiyle kalibre etmek zorundadır. Örneğin`birinciyarigol.js` çekirdek olasılıkları hesapladıktan sonra 1H_OU pazarıyla kalibre olur. Bu kalibrasyon `cross-entropy minimization` ile yapılır. Böylece model çıkışı piyasa beklentileriyle uyumlu, ama aynı zamanda daha bilimsel hale gelir."

    },

    {

    "id": "11",

    "title": "Edge ve Kelly Hesaplamaları",

    "description": "Her dosya posterior sonrası edge değerlerini (model – market farkı) hesaplamalıdır. Sonra`z-score` ile istatistiksel güven ölçülmeli, ardından Kelly kriteri ile bahis miktarı önerilmelidir. Kelly `f* = ((b·p – q)/b)` formülüyle hesaplanır. Bu üç katman olmadan dosya tamamlanmış sayılmaz."

    },

    {

    "id": "12",

    "title": "Safety Clamp ve Hata Önleme",

    "description": "Her modelde sapmalar sınırlanmalıdır. Örneğin tilt etkisi toplamda %20’den fazla kayma yapamaz (`max_tilt_shift=0.20`). λ sapmaları da en fazla %30 ile sınırlandırılır. Bu clamp değerleri sayesinde saçma olasılık çıkmaz, sistem güvenilir kalır. Safety clamp olmadan sistem log’a “Dangerous shift” uyarısı basar."

    },

    {

    "id": "13",

    "title": "Türkçe Loglama ve Adım Takibi",

    "description": "Her model tüm adımları Türkçe açıklamalarla log’a yazmalıdır. Örn: “Devig işlemi tamamlandı”, “Poisson λ bulundu=1.98”, “Tilt düzeltmesi eklendi (kart=+0.05)”. Böylece kullanıcı her adımda sistemin ne yaptığını anlayabilir. Bu loglar ayrıca UI’da gösterilebilir, debugging kolaylaşır."

    },

    {

    "id": "14",

    "title": "UI Entegrasyon Standardı",

    "description": "Tüm dosyalar için master task.json’da aynı UI entegrasyonu tanımlanmalıdır:`calculateX(inputs)` fonksiyonu ve `getXTable(result)` fonksiyonu. Böylece her pazarın UI’si aynı kontratla çalışır, HTML tarafında farklılık yaşanmaz. Butonlar `btn-primary` sınıfıyla standardize edilmelidir."

    },

    {

    "id": "15",

    "title": "Acceptance Criteria Zorunluluğu",

    "description": "Her model acceptance kriterleriyle test edilmelidir: posterior 0–1 arasında olmalı, toplamı 1 olmalı, fair odds =1/p_i doğru hesaplanmalı, tilt clamp sınırları aşılmamalı. Bu kurallar test edilmeden sonuç kullanıcıya gösterilmez. Böylece kalite güvence sağlanır."

    },

    {

    "id": "16",

    "title": "Formül Havuzu Ortaklaştırılması",

    "description": "Tüm Poisson, Skellam, devig, Kelly formülleri master task.json içinde “formulas” bölümünde tanımlanmalı. Tüm dosyalar buradan referans almalı. Böylece farklı dosyalarda aynı formülün farklı varyasyonları kullanılmaz, tutarlılık korunur."

    },

    {

    "id": "17",

    "title": "Normalize ve Regex Modüllerinin Zorunlu Kullanımı",

    "description": "Her dosya`normalizeMod.js` ve `parseMod.js` ile çalışmalı. Normalize inputları temizler, parseMod marketleri regex ile çıkarır. Hiçbir dosya kendi başına regex yazmamalı, tek merkezden yönetilmelidir. Böylece parsing hataları azalır, yeni market eklemek kolaylaşır."

    },

    {

    "id": "18",

    "title": "Pipeline Test Runner",

    "description": "`test_full_pipeline.js` dosyası master pipeline olarak tüm JS dosyalarını sırayla çalıştırmalı. Her dosya test datası (sd.js) ile denetlenir, sonuçlar tabloda kıyaslanır. Hatalı çıkan dosya otomatik işaretlenir. Böylece toplu doğrulama yapılır, manuel kontrol azalır."

    },

    {

    "id": "19",

    "title": "UI Test Runner",

    "description": "Her HTML dosyası (örn.`birinciyarigol.html`, `macsonucu.html`) master pipeline’dan geçmeli. Buton tıklanınca sonuç gerçekten tabloya geliyor mu, acceptance kriterlerini sağlıyor mu test edilir. Bu otomatik test olmazsa kullanıcı hatalı UI görebilir."

    },

    {

    "id": "20",

    "title": "EWMA Canlı Güncelleme",

    "description": "Her model yeni canlı oran geldiğinde λ değerlerini EWMA (Exponential Weighted Moving Average) ile güncellemelidir. Rho parametresi (`ρ=0.82`) master config’te tanımlanır. Böylece anlık sıçramalar yumuşatılır, model stabil kalır."

    },

    {

    "id": "21",

    "title": "Hatalı Veri Senaryolarına Karşı Önlem",

    "description": "Eğer inputlarda boş oran, 0 değeri veya saçma değer gelirse model asla çökmez. Master pipeline`isEmptyOdds` kontrolü yapar, eksik veriyi default parametreyle doldurur ve log’a “Eksik veri dolduruldu” yazar. Bu koruma olmadan sistem kırılgan olurdu."

    },

    {

    "id": "22",

    "title": "Marketler Arası Uyumluluk Haritası",

    "description": "Her dosya için`markets_required` ve `markets_optional` listeleri master pipeline’da tutulur. Böylece `birinciyariciftesans.js` yanlışlıkla “Toplam Korner” pazarı çağırmaz. Bu uyumluluk haritası sayesinde hangi dosya hangi pazara bağlıdır net şekilde kontrol edilir."

    },

    {

    "id": "23",

    "title": "Çıktı Formatının Tek Tip Olması",

    "description": "Her model çıktısı aynı formatta olmalı:`{posterior, fair, edge, kelly, lambdas, diag, logs}`. Böylece UI tarafında veya API tarafında farklılık yaşanmaz. Eğer dosya farklı format döndürürse master pipeline otomatik düzeltir."

    },

    {

    "id": "24",

    "title": "Uyarı ve Diagnostic Mekanizması",

    "description": "Her model çalıştıktan sonra “Diagnostics” çıktısı üretmelidir. Monotonluk hataları, saçma olasılıklar, pazar çelişkileri burada listelenir. Örneğin “Dakika 85 ama λ_total_rem=2.5 çıktı” gibi uyarılar kullanıcıya gösterilir. Böylece güvenilirlik artar."

    },

    {

    "id": "25",

    "title": "Sürüm Takibi ve Versiyonlama",

    "description": "Her JS dosyası master pipeline içinde versiyon numarası ile takip edilmelidir. Yeni parametreler eklenirse`version` alanı güncellenir. Bu sayede hangi dosya hangi şablonla çalışıyor takip edilebilir. Ayrıca loglarda “Versiyon farkı tespit edildi” uyarısı çıkar, kullanıcıya eski versiyonla çalıştığı hatırlatılır."

    }

  ],

  "summary": "İşte bu 25 talimat → Master task.json tüm JS dosyalarını **tek şablona**, **bilimsel doğrulukla** çeker. Böylece **80/100 → 100/100** garanti olur."



1. UI = Render(Container)
2. Input = Bind(TextArea, id="input")
3. Button = Bind(Button, id="run")
4. Button = Bind(Button, id="sampleBtn")
5. Output = Bind(Div, id="output")
6. Style = Link(ui.css)
7. Logo = Display(LogoImage)
8. Title = Set("Regex ve Fırsat Analiz")
9. Label = Set(Input, "Veri Girişi")
10. Placeholder = Set(Input, "Örnek veri girin")
11. ButtonLabel = Set(run, "Analiz Et")
12. ButtonLabel = Set(sampleBtn, "Örnek Veriyi Yükle")
13. ResultLabel = Set("Sonuç")
14. Responsive = Enable(MediaQuery)
15. Encoding = Set("UTF-8")
16. Theme = Set("Dark")
17. Accessibility = Add(AriaLabels)
18. Event = OnClick(run, RunPipeline)
19. Event = OnClick(sampleBtn, LoadSampleData)
20. DataLoad = AutoFill(Input, SampleData)
21. Pipeline = Parse(Input) → Normalize → Model
22. Result = Display(Output, PipelineResult)
23. ErrorHandling = Show(Error, Output)
24. OutputClear = OnInputChange(ClearOutput)
25. ButtonState = Enable(run, InputNotEmpty)
26. Import = JSModules(modelMod, normalizeMod, parseMod, sd)
27. Layout = Flex(Column)
28. Minify = RemoveUnusedTags
29. Version = Track("v1.0")
30. Finalize = Save("ui.html")





_efutbol_script_tmp.js

1. TempScript = Geçici futbol scripti.
2. Test = Kod denemeleri için kullanılır.
3. Parse = Veri işleme denemeleri.
4. Debug = Hata ayıklama amaçlı.
5. Cleanup = Sonradan silinir veya birleştirilir.

birinciyariciftesans.js

1. FirstHalfDC = 1. yarı çifte şans hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Olasılık modelini uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

birinciyarigol.js

1. FirstHalfGoal = 1. yarı gol olasılığı hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Gol olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

birinciyarikorneraraligi.js

1. FirstHalfCornerRange = 1. yarı korner aralığı hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Korner aralığı modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

birinciyarikorneraraliği.js

1. FirstHalfCornerRange = Alternatif korner aralığı scripti.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Farklı korner aralığı modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

ciftesans.js

1. DoubleChance = Maç çifte şans hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Çifte şans olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

Deplasman_Korner_Alt_us.js

1. AwayCornerUO = Deplasman korner alt/üst hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Alt/üst olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

deplasmangol.js

1. AwayGoal = Deplasman gol olasılığı hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Gol olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

DeplasmanHerikiYariyidaKazanir.js

1. AwayWinBothHalves = Deplasman her iki yarıyı kazanır hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

eFootball.browser.js

1. BrowserScript = Tarayıcıya özel futbol scripti.
2. UI = Arayüz fonksiyonları içerir.
3. Event = Tarayıcı eventlerini işler.
4. Parse = Veri işleme fonksiyonları.
5. API = Diğer modüllerle veri paylaşır.

eFootball.js

1. MainScript = Ana futbol scripti.
2. Model = Tüm futbol modellerini içerir.
3. Parse = Veri işleme fonksiyonları.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

encokgololacakyari.js

1. MostGoalsHalf = En çok gol olacak yarı hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

encokkorner.js

1. MostCorners = En çok korner olacak yarı hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

Ev_Sahibi_Korner_Alt_us.js

1. HomeCornerUO = Ev sahibi korner alt/üst hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Alt/üst olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

evsahibigol.js

1. HomeGoal = Ev sahibi gol olasılığı hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Gol olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

EvSahibiHerİkiYariyidaKazanir.js

1. HomeWinBothHalves = Ev sahibi her iki yarıyı kazanır hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

handikap.js

1. Handicap = Handikap hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Handikap olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

hangiyariencokornerolacak.js

1. MostCornersHalf = Hangi yarı en çok korner olacak hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

ikinciyarisonucu.js

1. SecondHalfResult = İkinci yarı sonucu hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

ilkYari_Mac_Skoru .js

1. FirstHalfScore = 1. yarı maç skoru hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Skor olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

ilkYari_Mac_Skoru.js

1. FirstHalfScore = 1. yarı maç skoru hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Skor olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

joker.js

1. Joker = Özel/deneysel bahis scripti.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Deneysel olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

karsilikligol.js

1. BothTeamsScore = Karşılıklı gol olasılığı hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

Macingerikalaninikimkazanir.js

1. WhoWinsRest = Maçın geri kalanını kim kazanır hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

macsonucu.js

1. MatchResult = Maç sonucu hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Sonuç olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

regex_test.js

1. RegexTest = Regex fonksiyonlarını test eder.
2. Input = Test verisi ile çalışır.
3. Output = Sonuçları gösterir.
4. Debug = Hata ayıklama amaçlı.
5. Validate = Regex doğrulama sağlar.

sd.js

1. SampleData = Örnek veri seti içerir.
2. Input = Test ve demo için veri sağlar.
3. Import = Diğer modüller tarafından kullanılır.
4. Format = Veri formatını belirler.
5. Validate = Veri doğrulama sağlar.

test_full_pipeline.js

1. PipelineTest = Tüm işleme zincirini test eder.
2. Input = Test verisi ile çalışır.
3. Output = Sonuçları gösterir.
4. Debug = Hata ayıklama amaçlı.
5. Validate = Pipeline doğrulama sağlar.

test_implied_mu.js

1. ImpliedMuTest = Implied mean/utility test scripti.
2. Input = Test verisi ile çalışır.
3. Output = Sonuçları gösterir.
4. Debug = Hata ayıklama amaçlı.
5. Validate = Implied mu doğrulama sağlar.

test_run.js

1. RunTest = Genel test scripti.
2. Input = Test verisi ile çalışır.
3. Output = Sonuçları gösterir.
4. Debug = Hata ayıklama amaçlı.
5. Validate = Genel doğrulama sağlar.

toplamgol.js

1. TotalGoals = Toplam gol olasılığı hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Gol olasılık modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.

ToplamKornerAraligi.js

1. TotalCornerRange = Toplam korner aralığı hesaplama.
2. OddsParse = Oranları regex ile ayrıştırır.
3. Model = Korner aralığı modeli uygular.
4. Output = Sonuçları tabloya yazar.
5. API = Diğer modüllerle veri paylaşır.



birinciyariciftesans.html

1. UI = 1. yarı çifte şans arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

birinciyarigol.html

1. UI = 1. yarı gol olasılığı arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

birinciyarikorneraraligi.html

1. UI = 1. yarı korner aralığı arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

ciftesans.html

1. UI = Çifte şans arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

Deplasman_Korner_Alt_us.html

1. UI = Deplasman korner alt/üst arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

deplasmangol.html

1. UI = Deplasman gol olasılığı arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

encokgololacakyari.html

1. UI = En çok gol olacak yarı arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

encokkorner.html

1. UI = En çok korner olacak yarı arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

Ev_Sahibi_Korner_Alt_us.html

1. UI = Ev sahibi korner alt/üst arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

evsahibigol.html

1. UI = Ev sahibi gol olasılığı arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

handikap.html

1. UI = Handikap hesaplama arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

ikinciyarisonucu.html

1. UI = İkinci yarı sonucu arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

joker.html

1. UI = Joker/deneysel bahis arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

Macingerikalaninikimkazanir.html

1. UI = Maçın geri kalanını kim kazanır arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

macsonucu.html

1. UI = Maç sonucu arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

test_full_pipeline.html

1. UI = Tüm işleme zinciri test arayüzü.
2. Input = Test verisi girişi sağlar.
3. Button = Test başlatma işlemi.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Test modülü için özel görsel sunar.

toplamgol.html

1. UI = Toplam gol olasılığı arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül için özel görsel sunar.

ToplamKornerAraligi.html

1. UI = Toplam korner aralığı arayüzü.
2. Input = Kullanıcıdan oran verisi alır.
3. Button = Hesaplama işlemini başlatır.
4. Output = Sonuçları tablo olarak gösterir.
5. Style = Modül



modelMod.js

1. Model = Futbol olasılık modelini tanımlar.
2. Poisson = Skor dağılımı için Poisson fonksiyonları içerir.
3. getModelProbs = Market verisinden olasılık hesaplar.
4. fitModel = Parametreleri optimize eder.
5. buildModel = Veriyle model kurar ve sonuç döndürür.

normalizeMod.js

1. Normalize = Metin ve oranları standartlaştırır.
2. fold = Türkçe karakter ve sembol düzeltmesi yapar.
3. splitCols = Satırları kolonlara böler.
4. isEmptyOdds = Geçersiz oranları tespit eder.
5. normalizeMarket = Market objesini normalize eder.

parseMod.js

1. Parse = Bahis metninden market ve oranları ayrıştırır.
2. defs = Tüm market tiplerini ve regexlerini tanımlar.
3. extractMarket = Belirli marketten veri çıkarır.
4. analyze = Ham veriyi normalize edip analiz eder.
5. parseInput = Kullanıcı girdisini analiz eder.

regex_test.js

1. Test = Regex fonksiyonlarını test eder.
2. SampleData = Test verisiyle çalışır.
3. parseAllMarkets = Tüm marketleri ayrıştırır.
4. Output = Sonuçları konsola yazdırır.
5. Debug = Hata ayıklama için kullanılır.

test_full_pipeline.js

1. PipelineTest = Tüm işleme zincirini test eder.
2. parseAllMarkets = Market verisini ayrıştırır.
3. Implied = Olasılık ve vig hesapları yapar.
4. Model = Skor ve olasılık modelini test eder.
5. Output = Sonuçları ve
