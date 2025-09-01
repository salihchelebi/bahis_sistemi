# Removes accidentally created root-level shim files if present.
# Usage: powershell -ExecutionPolicy Bypass -File .\scripts\remove_root_shims.ps1
$targets = @("export.js","orchestrator.js","tabx.js","filx.js")
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "Running removal script from: $root"
foreach ($t in $targets) {
    $p = Join-Path $root "..\$t" | Resolve-Path -ErrorAction SilentlyContinue
    if ($p) {
        try {
            Write-Host "Removing $p"
            Remove-Item -LiteralPath $p -Force -ErrorAction Stop
            Write-Host "Removed: $t"
        } catch {
            Write-Host "Failed to remove $t : $_"
        }
    } else {
        # try direct path relative to repo root
        $p2 = Join-Path (Resolve-Path ".." -ErrorAction SilentlyContinue) $t
        if ($p2 -and (Test-Path $p2)) {
            try { Remove-Item -LiteralPath $p2 -Force -ErrorAction Stop; Write-Host "Removed: $t" } catch { Write-Host "Failed to remove $t : $_" }
        } else {
            Write-Host "Not present: $t"
        }
    }
}
# Print remaining candidates
Write-Host "Remaining candidates in repo root:"; Get-ChildItem -Path .. -Name export.js,orchestrator.js,tabx.js,filx.js -ErrorAction SilentlyContinue
