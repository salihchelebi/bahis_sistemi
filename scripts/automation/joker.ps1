param(
  [switch]$RunTests
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# HEDRA: JOKER.PS1
# - Amaç: Parametrelerle otomasyon görevlerini çalıştırmak (RunTests vb.)
# - Log: C:\codes\bahis\XX-aiai-yapilanlar.md (DELİL, süre, sonuç)
# - Rapor: C:\codes\bahis\logs\joker-run-tests.txt (otomatik açılır)

function New-DirSafe([string]$p) {
  if (-not (Test-Path -LiteralPath $p)) { New-Item -ItemType Directory -Path $p | Out-Null }
}

function Append-AIActionLog([string]$Message, [hashtable]$Meta) {
  $root   = 'C:\codes\bahis'
  $logMd  = Join-Path $root 'XX-aiai-yapilanlar.md'
  $time   = Get-Date -Format s
  $lines  = @()
  $lines += "## JOKER | $time"
  $lines += "- İşlem: $Message"
  if ($Meta) {
    foreach ($k in $Meta.Keys) { $lines += "- ${k}: $($Meta[$k])" }
  }
  $lines += ""
  Add-Content -LiteralPath $logMd -Value ($lines -join [Environment]::NewLine)
}

function Invoke-NodeFile([string]$filePath) {
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = 'node'
  $psi.Arguments = '"' + $filePath + '"'
  $psi.RedirectStandardOutput = $true
  $psi.RedirectStandardError  = $true
  $psi.UseShellExecute = $false
  $psi.CreateNoWindow = $true
  $p = [System.Diagnostics.Process]::Start($psi)
  $p.WaitForExit()
  $out = $p.StandardOutput.ReadToEnd() + $p.StandardError.ReadToEnd()
  return @{ Code = $p.ExitCode; Output = $out }
}

function Run-AllTests() {
  $root    = 'C:\codes\bahis'
  $auto    = Join-Path $root 'automation'
  $logs    = Join-Path $root 'logs'
  $txtOut  = Join-Path $logs 'joker-run-tests.txt'
  New-DirSafe $logs

  $sw = [System.Diagnostics.Stopwatch]::StartNew()

  $runner2121 = Join-Path $auto 'run-tests-2121.js'
  $testRunner = Join-Path $auto 'testRunner.js'

  $result = $null

  if (Test-Path -LiteralPath $runner2121) {
    $result = Invoke-NodeFile $runner2121
  } elseif (Test-Path -LiteralPath $testRunner) {
    # Inline Node wrapper ile testRunner.runAllTests() çalıştır
    $tmp = Join-Path $env:TEMP 'joker-node-runner.js'
    $code = @"
(async () => {
  const tr = require('c:\\codes\\bahis\\automation\\testRunner.js');
  const res = await tr.runAllTests({ label: 'JOKER' });
  console.log(JSON.stringify(res, null, 2));
})().catch(e => { console.error(e && e.stack ? e.stack : String(e)); process.exit(1); });
"@
    Set-Content -LiteralPath $tmp -Value $code -Encoding UTF8
    try { $result = Invoke-NodeFile $tmp } finally { Remove-Item -LiteralPath $tmp -ErrorAction SilentlyContinue }
  } else {
    $result = @{ Code = 2; Output = "Runner bulunamadı: $runner2121 veya $testRunner mevcut değil." }
  }

  $sw.Stop()

  $header = "=== JOKER RunTests ==="
  $meta   = "Zaman: $(Get-Date -Format s)`r`nSüre: $($sw.ElapsedMilliseconds) ms`r`nExitCode: $($result.Code)"
  $body   = $result.Output
  $content = @"
$header
$meta

--- ÇIKTI ---
$body
"@
  Set-Content -LiteralPath $txtOut -Value $content -Encoding UTF8
  Start-Process -FilePath "notepad.exe" -ArgumentList "`"$txtOut`"" | Out-Null

  Append-AIActionLog -Message "RunTests" -Meta @{
    "DELİL-ExitCode" = $result.Code
    "DELİL-Süre(ms)" = $sw.ElapsedMilliseconds
    "Rapor"          = $txtOut
  }

  if ($result.Code -ne 0) { exit $result.Code }
}

if ($RunTests) {
  Run-AllTests
} else {
  Write-Host "Kullanım: .\joker.ps1 -RunTests" -ForegroundColor Yellow
}
