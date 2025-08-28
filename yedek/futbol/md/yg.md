<!--
Telif Hakkı © 2025 Salih Çelebi
Ticari kullanım yasaktır.
Dosya: yg.md
Konum: C:\codes\bahis\yedek\futbol\md\yg.md
-->
# Proje Bağlamı ve Dosya Açıklamaları

Bu projede her görevden önce **kt.md** dosyası okunmalıdır. kt.md, protokol, algoritma ve iş akışının temelini, REVX/OKK/DELİLX/JOKER.JS/ACEMİYİM gibi tüm kuralları ve test adımlarını içerir. Her yeni görevde, ilgili protokol ve algoritma adımlarının güncel olup olmadığı bu dosyadan kontrol edilmelidir.

**task.json** dosyası, projede yapılacak tüm görevleri ve alt adımları tanımlar. Her görev, adım adım test edilerek ilerler ve REVX protokolüne uygun şekilde uygulanır. Her görevden önce task.json okunmalı, hangi adımda olunduğu ve gereksinimler netleştirilmelidir.

## Dosya Açıklamaları

- **_efutbol_script_tmp.js**: Geçici/deneme amaçlı script, final yayında kullanılmaz.
- **bahis.ps1**: PowerShell ile otomasyon ve test scriptleri.
- **birinciyarigol.js**: 1. yarı gol modelini, Poisson ve takım ayrıştırma algoritmalarını uygular.
- **eFootball.browser.js**: Tarayıcıya özel, UI ve event mantığı içeren JS modülü.
- **eFootball.js**: Tüm regex, olasılık, model ve UI log fonksiyonlarını içerir. Hesaplama ve analiz mantığı HTML'den ayrılmıştır.
- **efutbol.html**: Ana arayüz, sadece UI öğeleri ve JS importları içerir. Inline script yoktur.
- **joker.js**: Otomatik test ve protokol adımlarının doğrulama scripti.
- **joker.ps1**: Test ve otomasyon için PowerShell scripti.
- **joker.txt**: Test çıktıları veya loglar için boş/ara dosya.
- **kt.md**: Protokol, algoritma, test ve iş akışı kurallarının merkezi dokümantasyonu. Her görevden önce okunmalı.
- **macsonucu.js**: Maç sonucu olasılıklarını, DeVig ve posterior hesaplamalarını uygular.
- **rapor.txt**: Test ve analiz raporlarının tutulduğu dosya.
- **regex_test.js**: Regex fonksiyonlarının test ve doğrulama scripti.
- **sampleData.js**: UI ve testler için örnek veri seti.
- **test_full_pipeline.js**: Tüm akışın uçtan uca test edilmesini sağlar.
- **test_implied_mu.js**: Implied probability ve μ hesaplarının test scripti.
- **test_run.js**: Fonksiyonların sıralı test çağrısı için script.

## Protokol

- Her görevden önce **kt.md** ve **task.json** dosyaları okunmalı, gereksinimler ve algoritma adımları kontrol edilmelidir.
- Her dosya, yukarıda açıklanan işleviyle projede belirli bir amaca hizmet eder.
- REVX protokolü ve test adımları, şeffaf ve doğrulanabilir bir geliştirme süreci sağlar.


## YAPILAN İŞLEMLERİ BURAYA YAZ


## YAPILAN İŞLEMLERİ BURAYA YAZ

* [X] Proje dosya yapısı incelendi ve gereksiz dosyalar belirlendi
* [X] Arayüz modernleştirildi, sade ve kullanıcı dostu hale getirildi
* [X] Tüm CSS kodları ayrı bir ui.css dosyasına taşındı ve HTML'den ayrıştırıldı
* [X] Otomatik örnek veri yükleme fonksiyonu eklendi, input alanına SampleData otomatik aktarıldı
* [X] Karakter bozulmaları ve encoding sorunları (UTF-8, meta charset) düzeltildi
* [X] Buton ve input fazlalıkları kaldırıldı, responsive ve grid/flex tabanlı tasarım uygulandı
* [X] Modüler yapıya geçiş için htmls klasörü oluşturuldu ve her js dosyasına karşılık html dosyaları üretildi
* [X] [ui.html](vscode-file://vscode-app/c:/Users/salih/AppData/Local/Programs/Microsoft%20VS%20Code/resources/app/out/vs/code/electron-browser/workbench/workbench.html) dosyasının yedeği (ui.html.bak) alındı
* [X] [ui.html](vscode-file://vscode-app/c:/Users/salih/AppData/Local/Programs/Microsoft%20VS%20Code/resources/app/out/vs/code/electron-browser/workbench/workbench.html) dosyası sadeleştirildi, inline scriptler ve market fonksiyonları kaldırıldı
* [X] Yapılan tüm işlemler[yg.md](vscode-file://vscode-app/c:/Users/salih/AppData/Local/Programs/Microsoft%20VS%20Code/resources/app/out/vs/code/electron-browser/workbench/workbench.html) dosyasına eklendi ve takip altına alındı
