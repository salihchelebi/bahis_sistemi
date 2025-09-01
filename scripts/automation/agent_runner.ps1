# ------------------------------------------------------------------------------
# AKILLI GÖZETMEN BETİĞİ (AGENT_RUNNER.PS1)
# Amaç: task.json içindeki tüm görevleri tek seferde, sıralı, kesintisiz ve
#       hatalara karşı dayanıklı bir şekilde çalıştırmak.
# Oluşturan: GitHub Copilot
# Tarih: 30.08.2025
# __iter: 2025-08-31-06:05
# __edited_by: iter-batch-35
# ------------------------------------------------------------------------------

# Betiğin çalıştığı dizini al ve log dosyasını oluştur
$scriptDir = "C:\codes\bahis\automation"
if (-not (Test-Path -Path $scriptDir)) {
    New-Item -ItemType Directory -Path $scriptDir | Out-Null
}
$logFile = Join-Path -Path $scriptDir -ChildPath "agent_run_log_$(Get-Date -Format 'yyyyMMdd-HHmmss').txt"

# Log fonksiyonu
function Write-Log {
    param (
        [string]$Message,
        [string]$Level = "INFO"
    )
    $logEntry = "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] [$Level] - $Message"
    $logEntry | Out-File -FilePath $logFile -Append
    Write-Host $logEntry
}

# --- Görev Tanımları ---
# task.json'daki bozuk yapı ve yanlış yollar nedeniyle görevler manuel olarak düzeltilerek listelenmiştir.
$görevler = @(
    @{ id=0; label="QA Görevi"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=1; label="Bahx verisinin inx’e enjekte edilmesi"; command="node"; args="C:\codes\bahis\test\xx-bahis-oranlari.txt" },
    @{ id=2; label="Bahx yüklemesi sonrası QA"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=3; label="Bahx bulunmazsa Sdx yüklenmesi"; command="node"; args="C:\codes\bahis\js\sd.js" },
    @{ id=4; label="Sdx QA kontrolü"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=5; label="SampleData fallback yüklemesi"; command="node"; args="C:\codes\bahis\js\sampleData.js" },
    @{ id=6; label="SampleData QA kontrolü"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=7; label="Kullanıcı kulx/verx override kontrolü"; command="node"; args="C:\codes\bahis\futbol\ui.html" },
    @{ id=8; label="Kulx/verx QA kontrolü"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=9; label="Türkçeci açıklaması"; command="node"; args="C:\codes\bahis\futbol\js\turkceci.js" },
    @{ id=10; label="Uix input doldurma"; command="node"; args="C:\codes\bahis\futbol\js\tasarimci.js" },
    @{ id=11; label="Anax butonuna tıklanması"; command="node"; args="C:\codes\bahis\futbol\ui.html" },
    @{ id=12; label="Regex yakalama"; command="node"; args="C:\codes\bahis\futbol\js\eFootball.js" },
    @{ id=13; label="Regex QA kontrolü"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=14; label="Orchestrator başlatma"; command="node"; args="C:\codes\bahis\futbol\js\orchestrator.js" },
    @{ id=15; label="Orchestrator QA raporu"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=16; label="Uzman Analist: macsonucu.js"; command="node"; args="C:\codes\bahis\futbol\js\macsonucu.js" },
    @{ id=17; label="Uzman Analist: karsilikligol.js"; command="node"; args="C:\codes\bahis\futbol\js\karsilikligol.js" },
    @{ id=18; label="Uzman Analist: handikap.js"; command="node"; args="C:\codes\bahis\futbol\js\handikap.js" },
    @{ id=19; label="Uzman Analist QA Kontrolü"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=20; label="Uzman Analist: ou.js"; command="node"; args="C:\codes\bahis\futbol\js\ou.js" },
    @{ id=21; label="Uzman Analist: tt.js"; command="node"; args="C:\codes\bahis\futbol\js\tt.js" },
    @{ id=22; label="Uzman Analist: market_rules.js"; command="node"; args="C:\codes\bahis\futbol\js\market_rules.js" },
    @{ id=23; label="Uzman Analist QA Kontrolü"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=24; label="Orchestrator entegrasyonu"; command="node"; args="C:\codes\bahis\futbol\js\orchestrator.js" },
    @{ id=25; label="QA Orchestrator Kontrolü"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=26; label="Normalize verileri temizler"; command="node"; args="C:\codes\bahis\futbol\js\normalizeMod.js" },
    @{ id=27; label="Parse modülü veriyi ayrıştırır"; command="node"; args="C:\codes\bahis\futbol\js\parseMod.js" },
    @{ id=28; label="Orchestrator tüm modülleri koordine eder"; command="node"; args="C:\codes\bahis\futbol\js\orchestrator.js" },
    @{ id=29; label="QA kontrolü – Normalize, Parse, Orchestrator"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=30; label="Orchestrator raporunu CEO’ya yollar"; command="node"; args="C:\codes\bahis\ceo.js" },
    @{ id=31; label="Lazer Danışmanları fırsat analizi"; command="node"; args="C:\codes\bahis\opportunity_engine.js" },
    @{ id=32; label="Türkçeci fırsat açıklaması"; command="node"; args="C:\codes\bahis\futbol\js\turkceci.js" },
    @{ id=33; label="QA kontrolü – Lazer + Türkçeci"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=34; label="Tablo Sanatçısı verileri işler"; command="node"; args="C:\codes\bahis\js\render.js" },
    @{ id=35; label="Filtreci modülü aktive edilir"; command="node"; args="C:\codes\bahis\js\ui.js" },
    @{ id=36; label="QA kontrolü – Tablo + Filtre"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=37; label="Moda Tasarımcısı CSS uygular"; command="node"; args="C:\codes\bahis\ui.css" },
    @{ id=38; label="Export fonksiyonları eklenir"; command="node"; args="C:\codes\bahis\js\export.js" },
    @{ id=39; label="QA kontrolü – CSS + Export"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=40; label="CEO nihai raporu alır"; command="node"; args="C:\codes\bahis\ceo.js" },
    @{ id=41; label="Tablo sanatçısı final dokunuşları"; command="node"; args="C:\codes\bahis\js\render.js" },
    @{ id=42; label="Filtreci son kontroller"; command="node"; args="C:\codes\bahis\js\ui.js" },
    @{ id=43; label="QA kontrolü – Tablo + Filtre final"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=44; label="CEO’ya ikinci onay raporu"; command="node"; args="C:\codes\bahis\ceo.js" },
    @{ id=45; label="Kapanış QA kontrolü"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=51; label="Filtreci gol filtrelerini çalıştırır"; command="node"; args="C:\codes\bahis\js\ui.js" },
    @{ id=52; label="Tablo sanatçısı renk kodlarını uygular"; command="node"; args="C:\codes\bahis\js\render.js" },
    @{ id=53; label="QA kontrolü – Gol filtre + Tablo renkleri"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=54; label="Moda Tasarımcısı buton ve fontları finalize eder"; command="node"; args="C:\codes\bahis\ui.css" },
    @{ id=55; label="Export fonksiyonları çalıştırılır"; command="node"; args="C:\codes\bahis\js\export.js" },
    @{ id=56; label="QA kontrolü – CSS + Export"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=57; label="Sıralama mekanizması aktive edilir"; command="node"; args="C:\codes\bahis\js\render.js" },
    @{ id=58; label="Tablo durum bilgisi eklenir"; command="node"; args="C:\codes\bahis\js\render.js" },
    @{ id=59; label="CEO ara onay raporu alır"; command="node"; args="C:\codes\bahis\ceo.js" },
    @{ id=60; label="QA kontrolü – 60. adıma kadar süreç"; command="node"; args="C:\codes\bahis\futbol\js\testekekibi.js" },
    @{ id=61; label="Kullanıcı filtre dener"; command="node"; args="C:\codes\bahis\js\ui.js" },
    @{ id=62; label="Kullanıcı renkleri görür"; command="node"; args="C:\codes\bahis\js\render.js" }
)

# Toplam görev sayısını al
$toplamGörev = $görevler.Count
$tamamlananGörev = 0

Write-Log "==================================================" "START"
Write-Log "🤖 AKILLI GÖZETMEN BETİĞİ BAŞLATILDI" "START"
Write-Log "Toplam $toplamGörev görev çalıştırılacak." "INFO"
Write-Log "Log dosyası: $logFile" "INFO"
Write-Log "==================================================" "START"

# Her bir görevi döngüye al ve çalıştır
foreach ($görev in $görevler) {
    $id = $görev.id
    $label = $görev.label
    $tamamlananGörev++

    # İlerleme durumu
    $yüzde = [math]::Round(($tamamlananGörev / $toplamGörev) * 100)
    $progressMessage = "[İlerleme: $yüzde%] [Görev $tamamlananGörev/$toplamGörev] - Görev #$id Başlatılıyor: '$label'"
    Write-Log $progressMessage "PROGRESS"

    # Çalıştırılacak tam komut
    $tamKomut = "$($görev.command) $($görev.args)"
    Write-Log "   Komut: $tamKomut" "CMD"

    try {
        # Komutu çalıştır ve çıktıyı/hatayı yakala
        $çıktı = & $görev.command $görev.args 2>&1

        if ($LASTEXITCODE -ne 0 -or $?) {
             # Komutun kendisi bir hata fırlatırsa (örn: dosya bulunamadı)
             if($LASTEXITCODE -ne 0){
                throw "Komut, çıkış kodu $LASTEXITCODE ile başarısız oldu."
             }
             # Betik içindeki bir hata (örn: node.js içindeki bir hata)
             if($çıktı -match "Error"){
                throw $çıktı
             }
        }

        Write-Log "✅ Görev #$id Tamamlandı." "SUCCESS"
        if ($çıktı) {
            Write-Log "   Çıktı: $($çıktı | Out-String)" "OUTPUT"
        }
    }
    catch {
        $errorMessage = $_.ToString()
        Write-Log "❌ HATA: Görev #$id ('$label') çalıştırılamadı." "ERROR"
        Write-Log "   Hata Detayı: $errorMessage" "ERROR"
    }
    finally {
        Write-Log "--------------------------------------------------" "INFO"
    }
}

Write-Log "🎉 TÜM GÖREVLERİN YÜRÜTÜLMESİ TAMAMLANDI. ($tamamlananGörev/$toplamGörev)" "END"
Write-Log "==================================================" "END"
