# C:\codes\bahis\run_nightly.ps1
$ErrorActionPreference = "Stop"
$Root = "C:\codes\bahis"
$LogDir = Join-Path $Root ".vscode\logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$ts = Get-Date -Format "yyyyMMdd-HHmmss"
$Log = Join-Path $LogDir "nightly-$ts.log"

Push-Location $Root
& node ".\scripts\nisos_agent.cjs" --noConfirm --plans `
  ".vscode\3_harikalalastirma_plani.json" `
  ".vscode\1-ui-task.json" `
  ".vscode\task_repo_yeniden_olusturma.json" `
  ".vscode\2-secure-local-to-server.json" *>&1 |
  Tee-Object -FilePath $Log
$code = $LASTEXITCODE
Pop-Location
exit $code
