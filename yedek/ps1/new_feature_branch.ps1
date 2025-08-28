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
