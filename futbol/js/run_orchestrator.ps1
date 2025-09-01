# PowerShell wrapper for orchestrator.js
# Ensures arguments are passed correctly to node and emits a small progress message to avoid long silent hangs in interactive shells
param(
    [string]$TextPath = '',
    [string]$RomPath = '',
    [switch]$Light,
    [switch]$Full
)
Write-Host "[orchestrator.ps1] launching orchestrator..." -ForegroundColor Cyan
$node = 'node'
$script = Join-Path $PSScriptRoot 'orchestrator.js'
$nodeArgs = @()
if ($Light) { $nodeArgs += '--light' }
if ($Full) { $nodeArgs += '--full' }
if ($TextPath) { $nodeArgs += $TextPath }
if ($RomPath) { $nodeArgs += $RomPath }
# Use --% to stop PowerShell from interpreting remaining args if available; but keep simple quoting
& $node $script @nodeArgs
if ($LASTEXITCODE -ne 0) { Write-Error "orchestrator exited with code $LASTEXITCODE" }
else { Write-Host '[orchestrator.ps1] finished' -ForegroundColor Green }
