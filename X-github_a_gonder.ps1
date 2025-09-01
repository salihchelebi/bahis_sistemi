# Telif Hakkı © 2025 Salih Çelebi
# Ticari kullanım yasaktır.
# Dosya: github_setup.ps1
# Konum: C:\codes\bahis\ps1\github_setup.ps1
param(
  [string]$RemoteUrl = "https://github.com/salihchelebi/bahis-sistemi.git",
  [string]$MainBranch = "main"
)

# --- 25 Talimat (özet) ---
# 1) .env oku, 2) git kontrol, 3) repo kökü, 4) init, 5) dal tespiti/oluştur,
# 6) klasörler, 7) ilk commit, 8) remote ayarı, 9) ssh-agent, 10) ssh-add/core.sshCommand,
# 11) known_hosts, 12) core.sshCommand, 13) dosya tarama %,
# 14) add -A, 15) diff --cached, 16) auto-commit, 17) push HEAD, 18) push spinner,
# 19) HEAD SHA, 20) ssh→https URL, 21) Chrome sekme, 22) kanıt URL’leri,
# 23) kısa gecikme, 24) tamamla, 25) try/catch ve uyarılar.

function Get-RepoHttpsUrl([string]$url) {
  if (-not $url) { return $null }
  # git@github.com:kullanici/repo.git -> https://github.com/kullanici/repo
  if ($url -match "^git@github\.com:(.+?)(\.git)?$") {
    return "https://github.com/$($matches[1])"
  }
  # https://github.com/kullanici/repo(.git)
  if ($url -match "^https?://github\.com/(.+?)(\.git)?$") {
    return "https://github.com/$($matches[1])"
  }
  return $null
}

function Find-ChromeExe() {
  try {
    $reg = "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe"
    $p = (Get-ItemProperty -Path $reg -ErrorAction SilentlyContinue).'(default)'
    if ($p) { return $p }
  } catch {}
  $c1 = "$env:ProgramFiles(x86)\Google\Chrome\Application\chrome.exe"
  $c2 = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
  if (Test-Path $c1) { return $c1 }
  if (Test-Path $c2) { return $c2 }
  return "chrome" # PATH’te ise
}

function Open-ChromeTab([string]$url) {
  if (-not $url) { return }
  $chrome = Find-ChromeExe
  try {
    # Mevcut açık Chrome varsa yeni sekme olarak açılır
    $running = Get-Process chrome -ErrorAction SilentlyContinue
    if ($running) {
      Start-Process -FilePath $chrome -ArgumentList @("--new-tab", $url) -WindowStyle Normal | Out-Null
    } else {
      Start-Process -FilePath $chrome -ArgumentList @($url) -WindowStyle Normal | Out-Null
    }
  } catch {
    # Fallback: varsayılan tarayıcı
    Start-Process $url | Out-Null
  }
}

function Open-ProofUrls([string]$repoHttps, [string]$branch, [string]$sha) {
  if (-not $repoHttps) { return }
  $urls = @()
  if ($branch) {
    $urls += ("{0}/tree/{1}" -f $repoHttps, $branch)
    $urls += ("{0}/commits/{1}" -f $repoHttps, $branch)
    $urls += ("{0}/pull/new/{1}" -f $repoHttps, $branch)
  } else {
    $urls += $repoHttps
  }
  if ($sha) { $urls += ("{0}/commit/{1}" -f $repoHttps, $sha) }

  foreach ($u in $urls) {
    Open-ChromeTab $u
    Start-Sleep -Milliseconds 400
  }
}

Write-Host "[GitHub Setup] Başlıyor..." -ForegroundColor Cyan

# Git kontrolü
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Error "Git yüklü değil. Lütfen https://git-scm.com üzerinden kurun."; exit 1
}

# Repo kökü
$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path | Split-Path -Parent
Set-Location $RepoRoot

# .env yükle (varsa) — sadece gerekli anahtarlar okunur
$DotEnvPath = Join-Path $RepoRoot ".vscode\.env"
$ENVV = @{}
if (Test-Path $DotEnvPath) {
  Get-Content $DotEnvPath -ErrorAction SilentlyContinue | ForEach-Object {
    $line = $_.Trim()
    if (-not $line -or $line.StartsWith("#")) { return }
    # Inline yorumları (# ...) at
    if ($line -match "^\s*([^=\s]+)\s*=\s*(.+?)\s*(?:#.*)?$") {
      $k = $matches[1].Trim()
      $v = $matches[2].Trim()
      $ENVV[$k] = $v
    }
  }
}

# SSH değişkenleri (.env öncelikli)
$SSH_PRIVATE_KEY_PATH = $ENVV["SSH_PRIVATE_KEY_PATH"]
$SSH_REMOTE = $ENVV["SSH_REMOTE"]
if ($SSH_REMOTE) { $RemoteUrl = $SSH_REMOTE }

# Git init (gerekirse)
if (-not (Test-Path ".git")) {
  git init | Out-Null
  Write-Host "Git init yapıldı" -ForegroundColor Green
}

# Varsayılan branch
$curr = git symbolic-ref --short HEAD 2>$null
if (-not $curr) {
  git checkout -b $MainBranch | Out-Null
  Write-Host "Branch oluşturuldu: $MainBranch" -ForegroundColor Green
}

# Standart klasörler
New-Item -ItemType Directory -Force -Path "$RepoRoot/docs/github" | Out-Null
New-Item -ItemType Directory -Force -Path "$RepoRoot/.github/workflows" | Out-Null
New-Item -ItemType Directory -Force -Path "$RepoRoot/src" | Out-Null
New-Item -ItemType Directory -Force -Path "$RepoRoot/tests" | Out-Null

# İlk commit (gerekirse)
git rev-parse --verify HEAD *> $null
if ($LASTEXITCODE -ne 0) {
  git add . | Out-Null
  git commit -m "chore: initial repository scaffold" | Out-Null
}

# Remote ekleme/güncelleme (origin -> SSH)
$hasOrigin = git remote 2>$null | Select-String -SimpleMatch "origin"
if (-not $hasOrigin) {
  git remote add origin $RemoteUrl | Out-Null
  Write-Host "Remote eklendi: origin -> $RemoteUrl" -ForegroundColor Green
} else {
  $currUrl = git remote get-url origin 2>$null
  if ($currUrl -ne $RemoteUrl) {
    git remote set-url origin $RemoteUrl | Out-Null
    Write-Host "Remote güncellendi: origin -> $RemoteUrl" -ForegroundColor Green
  }
}

# SSH hazırlığı (opsiyonel ama önerilir): ssh-agent, ssh-add, known_hosts
if ($SSH_PRIVATE_KEY_PATH -and (Test-Path $SSH_PRIVATE_KEY_PATH)) {
  try {
    $svc = Get-Service ssh-agent -ErrorAction SilentlyContinue
    if (-not $svc -or $svc.Status -ne "Running") {
      Start-Service ssh-agent -ErrorAction SilentlyContinue
    }
    # Anahtarı ekle (ssh-add mevcutsa); yoksa core.sshCommand yeterlidir
    $sshAddCmd = $null
    if (Get-Command ssh-add -ErrorAction SilentlyContinue) {
      $sshAddCmd = "ssh-add"
    } elseif (Test-Path "$env:WINDIR\System32\OpenSSH\ssh-add.exe") {
      $sshAddCmd = "$env:WINDIR\System32\OpenSSH\ssh-add.exe"
    }
    if ($sshAddCmd) {
      & $sshAddCmd "$SSH_PRIVATE_KEY_PATH" 2>$null | Out-Null
    } else {
      Write-Host "Bilgi: ssh-add bulunamadı, core.sshCommand ile devam ediliyor." -ForegroundColor Yellow
    }
  } catch { Write-Host "ssh-agent/ssh-add atlandı: $($_.Exception.Message)" -ForegroundColor Yellow }

  # known_hosts: github.com anahtarını ekle (yoksa)
  try {
    $sshDir = Join-Path $env:USERPROFILE ".ssh"
    New-Item -ItemType Directory -Force -Path $sshDir | Out-Null
    $khPath = Join-Path $sshDir "known_hosts"
    $hasGH = (Test-Path $khPath) -and (Select-String -Path $khPath -Pattern "github.com" -SimpleMatch -Quiet)
    if (-not $hasGH) {
      if (Get-Command ssh-keyscan -ErrorAction SilentlyContinue) {
        $keys = & ssh-keyscan github.com 2>$null
        if ($keys) { Add-Content -Path $khPath -Value $keys }
      } else {
        Write-Host "Bilgi: ssh-keyscan yok; known_hosts adımı atlandı." -ForegroundColor Yellow
      }
    }
    # Git için özel SSH komutu (özel anahtar ile)
    git config core.sshCommand "ssh -i `"$SSH_PRIVATE_KEY_PATH`" -o IdentitiesOnly=yes" | Out-Null
  } catch { Write-Host "known_hosts/core.sshCommand atlandı: $($_.Exception.Message)" -ForegroundColor Yellow }
} else {
  Write-Host "Uyarı: SSH_PRIVATE_KEY_PATH bulunamadı. Varsayılan SSH ayarları kullanılacak." -ForegroundColor Yellow
}

# İlerleme: dosyaları say ve yüzde göster
Write-Host "[Sync] Dosyalar hazırlanıyor..." -ForegroundColor Cyan
$files = Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch "\\\.git(\\|$)" }
$total = ($files | Measure-Object).Count
if ($total -gt 0) {
  $i = 0
  foreach ($f in $files) {
    $i++
    $pct = [int]([math]::Round(($i / $total) * 100, 0))
    $pr = [System.Management.Automation.ProgressRecord]::new(1, "Dosyalar hazırlanıyor", $f.FullName)
    $pr.PercentComplete = $pct
    Write-Progress $pr
  }
  Write-Progress -Activity "Dosyalar hazırlanıyor" -Completed
} else {
  Write-Host "Uyarı: Tarandı fakat dosya bulunamadı." -ForegroundColor Yellow
}

# Aşamalar için kaba ilerleme (0/33/66/100)
function Show-StageProgress([int]$stage, [string]$text) {
  $pct = switch ($stage) { 0 {0} 1 {33} 2 {66} 3 {100} default {0} }
  $pr = [System.Management.Automation.ProgressRecord]::new(2, "Git senkronizasyonu", $text)
  $pr.PercentComplete = $pct
  Write-Progress $pr
  if ($stage -eq 3) { Write-Progress -Activity "Git senkronizasyonu" -Completed }
}

Show-StageProgress 0 "Staging başlıyor"
git add -A | Out-Null
Show-StageProgress 1 "Commit kontrol ediliyor"

# Staged değişiklik var mı?
git diff --cached --quiet
$hasChanges = ($LASTEXITCODE -ne 0)
$lastCommitSha = $null
if ($hasChanges) {
  $msg = "chore: auto sync {0}" -f (Get-Date -Format "yyyy-MM-ddTHH:mm:ss")
  git commit -m $msg | Out-Null
  Write-Host "Commit: $msg" -ForegroundColor Green
}
# Son commit SHA (kanıt URL’si için)
$lastCommitSha = (git rev-parse HEAD 2>$null).Trim()

Show-StageProgress 2 "Uzak repoya push ediliyor"

# Push — mevcut dalı (HEAD) push et; spinner ile canlı çıktı göster
try {
  $currBranch = (git rev-parse --abbrev-ref HEAD 2>$null).Trim()
  if (-not $currBranch) { $currBranch = "HEAD" }
  Write-Host ("Push edilecek dal: {0}" -f $currBranch) -ForegroundColor Cyan

  $spin = @('|','/','-','\'); $si = 0
  $id = 3
  $pushCmd = "git push -u origin HEAD"
  $ps = Start-Process -FilePath "powershell" -ArgumentList "-NoProfile","-Command",$pushCmd -NoNewWindow -PassThru -RedirectStandardOutput "$env:TEMP\_gitpush.out" -RedirectStandardError "$env:TEMP\_gitpush.err"
  while (-not $ps.HasExited) {
    $si = ($si + 1) % $spin.Length
    $status = "Push çalışıyor... {0}" -f $spin[$si]
    Write-Progress -Id $id -Activity "Push" -Status $status -PercentComplete (-1)
    Start-Sleep -Milliseconds 150
  }
  Write-Progress -Id $id -Activity "Push" -Completed
  # Çıktıları göster (isteğe bağlı kısa özet)
  $err = Get-Content "$env:TEMP\_gitpush.err" -ErrorAction SilentlyContinue
  $out = Get-Content "$env:TEMP\_gitpush.out" -ErrorAction SilentlyContinue
  if ($err) { $err | ForEach-Object { Write-Host $_ } }
  if ($out) { $out | ForEach-Object { Write-Host $_ } }
} catch {
  Write-Host "Push sırasında hata: $($_.Exception.Message)" -ForegroundColor Red
}
Show-StageProgress 3 "Tamamlandı"

# Kanıt URL’lerini mevcut Chrome’da yeni sekme olarak aç
try {
  $remoteNow = (git remote get-url origin 2>$null).Trim()
  if ($remoteNow) { $RemoteUrl = $remoteNow }
  $repoHttps = Get-RepoHttpsUrl $RemoteUrl
  Open-ProofUrls -repoHttps $repoHttps -branch $currBranch -sha $lastCommitSha
} catch {
  Write-Host "URL açma sırasında hata: $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "[GitHub Setup] Tamamlandı." -ForegroundColor Cyan

# __iter: 2025-08-31-10:40
# __edited_by: iter-batch-43
