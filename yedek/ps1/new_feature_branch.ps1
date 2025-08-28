# Telif Hakkı © 2025 Salih Çelebi
# Ticari kullanım yasaktır.
# Dosya: new_feature_branch.ps1
# Konum: C:\codes\bahis\yedek\ps1\new_feature_branch.ps1
param([Parameter(Mandatory=$true)][string]$Name)

Write-Host "Yeni feature branch: feature/$Name" -ForegroundColor Cyan

# main'i güncelle
git fetch origin 2>$null
if ($LASTEXITCODE -ne 0) { Write-Warning "origin fetch başarısız olabilir" }

git checkout main 2>$null
if ($LASTEXITCODE -ne 0) { git checkout -b main }

git pull --ff-only 2>$null

# yeni branch
$branch = "feature/$Name"
git switch -c $branch

git push -u origin $branch 2>$null
Write-Host "Hazır: $branch" -ForegroundColor Green
