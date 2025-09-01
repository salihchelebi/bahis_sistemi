# Run bahx sequence: bahx -> testekekibi, fallback sdx -> test, fallback sampleData -> test
# Usage: pwsh ./scripts/run_bahx_sequence.ps1

$root = "C:\codes\bahis"
$bahx = Join-Path $root "futbol\txt\xx-bahis-oranlari.txt"
$inx = Join-Path $root "futbol\inx.txt"
$log = Join-Path $root "logs\run_bahx_sequence.log"

function Log($m){ $t = (Get-Date).ToString("o"); Add-Content -Path $log -Value "[$t] $m" }

Try{
    New-Item -ItemType Directory -Path (Split-Path $log) -Force | Out-Null
}catch{}

if(Test-Path $bahx){
    Copy-Item -Path $bahx -Destination $inx -Force
    Log "BAHX found -> copied to INX"
    Write-Host "BAHX loaded into INX"
    # run QA
    node "$root\futbol\js\testekekibi.js"
    exit $LASTEXITCODE
}

# BAHX not found -> try sd.js (ESM import via node -e)
Log "BAHX not found, attempting sd.js"
$sdNode = @"
(async ()=>{
  try{
    const mod = await import('file:///$root/futbol/js/sd.js');
    const txt = (mod && mod.SampleData && mod.SampleData.text) ? mod.SampleData.text : '';
    const fs = await import('fs');
    if(txt && txt.trim()) fs.writeFileSync('C:/codes/bahis/futbol/inx.txt', txt, 'utf8');
  }catch(e){ console.error('sd.js import error', e); process.exit(2);}
})();
"@
# write temp node script
$tmp = Join-Path $env:TEMP "run_sd_import.js"
Set-Content -Path $tmp -Value $sdNode -Force

$sdRes = & node $tmp; $code = $LASTEXITCODE
if($code -eq 0 -and (Test-Path $inx)){
    Log "Sdx loaded -> INX created"
    Write-Host "SDX loaded into INX"
    node "$root\futbol\js\testekekibi.js"
    exit $LASTEXITCODE
}

Log "Sdx failed or no INX -> attempting sampleData.js"
$sampleNode = @"
(async ()=>{
  try{
    const mod = await import('file:///$root/futbol/js/sampleData.js');
    const txt = (mod && mod.SampleData && mod.SampleData.text) ? mod.SampleData.text : '';
    const fs = await import('fs');
    if(txt && txt.trim()) fs.writeFileSync('C:/codes/bahis/futbol/inx.txt', txt, 'utf8');
  }catch(e){ console.error('sampleData import error', e); process.exit(3);}
})();
"@
$tmp2 = Join-Path $env:TEMP "run_sample_import.js"
Set-Content -Path $tmp2 -Value $sampleNode -Force
& node $tmp2; $code2 = $LASTEXITCODE
if($code2 -eq 0 -and (Test-Path $inx)){
    Log "sampleData loaded -> INX created"
    Write-Host "sampleData loaded into INX"
    node "$root\futbol\js\testekekibi.js"
    exit $LASTEXITCODE
}

Log "All fallbacks failed"
Write-Host "No data source available"
exit 4
