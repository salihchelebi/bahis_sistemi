# Telif Hakkı © 2025 Salih Çelebi
# Ticari kullanım yasaktır.
# Dosya: run_nightly.ps1
# Konum: C:\codes\bahis\yedek\run_nightly.ps1
# C:\codes\bahis\run_nightly.ps1
# 🔥 NISOS 2121 FULL OTOMASYON (RevX + DelilX) 🔥
# ⚠️ BU SCRIPT TAM OTOMATİKTİR, KULLANICIDAN ONAY İSTEMEZ.
# ÇALIŞTIRDIĞINDA GÖREVLER (Plan → UI → Build → Test → Security → Commit & Push)
# KESİNTİSİZ, SIRASIYLA VE OTOMATİK TAMAMLANIR. YEDEKLEME YAPMAZ.

$ErrorActionPreference = "Continue"
$ConfirmPreference = 'None'
$ProgressPreference = 'SilentlyContinue'

Write-Host "🔥 Nightly Run başlatılıyor (Tam Otomasyon, RevX + DelilX, Yedekleme Yok)..."

# Dizine geç
Set-Location -LiteralPath "C:\codes\bahis"

# Log klasörü ve transcript
$logDir = Join-Path (Get-Location) 'artifacts\\logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$logFile = Join-Path $logDir ("nightly-" + (Get-Date -Format 'yyyyMMdd-HHmmss') + ".log")
try { Start-Transcript -Path $logFile -Force | Out-Null } catch { }

function Invoke-Step {
    param(
        [string]$Name,
        [scriptblock]$Action
    )
    Write-Host "▶️ Çalıştırılıyor: $Name"
    try {
        & $Action
        if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) {
            Write-Host "⚠️ Uyarı: $Name çıkış kodu $LASTEXITCODE"
        } else {
            Write-Host "✅ Başarılı: $Name"
        }
    } catch {
        Write-Host "⚠️ Hata: $Name — $_"
    }
}

# task.json zincirini yerel çalıştırıcı ile koştur
if (Test-Path .\scripts\run_tasks.cjs) {
    Write-Host "🧭 Local runner ile .vscode/task.json 'Nightly Run' chain çalıştırılıyor..."
    node .\scripts\run_tasks.cjs
    Write-Host "✅ Local runner tamamlandı."
    try { Stop-Transcript | Out-Null } catch { }
    return
} else {
    Write-Host "ℹ️ Local runner yok (scripts/run_tasks.cjs). Doğrudan komut akışına geçiliyor."
}

# 1) Harikalastirma Planı
Invoke-Step -Name "Revx: Harikalastirma Planını Uygula" -Action {
    if (Test-Path .\nisos_agent.cjs) { node .\nisos_agent.cjs --plan .\.vscode\3_harikalalastirma_plani.json --auto } else { node .\nisos_agent.js --plan .\.vscode\3_harikalalastirma_plani.json --auto }
}

# 2) 1-UI Task
Invoke-Step -Name "Run 1-UI Task" -Action {
    if (Test-Path .\nisos_agent.cjs) { node .\nisos_agent.cjs --plan .\.vscode\1-ui-task.json --auto } else { node .\nisos_agent.js --plan .\.vscode\1-ui-task.json --auto }
}

# 3) Build UI
Invoke-Step -Name "Build UI.html" -Action {
    if (Test-Path .\scripts\build_ui.cjs) { node .\scripts\build_ui.cjs }
    elseif (Test-Path .\scripts\build_ui.js) { node .\scripts\build_ui.js } else { Write-Host "ℹ️ build_ui.* yok, atlanıyor" }
}

# 4) Build eFutbol
Invoke-Step -Name "Build eFutbol.html" -Action {
    if (Test-Path .\scripts\build_efutbol.cjs) { node .\scripts\build_efutbol.cjs }
    elseif (Test-Path .\scripts\build_efutbol.js) { node .\scripts\build_efutbol.js } else { Write-Host "ℹ️ build_efutbol.* yok, atlanıyor" }
}

# 5) UI Tests
Invoke-Step -Name "Run UI Tests" -Action {
    if (Test-Path .\test\test_ui.cjs) { node .\test\test_ui.cjs }
    elseif (Test-Path .\test\test_ui.js) { node .\test\test_ui.js } else { Write-Host "ℹ️ test/test_ui.* yok, atlanıyor" }
}

# 6) Full Pipeline
Invoke-Step -Name "Run Full Pipeline" -Action {
    if (Test-Path .\futbol\js\test_full_pipeline.js) {
        node .\futbol\js\test_full_pipeline.js
        if ($LASTEXITCODE -ne 0 -and (Test-Path .\futbol\js\test_run.js)) { node .\futbol\js\test_run.js }
    } elseif (Test-Path .\futbol\js\test_run.js) {
        node .\futbol\js\test_run.js
    } else {
        Write-Host "ℹ️ Full pipeline test dosyası yok, atlanıyor"
    }
}

# 7) Security Check (soft-fail)
Invoke-Step -Name "Run Security Check" -Action {
    if (Test-Path .\scripts\security_check.cjs) { node .\scripts\security_check.cjs }
    elseif (Test-Path .\scripts\security_check.js) { node .\scripts\security_check.js } else { Write-Host "ℹ️ security_check.* yok, atlanıyor" }
}

# 8) Commit & Push (onaysız)
Invoke-Step -Name "Commit and Push" -Action {
    if (-not (Test-Path .\.git)) {
        Write-Host "ℹ️ Git repo bulunamadı, otomatik başlatılıyor..."
        git init | Out-Null
        # Varsayılan branch main
        git symbolic-ref HEAD refs/heads/main 2>$null
        # Kullanıcı bilgileri yoksa ayarla (geçici)
        if (-not (git config user.name)) { git config user.name "Auto Runner" | Out-Null }
        if (-not (git config user.email)) { git config user.email "runner@local" | Out-Null }
        Write-Host "✅ Yerel repo hazır"
        # Opsiyonel remote
        if ($env:GIT_REMOTE_SSH) {
            if (-not (git remote) -or -not ((git remote) -contains 'origin')) {
                git remote add origin $env:GIT_REMOTE_SSH 2>$null
                Write-Host "✅ Remote origin eklendi: $env:GIT_REMOTE_SSH"
            }
        } else {
            Write-Host "ℹ️ GIT_REMOTE_SSH tanımlı değil; push opsiyonel olarak atlanabilir."
        }
    }

    git add . | Out-Null
    git commit -m ("RevX + DelilX Auto Commit (nightly) " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')) 2>$null
    if ($LASTEXITCODE -ne 0) { Write-Host "⚠️ Commit atlandı (değişiklik yok)" } else { Write-Host "✅ Commit oluşturuldu" }
    $remotes = git remote 2>$null
    if ($remotes) {
        # origin varsa push dene (ilk sefer için -u)
        $hasUpstream = ""
        try { $hasUpstream = git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>$null } catch {}
        if ($hasUpstream) { git push 2>$null } else { git push -u origin main 2>$null }
        if ($LASTEXITCODE -ne 0) { Write-Host "⚠️ Push başarısız (SSH/remote ayarlarını kontrol et)" } else { Write-Host "✅ Push başarılı" }
    } else {
        Write-Host "ℹ️ Remote tanımlı değil; push atlandı"
    }
}

Write-Host "🏁 Nightly Run TAMAMLANDI ✅ (RevX + DelilX, Yedekleme Yok, Onay Gerektirmez)"
try { Stop-Transcript | Out-Null } catch { }
