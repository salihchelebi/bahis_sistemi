param(
  [Parameter(Mandatory=$true)][string]$RemoteUrl
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Write-Host "[bahis_sistemi] Remote ayarlanıyor ve tüm branch'ler push edilecek" -ForegroundColor Cyan

# Repo kökü: bu scriptin bir üstü
$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path | Split-Path -Parent
Set-Location $RepoRoot

# Git kontrol
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'Git bulunamadı' }

# Remote ekle/ayarla
$hasOrigin = git remote 2>$null | Select-String -SimpleMatch 'origin'
if (-not $hasOrigin) { git remote add origin $RemoteUrl } else { git remote set-url origin $RemoteUrl }

# Varsayılan branch main
$curr = git rev-parse --abbrev-ref HEAD
if ($curr -ne 'main') { git checkout main }

# Tüm branch'leri pushla
$branches = @( 'main', 'dev', 'test', 'ui' )
foreach ($b in $branches) { git push -u origin $b }

Write-Host "[bahis_sistemi] Push tamamlandı" -ForegroundColor Green
