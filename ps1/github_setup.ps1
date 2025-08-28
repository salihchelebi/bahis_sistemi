param(
  [string]$RemoteUrl = "https://github.com/salihchelebi/bahis-sistemi.git",
  [string]$MainBranch = "main"
)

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
if ($hasChanges) {
  $msg = "chore: auto sync {0}" -f (Get-Date -Format "yyyy-MM-ddTHH:mm:ss")
  git commit -m $msg | Out-Null
  Write-Host "Commit: $msg" -ForegroundColor Green
} else {
  Write-Host "Commitlenecek değişiklik yok." -ForegroundColor DarkYellow
}
Show-StageProgress 2 "Uzak repoya push ediliyor"

# Push — mevcut dalı (HEAD) push et; ‘main’ dalı yoksa hatayı önler
try {
  $currBranch = (git rev-parse --abbrev-ref HEAD 2>$null).Trim()
  if (-not $currBranch) { $currBranch = "HEAD" }
  Write-Host ("Push edilecek dal: {0}" -f $currBranch) -ForegroundColor Cyan
  git push -u origin HEAD
} catch {
  Write-Host "Push sırasında hata: $($_.Exception.Message)" -ForegroundColor Red
}
Show-StageProgress 3 "Tamamlandı"

Write-Host "[GitHub Setup] Tamamlandı." -ForegroundColor Cyan
