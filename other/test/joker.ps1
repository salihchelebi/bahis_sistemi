<#
  HEDRA: JOKER UNİFİED TASKS RUNNER
  VERSİYON: 2121
  TARİH: 2025-08-29
  AMAÇ: Tek bir ps1 dosyasından farklı görevleri başlatmak
#>

param(
  [switch]$RunTests,
  [switch]$StartServer,
  [switch]$ResetCache,
  [switch]$InjectData
)

$root = "C:\codes\bahis"
$logMd = Join-Path $root "XX-aiai-yapilanlar.md"
$date = Get-Date -Format "yyyy-MM-dd HH:mm"
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"

function Log-AIAI($title, $cmd){
  Add-Content -Path $logMd -Value "## [$title] — $date`n### AIAI TALİMATI:`n$cmd`n### UYGULANAN KOD:`npowershell -ExecutionPolicy Bypass -File .\automation\joker.ps1 -$($title)`n"
}

if ($RunTests) {
  Write-Host "[JOKER] Test çalıştırılıyor..." -ForegroundColor Cyan
  try {
    node automation\run-tests-2121.js
    Log-AIAI "🧪 TEST ÇALIŞTIRMA" "Tüm TP testlerini çalıştır, logla, kullanıcıya terminal komutu yazdırma."
  } catch {
    Write-Error "Test çalıştırma sırasında hata oluştu: $_"
  }
}

if ($StartServer) {
  Write-Host "[JOKER] UI sunucusu başlatılıyor..." -ForegroundColor Green
  try {
    powershell -ExecutionPolicy Bypass -File .\arayuzu-ac.ps1
    Log-AIAI "🌐 SUNUCU BAŞLATMA" "UI sunucusunu başlat (arayuzu-ac.ps1)"
  } catch {
    Write-Error "Sunucu başlatılamadı: $_"
  }
}

if ($ResetCache) {
  Write-Host "[JOKER] Cache temizleniyor..." -ForegroundColor Yellow
  try {
    Remove-Item -Recurse -Force "$root\.cache" -ErrorAction SilentlyContinue
    Log-AIAI "🧹 CACHE SIFIRLAMA" "Önbelleği sil (.cache)"
  } catch {
    Write-Warning "Önbellek zaten yok veya silinemedi."
  }
}

if ($InjectData) {
  Write-Host "[JOKER] Örnek veri enjekte ediliyor..." -ForegroundColor Magenta
  try {
    Copy-Item "$root\sd.js" "$root\live\inject-sd.js" -Force
    Log-AIAI "📤 VERİ ENJEKTE" "sd.js dosyasını inject-sd.js olarak kopyala"
  } catch {
    Write-Error "Veri kopyalanamadı: $_"
  }
}
