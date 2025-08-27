# GitHub CLI (gh) gerektirir: https://cli.github.com/
# Kullanım: pwsh -File delete_repos.ps1 -Owner your-username
param([Parameter(Mandatory=$true)][string]$Owner)

$repos = @(
  'chatgptr.com-',
  'email',
  'g21-blaze-repository',
  'wixtogpt',
  'NewRepo',
  'wixo',
  'sosyalmedyarocket.net',
  'salihchelebi'
)

foreach ($r in $repos) {
  $full = "$Owner/$r"
  Write-Host "Siliniyor: $full" -ForegroundColor Yellow
  gh repo delete $full --yes --confirm $r
}
