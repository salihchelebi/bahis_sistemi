# Telif Hakkı © 2025 Salih Çelebi
# Ticari kullanım yasaktır.
# UIS canlı önizleme sunucusu (Python http.server) + tarayıcı açılışı
# Amaç: uis.html’i ui.html ile aynı şablonda, tek pazar görünümlü sayfa olarak çalıştırmak.

param(
  [int]$Port = 8081,
  [string]$Root = "C:\codes\bahis",
  [string]$Page = "uis.html",
  [switch]$Edge,           # Edge ile aç
  [switch]$Chrome,         # Chrome ile aç
  [switch]$Default,        # Varsayılan tarayıcı
  [int]$MaxPortProbe = 20, # Port çakışma çözümü için en fazla deneme
  [switch]$Auto            # Otomatik akış query parametreleri
)

$ErrorActionPreference = "Stop"

# Yollar ve loglar
$TargetUrl = "http://localhost:{0}/{1}" -f $Port, $Page
$ChromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$EdgePath   = "$env:ProgramFiles (x86)\Microsoft\Edge\Application\msedge.exe"
$LogDir     = Join-Path $Root ".vscode\logs"
$RunLogsDir = Join-Path $Root "logs"
$ts         = Get-Date -Format "yyyyMMdd-HHmmss"
$LogFile    = Join-Path $LogDir "live-uis-server-$ts.log"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
New-Item -ItemType Directory -Force -Path $RunLogsDir | Out-Null

Write-Host "=== UIS Live Server Başlatılıyor ===" -ForegroundColor Cyan
Write-Host "Root      : $Root"
Write-Host "Port      : $Port"
Write-Host "Sayfa     : $Page"
Write-Host "Log       : $LogFile"
Add-Content -Path $LogFile -Value ("[{0}] Boot" -f (Get-Date))

# AUTO akışı için ortam değişkenleri
if($Auto){
  $env:BH_AUTO = '1'
  $env:BH_SAMPLEDATA = '1'
}

# Python komutu bulun
$PyCandidates = @('py','python','python3')
$PyCmd = $null
foreach($c in $PyCandidates){ $found = Get-Command $c -ErrorAction SilentlyContinue; if($found){ $PyCmd = $found; break } }
if(-not $PyCmd){ throw "Python bulunamadı. https://www.python.org/" }

if(-not (Test-Path $Root)){ throw "Sunucu dizini bulunamadı: $Root" }

# Port çakışma çözümü
function Test-PortFree([int]$p){
  try {
    $client = New-Object System.Net.Sockets.TcpClient
    $iar = $client.BeginConnect('127.0.0.1', $p, $null, $null)
    $ok = $iar.AsyncWaitHandle.WaitOne(150)
    if($ok){ $client.EndConnect($iar); $client.Close(); return $false }
    $client.Close(); return $true
  } catch { return $true }
}
$basePort = $Port
if(-not (Test-PortFree $Port)){
  for($i=1; $i -le $MaxPortProbe; $i++){
    if(Test-PortFree ($basePort+$i)){ $Port = $basePort+$i; break }
  }
}

# Query parametreleri
$epoch = [int][double]::Parse((Get-Date -UFormat %s))
$q = @{}
if($Auto){ $q.auto='1'; $q.selectMarkets='HWBH'; $q.injectSample='1'; $q.v=$epoch; $q.name='UIS-auto'; $q.report='1' } else { $q.injectSample='1'; $q.selectMarkets='HWBH' }
$qs = ($q.GetEnumerator() | ForEach-Object { "{0}={1}" -f [uri]::EscapeDataString($_.Key), [uri]::EscapeDataString([string]$_.Value) }) -join '&'
$TargetUrl = "http://localhost:{0}/{1}?{2}" -f $Port, $Page, $qs
Write-Host ("Port seçildi: {0}" -f $Port) -ForegroundColor Yellow

# Python yolu
$PyPath = $PyCmd.Path; if([string]::IsNullOrEmpty($PyPath)) { $PyPath = $PyCmd.Source }
if([string]::IsNullOrEmpty($PyPath)) { throw "Python executable path alınamadı" }

# http.server başlat (background job)
try{
  Write-Host "HTTP server: $Root üzerinde çalıştırılıyor…" -ForegroundColor Green
  Add-Content -Path $LogFile -Value ("[{0}] Start http.server" -f (Get-Date))
  $job = Start-Job -ScriptBlock {
    param($p, $dir, $python, $log)
    try {
      & $python -m http.server $p --directory $dir *>&1 | Tee-Object -FilePath $log
    } catch {
      Write-Error $_
      exit 9
    }
  } -ArgumentList $Port, $Root, $PyPath, $LogFile

  Start-Sleep -Milliseconds 800
  if($job.State -ne 'Running'){ throw "HTTP server job çalışmıyor (State=$($job.State))" }
  Write-Host ("HTTP server RUNNING: http://localhost:{0}/" -f $Port) -ForegroundColor Green
  Write-Host ("JobId={0} State={1}" -f $job.Id, $job.State) -ForegroundColor Cyan
} catch {
  Write-Error "HTTP sunucusu başlatılamadı: $_"
  exit 3
}

# 200 OK bekle (max ~10 sn)
$ok=$false
for($i=0;$i -lt 20;$i++){
  try{
    Invoke-WebRequest -UseBasicParsing -TimeoutSec 1 $TargetUrl | Out-Null
    $ok=$true; break
  }catch{ Start-Sleep -Milliseconds 500 }
}
if(-not $ok){ Write-Warning "UI hazır değil gibi; yine de tarayıcı açılacak: $TargetUrl" }

# Tarayıcı seçimi
function Open-InBrowser([string]$url){
  if($Chrome){ if(Test-Path $ChromePath){ Start-Process -FilePath $ChromePath -ArgumentList '--new-tab', $url; return } }
  if($Edge){   if(Test-Path $EdgePath){   Start-Process -FilePath $EdgePath   -ArgumentList '--new-tab', $url; return } }
  if(Test-Path $ChromePath){ Start-Process -FilePath $ChromePath -ArgumentList '--new-tab', $url; return }
  if(Test-Path $EdgePath){   Start-Process -FilePath $EdgePath   -ArgumentList '--new-tab', $url; return }
  Start-Process $url
}
Open-InBrowser $TargetUrl
Write-Host ("Açıldı: {0}" -f $TargetUrl) -ForegroundColor Green

# === KONTROL DİNLİYİCİ (8098) — stop/start/restart + /_report ===
try {
  $ControlPort = 8098
  Write-Host "Kontrol dinleyicisi açılıyor: http://localhost:$ControlPort/_control?cmd=..." -ForegroundColor Cyan
  $ctlJob = Start-Job -Name 'UIServerControl' -ScriptBlock {
    param($controlPort, $root, $pythonExe)
    Add-Type -AssemblyName System.Net.HttpListener
    $listener = New-Object System.Net.HttpListener
    $prefix = "http://localhost:$controlPort/"
    $listener.Prefixes.Add($prefix)
    $listener.Start()
    Write-Host "Control listener aktif: $prefix" -ForegroundColor Green

    function Stop-PortProc([int]$p){
      try{
        $procs = @(Get-NetTCPConnection -State Listen -LocalPort $p -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique)
        foreach($procId in $procs){ try{ Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue }catch{} }
      }catch{}
    }
    function Start-PythonServer([int]$p, [string]$dir, [string]$py){
      try{
        if([string]::IsNullOrWhiteSpace($py)) { $py = 'python' }
        Start-Process -FilePath $py -ArgumentList @('-m','http.server', $p, '--directory', $dir) -WindowStyle Hidden | Out-Null
        return $true
      }catch{ return $false }
    }

    while($listener.IsListening){
      try { $ctx = $listener.GetContext() } catch { break }
      $req = $ctx.Request; $res = $ctx.Response
      $path = $req.Url.AbsolutePath

      if($path -eq "/_report"){
        try{
          $name = $req.QueryString['name']; if([string]::IsNullOrWhiteSpace($name)){ $name = 'uis' }
          $okq = $req.QueryString['ok']; $okb = ($okq -eq '1' -or $okq -eq 'true')
          $msg = $req.QueryString['msg']
          $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
          $file = Join-Path $using:RunLogsDir ("uis-{0}-{1}.log" -f $name, $stamp)
          $line = "[{0}] name={1} ok={2} msg={3}" -f (Get-Date), $name, ($okb ? 'true':'false'), $msg
          Add-Content -Path $file -Value $line
          $payload = "{""ok"":true,""name"":""$name""}"
          $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
          $res.StatusCode = 200
          $res.OutputStream.Write($bytes, 0, $bytes.Length)
          $res.Close()
          continue
        } catch {
          try{ $res.StatusCode = 500; $res.Close() }catch{}
          continue
        }
      }

      $cmd = $req.QueryString['cmd']; $p = [int]$req.QueryString['port']; if(-not $p) { $p = 8081 }
      $ok = $true
      switch -Regex ($cmd) {
        '^stop$'     { Stop-PortProc $p | Out-Null }
        '^start$'    { $ok = Start-PythonServer $p $root $pythonExe }
        '^restart$'  { Stop-PortProc $p | Out-Null; Start-Sleep -Milliseconds 200; $ok = Start-PythonServer $p $root $pythonExe }
        default      { $ok = $false }
      }
      $bytes = [System.Text.Encoding]::UTF8.GetBytes(("{""ok"":{0},""cmd"":""{1}"",""port"":{2}}" -f ($ok.ToString().ToLower()), $cmd, $p))
      $res.StatusCode = 200
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
      $res.Close()
    }
    $listener.Stop()
  } -ArgumentList $ControlPort, $Root, $PyPath
} catch {
  Write-Warning "Kontrol dinleyicisi başlatılamadı: $_"
}

Write-Host "UIS sunucu çalışıyor. Kapatmak için Enter'a basın (Job durdurulacak)..." -ForegroundColor Yellow
[void](Read-Host)

# Job’ı kapat
try{
  Stop-Job -Job $job -ErrorAction SilentlyContinue
  Remove-Job -Job $job -Force -ErrorAction SilentlyContinue
  Write-Host "HTTP server job durduruldu." -ForegroundColor Cyan
}catch{
  Write-Warning "Job durdurulamadı: $_"
}
Write-Host "Çıkılıyor." -ForegroundColor Cyan
