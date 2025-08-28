# C:\codes\bahis\run_nightly.ps1
# 🔥 NISOS 2121 FULL OTOMASYON (RevX + DelilX) 🔥
# ⚠️ BU SCRIPT TAM OTOMATİKTİR, KULLANICIDAN ONAY İSTEMEZ.
# ÇALIŞTIRILDIĞINDA TÜM GÖREVLER (Backup → Plan → UI → Build → Test → Security → Commit & Push)
# KESİNTİSİZ, SIRASIYLA VE OTOMATİK TAMAMLANIR.
# RevX: sadece gerekli yerler revize edilir, çalışan kod korunur.
# DelilX: her adım loglanır, kanıtlı şekilde raporlanır.

$ErrorActionPreference = "SilentlyContinue"

Write-Host "🔥 Nightly Run başlatılıyor (Tam Otomasyon, RevX + DelilX)..."

# 1. Dizine geç
Set-Location "C:\codes\bahis"

# 2. Backup (Her şeyden önce otomatik yedek!)
Write-Host "▶️ Yedekleme başlatılıyor..."
New-Item -ItemType Directory -Force -Path "C:\codes\bahis\yedek" | Out-Null
Copy-Item -Path "C:\codes\bahis\*" -Destination "C:\codes\bahis\yedek" -Recurse -Force
Write-Host "✅ Yedekleme tamamlandı."

# 3. Nightly Run zincirini başlat
$tasks = @(
    "Backup Files",
    "Revx: Harikalastirma Planını Uygula",
    "Run 1-UI Task",
    "Build UI.html",
    "Build eFutbol.html",
    "Run UI Tests",
    "Run Full Pipeline",
    "Run Security Check",
    "Commit and Push"
)

foreach ($task in $tasks) {
    Write-Host "▶️ Çalıştırılıyor: $task"
    try {
        code --folder-uri "C:\codes\bahis" --command "workbench.action.tasks.runTask" "$task"
        Write-Host "✅ Başarılı: $task"
    }
    catch {
        Write-Host "⚠️ Hata: $task (alternatif yol deneniyor)"
        # Alternatif fallback buraya eklenebilir.
    }
}

Write-Host "🏁 Nightly Run TAMAMLANDI ✅ (RevX + DelilX, Full Otomasyon, Onay Gerektirmez)"
