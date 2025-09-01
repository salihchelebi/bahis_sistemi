# Telif Hakkı © 2025 Salih Çelebi
# Chromium-special live preview starter (A-CHRONIUM)
# Bu betik, proje dizinini http.server ile yayınlar ve Chromium (veya chrome fallback) ile açar.
param(
    [int]$Port = 8080,
    [string]$Root = "C:\codes\bahis",
    [switch]$Chromium,
    [switch]$Default,
    [int]$MaxPortProbe = 20,
    [switch]$Auto
)

$ErrorActionPreference = 'Stop'

# Log dizinleri
$LogDir = Join-Path $Root '.vscode\logs'
$RunLogsDir = Join-Path $Root 'logs'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
New-Item -ItemType Directory -Force -Path $RunLogsDir | Out-Null
$ts = Get-Date -Format 'yyyyMMdd-HHmmss'
$LogFile = Join-Path $LogDir ("chronium-live-$ts.log")
$StateFile = Join-Path $LogDir 'live-server-last.json'
Add-Content -Path $LogFile -Value ("[{0}] Boot A-CHRONIUM" -f (Get-Date))

if($Auto){ $env:BH_AUTO='1'; $env:BH_SAMPLEDATA='1' }

# Python bulun
$PyCandidates = @('py','python','python3')
$PyCmd = $null
foreach($c in $PyCandidates){ $found = Get-Command $c -ErrorAction SilentlyContinue; if($found){ $PyCmd = $found; break } }
if(-not $PyCmd){ throw "Python bulunamadı. https://www.python.org/" }
$PyPath = $PyCmd.Path; if([string]::IsNullOrEmpty($PyPath)) { $PyPath = $PyCmd.Source }
if([string]::IsNullOrEmpty($PyPath)) { throw "Python executable path alınamadı" }

if(-not (Test-Path -LiteralPath $Root)){ throw "Sunucu dizini bulunamadı: $Root" }

$PageRel = 'futbol\ui.html'
$FullPagePath = Join-Path $Root $PageRel
if(-not (Test-Path -LiteralPath $FullPagePath)){ throw "Sayfa bulunamadı: $FullPagePath" }

# Chromium arama - öncelik Chromium, sonra Edge/Chrome
$ChromiumCandidates = @(
    'C:\\Program Files\\Chromium\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Chromium\\Application\\chrome.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
)
$ChromiumPath = $null
foreach($p in $ChromiumCandidates){ if(Test-Path $p){ $ChromiumPath = $p; break } }

Write-Host '=== A-CHRONIUM live server başlatılıyor ===' -ForegroundColor Cyan
Write-Host "Root : $Root"
Write-Host "Page : $PageRel"
Write-Host "Python: $PyPath"
if($ChromiumPath){ Write-Host "Chromium candidate: $ChromiumPath" -ForegroundColor Yellow } else { Write-Host 'Chromium bulunamadı; sistem varsayılı tarayıcı kullanılacak' -ForegroundColor Yellow }

function Test-PortFree([int]$p){ try { $c = New-Object System.Net.Sockets.TcpClient; $iar = $c.BeginConnect('127.0.0.1',$p,$null,$null); $ok = $iar.AsyncWaitHandle.WaitOne(150); if($ok){ $c.EndConnect($iar); $c.Close(); return $false } $c.Close(); return $true } catch { return $true } }
function Stop-PortByScan([int]$p){ try{ $procs = @(Get-NetTCPConnection -State Listen -LocalPort $p -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique); foreach($procId in $procs){ try{ Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue }catch{} } }catch{} }
function Stop-ExistingLiveServer([int]$defaultPort, [string]$statePath){ try{ Get-Job -Name 'LiveServerJob' -ErrorAction SilentlyContinue | ForEach-Object { try{ Stop-Job $_ -Force -ErrorAction SilentlyContinue }catch{}; try{ Remove-Job $_ -Force -ErrorAction SilentlyContinue }catch{} }; Get-Job -Name 'LiveServerControl' -ErrorAction SilentlyContinue | ForEach-Object { try{ Stop-Job $_ -Force -ErrorAction SilentlyContinue }catch{}; try{ Remove-Job $_ -Force -ErrorAction SilentlyContinue }catch{} }; if(Test-Path -LiteralPath $statePath){ try{ $st = Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json; if($st.Port){ Stop-PortByScan ([int]$st.Port) } }catch{}; try{ Remove-Item -LiteralPath $statePath -Force -ErrorAction SilentlyContinue }catch{} }; if($defaultPort){ Stop-PortByScan $defaultPort } } catch {} }

Stop-ExistingLiveServer -defaultPort $Port -statePath $StateFile

# Port seçimi
$basePort = $Port
if(-not (Test-PortFree $Port)){ for($i=1; $i -le $MaxPortProbe; $i++){ if(Test-PortFree ($basePort+$i)){ $Port = $basePort+$i; break } } }
Write-Host ("Port seçildi: {0}" -f $Port) -ForegroundColor Yellow

# Query string
$epoch = [int][double]::Parse((Get-Date -UFormat %s))
$q = @{}
if($Auto){ $q.auto='1'; $q.selectMarkets='all'; $q.clickInject='1'; $q.injectSample='1'; $q.v=$epoch; $q.name='TP-auto'; $q.report='1' } else { $q.injectSample='1'; $q.clickInject='1'; $q.selectMarkets='all' }
$qs = ($q.GetEnumerator() | ForEach-Object { "{0}={1}" -f [uri]::EscapeDataString($_.Key), [uri]::EscapeDataString([string]$_.Value) }) -join '&'
$TargetUrl = "http://localhost:{0}/{1}?{2}" -f $Port, ($PageRel -replace '\\','/'), $qs
Write-Host ("URL : {0}" -f $TargetUrl) -ForegroundColor Cyan

# HTTP server başlat
try{
    Add-Content -Path $LogFile -Value ("[{0}] Start http.server" -f (Get-Date))
    $job = Start-Job -Name 'LiveServerJob' -ScriptBlock {
        param($p, $dir, $python, $log)
        try{ & $python -m http.server $p --directory $dir *>&1 | Tee-Object -FilePath $log }catch{ Write-Error $_; exit 9 }
    } -ArgumentList $Port, $Root, $PyPath, $LogFile
    Start-Sleep -Milliseconds 800
    if($job.State -ne 'Running'){ throw "HTTP server job çalışmıyor (State=$($job.State))" }
    try{ @{ Port=$Port; Root=$Root; JobId=$job.Id; Started=(Get-Date).ToString('s') } | ConvertTo-Json | Set-Content -LiteralPath $StateFile -Encoding UTF8 }catch{}
}catch{ Write-Error "HTTP sunucusu başlatılamadı: $_"; exit 3 }

# 200 bekle
$ok=$false
for($i=0;$i -lt 20;$i++){ try{ Invoke-WebRequest -UseBasicParsing -TimeoutSec 1 $TargetUrl | Out-Null; $ok=$true; break }catch{ Start-Sleep -Milliseconds 500 } }
if(-not $ok){ Write-Warning "UI hazır değil gibi; yine de tarayıcı açılacak: $TargetUrl" }

function Open-InBrowser([string]$url){
    # Chromium/Chrome flags for stability in CI-like environments
    $flags = @('--new-window','--disable-extensions','--disable-gpu','--no-sandbox','--disable-dev-shm-usage')
    if($Chromium -and $ChromiumPath){
        Start-Process -FilePath $ChromiumPath -ArgumentList (@($flags + @($url)))
        return
    }
    if($ChromiumPath){ Start-Process -FilePath $ChromiumPath -ArgumentList (@($flags + @($url))); return }
    # fallback to Start-Process with url
    Start-Process $url
}

Open-InBrowser $TargetUrl
Write-Host ("Açıldı: {0}" -f $TargetUrl) -ForegroundColor Green

Write-Host "Sunucu çalışıyor. Kapatmak için Enter'a basın (Job durdurulacak)..." -ForegroundColor Yellow
[void](Read-Host)

# temizle
try{ Stop-Job -Name 'LiveServerJob' -ErrorAction SilentlyContinue; Remove-Job -Name 'LiveServerJob' -Force -ErrorAction SilentlyContinue; if(Test-Path -LiteralPath $StateFile){ Remove-Item -LiteralPath $StateFile -Force -ErrorAction SilentlyContinue } Write-Host 'HTTP server job durduruldu.' -ForegroundColor Cyan }catch{ Write-Warning "Job durdurulamadı: $_" }
Write-Host 'Çıkılıyor.' -ForegroundColor Cyan
