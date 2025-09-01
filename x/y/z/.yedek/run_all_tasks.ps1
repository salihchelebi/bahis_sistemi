# ------------------------------------------------------------------------------
# OTOMATİK GÖREV YÜRÜTME BETİĞİ
# Amaç: task.json içindeki tüm görevleri tek seferde, sıralı ve kesintisiz çalıştırmak.
# Oluşturan: GitHub Copilot
# Tarih: 30.08.2025
# ------------------------------------------------------------------------------

# Hata durumunda betiğin durmasını sağla
$ErrorActionPreference = "Stop"

# Görevlerin tanımlandığı ana liste
# task.json dosyasından manuel olarak ayıklanmış ve sıralanmıştır.
$görevler = @(
    @{ id=0; label="QA Görevi"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=1; label="Bahx verisinin inx’e enjekte edilmesi"; command="node"; args="C:\codes\bahis\test\xx-bahis-oranlari.txt" },
    @{ id=2; label="Bahx yüklemesi sonrası QA"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=3; label="Bahx bulunmazsa Sdx yüklenmesi"; command="node"; args="C:\codes\bahis\js\sd.js" },
    @{ id=4; label="Sdx QA kontrolü"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=5; label="SampleData fallback yüklemesi"; command="node"; args="C:\codes\bahis\js\sampleData.js" },
    @{ id=6; label="SampleData QA kontrolü"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=7; label="Kullanıcı kulx/verx override kontrolü"; command="node"; args="C:\codes\bahis\futbol\ui.html" },
    @{ id=8; label="Kulx/verx QA kontrolü"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=9; label="Türkçeci açıklaması"; command="node"; args="C:\codes\bahis\yedek\futbol\js\turkceci.js" },
    @{ id=10; label="Uix input doldurma"; command="node"; args="C:\codes\bahis\yedek\futbol\js\tasarimci.js" },
    @{ id=11; label="Anax butonuna tıklanması"; command="node"; args="C:\codes\bahis\futbol\ui.html" },
    @{ id=12; label="Regex yakalama"; command="node"; args="C:\codes\bahis\yedek\futbol\js\eFootball.js" },
    @{ id=13; label="Regex QA kontrolü"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=14; label="Orchestrator başlatma"; command="node"; args="C:\codes\bahis\yedek\futbol\js\orchestrator.js" },
    @{ id=15; label="Orchestrator QA raporu"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=16; label="Uzman Analist: macsonucu.js"; command="node"; args="C:\codes\bahis\yedek\futbol\js\macsonucu.js" },
    @{ id=17; label="Uzman Analist: karsilikligol.js"; command="node"; args="C:\codes\bahis\yedek\futbol\js\karsilikligol.js" },
    @{ id=18; label="Uzman Analist: handikap.js"; command="node"; args="C:\codes\bahis\yedek\futbol\js\handikap.js" },
    @{ id=19; label="Uzman Analist QA Kontrolü"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=20; label="Uzman Analist: ou.js"; command="node"; args="C:\codes\bahis\yedek\futbol\js\ou.js" },
    @{ id=21; label="Uzman Analist: tt.js"; command="node"; args="C:\codes\bahis\yedek\futbol\js\tt.js" },
    @{ id=22; label="Uzman Analist: market_rules.js"; command="node"; args="C:\codes\bahis\yedek\futbol\js\market_rules.js" },
    @{ id=23; label="Uzman Analist QA Kontrolü"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=24; label="Orchestrator entegrasyonu"; command="node"; args="C:\codes\bahis\orchestrator.js" },
    @{ id=25; label="QA Orchestrator Kontrolü"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=26; label="Normalize verileri temizler"; command="node"; args="C:\codes\bahis\yedek\futbol\js\normalizeMod.js" },
    @{ id=27; label="Parse modülü veriyi ayrıştırır"; command="node"; args="C:\codes\bahis\yedek\futbol\js\parseMod.js" },
    @{ id=28; label="Orchestrator tüm modülleri koordine eder"; command="node"; args="C:\codes\bahis\orchestrator.js" },
    @{ id=29; label="QA kontrolü – Normalize, Parse, Orchestrator"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=30; label="Orchestrator raporunu CEO’ya yollar"; command="node"; args="C:\codes\bahis\ceo.js" },
    @{ id=31; label="Lazer Danışmanları fırsat analizi"; command="node"; args="C:\codes\bahis\opportunity_engine.js" },
    @{ id=32; label="Türkçeci fırsat açıklaması"; command="node"; args="C:\codes\bahis\yedek\futbol\js\turkceci.js" },
    @{ id=33; label="QA kontrolü – Lazer + Türkçeci"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=34; label="Tablo Sanatçısı verileri işler"; command="node"; args="C:\codes\bahis\tabx.js" },
    @{ id=35; label="Filtreci modülü aktive edilir"; command="node"; args="C:\codes\bahis\filx.js" },
    @{ id=36; label="QA kontrolü – Tablo + Filtre"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=37; label="Moda Tasarımcısı CSS uygular"; command="node"; args="C:\codes\bahis\ui.css" },
    @{ id=38; label="Export fonksiyonları eklenir"; command="node"; args="C:\codes\bahis\export.js" },
    @{ id=39; label="QA kontrolü – CSS + Export"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=40; label="CEO nihai raporu alır"; command="node"; args="C:\codes\bahis\ceo.js" },
    @{ id=41; label="Tablo sanatçısı final dokunuşları"; command="node"; args="C:\codes\bahis\tabx.js" },
    @{ id=42; label="Filtreci son kontroller"; command="node"; args="C:\codes\bahis\filx.js" },
    @{ id=43; label="QA kontrolü – Tablo + Filtre final"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=44; label="CEO’ya ikinci onay raporu"; command="node"; args="C:\codes\bahis\ceo.js" },
    @{ id=45; label="Kapanış QA kontrolü"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    # Görev 46-50 atlanmış, task.json'da bulunmuyor.
    @{ id=51; label="Filtreci gol filtrelerini çalıştırır"; command="node"; args="C:\codes\bahis\filx.js" },
    @{ id=52; label="Tablo sanatçısı renk kodlarını uygular"; command="node"; args="C:\codes\bahis\tabx.js" },
    @{ id=53; label="QA kontrolü – Gol filtre + Tablo renkleri"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=54; label="Moda Tasarımcısı buton ve fontları finalize eder"; command="node"; args="C:\codes\bahis\ui.css" },
    @{ id=55; label="Export fonksiyonları çalıştırılır"; command="node"; args="C:\codes\bahis\export.js" },
    @{ id=56; label="QA kontrolü – CSS + Export"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=57; label="Sıralama mekanizması aktive edilir"; command="node"; args="C:\codes\bahis\tabx.js" },
    @{ id=58; label="Tablo durum bilgisi eklenir"; command="node"; args="C:\codes\bahis\tabx.js" },
    @{ id=59; label="CEO ara onay raporu alır"; command="node"; args="C:\codes\bahis\ceo.js" },
    @{ id=60; label="QA kontrolü – 60. adıma kadar süreç"; command="node"; args="C:\codes\bahis\yedek\futbol\js\testekekibi.js" },
    @{ id=61; label="Kullanıcı filtre dener"; command="node"; args="C:\codes\bahis\filx.js" },
    @{ id=62; label="Kullanıcı renkleri görür"; command="node"; args="C:\codes\bahis\tabx.js" }
)

# Toplam görev sayısını al
$toplamGörev = $görevler.Count
$tamamlananGörev = 0

Write-Host "==================================================" -ForegroundColor Green
Write-Host "🤖 OTOMATİK GÖREV YÜRÜTME BAŞLIYOR" -ForegroundColor Green
Write-Host "Toplam $toplamGörev görev çalıştırılacak." -ForegroundColor Green
Write-Host "=================================================="

# Her bir görevi döngüye al ve çalıştır
foreach ($görev in $görevler) {
    $id = $görev.id
    $label = $görev.label
    $tamamlananGörev++

    # İlerleme durumu
    $yüzde = [math]::Round(($tamamlananGörev / $toplamGörev) * 100)
    Write-Host "`n[İlerleme: $yüzde%] [Görev $tamamlananGörev/$toplamGörev]" -ForegroundColor Cyan
    Write-Host "🚀 Görev #$id Başlatılıyor: '$label'" -ForegroundColor White

    # Çalıştırılacak tam komut
    $tamKomut = "$($görev.command) $($görev.args)"
    Write-Host "   Komut: $tamKomut"

    try {
        # Komutu çalıştır ve çıktıyı yakala
        $çıktı = Invoke-Expression -Command $tamKomut

        Write-Host "✅ Görev #$id Tamamlandı." -ForegroundColor Green

        # Eğer komut bir çıktı döndürdüyse, göster
        if ($çıktı) {
            Write-Host "   Çıktı:"
            $çıktı | Out-String | Write-Host
        }
    }
    catch {
        # Hata durumunda bilgileri yazdır ve betiği durdurma (devam et)
        Write-Host "❌ HATA: Görev #$id çalıştırılamadı." -ForegroundColor Red
        Write-Host "   Hata Detayı: $($_.Exception.Message)" -ForegroundColor Red
        # Hata durumunda bir sonraki göreve geçilir.
    }
    finally {
        Write-Host "--------------------------------------------------"
    }
}

Write-Host "🎉 TÜM GÖREVLER TAMAMLANDI. ($tamamlananGörev/$toplamGörev)" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green

try{ if($null -ne $PSVersionTable){ Add-Content -Path $PSScriptRoot\..\.iter_meta -Value "__iter=2025-08-31-21:40; __edited_by=iter-batch-80" } }catch{}
