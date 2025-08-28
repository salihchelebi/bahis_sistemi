param(
  [string]$RemoteUrl = "https://github.com/<kullanici>/bahis-sistemi.git",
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

# Git init (gerekirse)
if (-not (Test-Path ".git")) {
  git init
  Write-Host "Git init yapıldı" -ForegroundColor Green
}

# Varsayılan branch
$curr = git symbolic-ref --short HEAD 2>$null
if (-not $curr) {
  git checkout -b $MainBranch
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
  git add .
  git commit -m "chore: initial repository scaffold"
}

# Remote ekleme (yoksa)
$hasOrigin = git remote 2>$null | Select-String -SimpleMatch "origin"
if (-not $hasOrigin) {
  git remote add origin $RemoteUrl
  Write-Host "Remote eklendi: origin -> $RemoteUrl" -ForegroundColor Green
}

Write-Host "[GitHub Setup] Tamamlandı." -ForegroundColor Cyan
