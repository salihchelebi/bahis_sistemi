# Telif Hakkı © 2025 Salih Çelebi
# Ticari kullanım yasaktır.
# Proje canlı önizleme sunucusu (Python http.server) + tarayıcı açılışı

param(
	[int]$Port = 8080,
	[string]$Root = "C:\codes\bahis",
	[switch]$Edge,
	[switch]$Chrome,
	[switch]$Default,
	[int]$MaxPortProbe = 20,
	[switch]$Auto
)

$ErrorActionPreference = "Stop"

# Yollar ve loglar
$ChromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$EdgePath   = "$env:ProgramFiles (x86)\Microsoft\Edge\Application\msedge.exe"
$LogDir = Join-Path $Root ".vscode\logs"
$RunLogsDir = Join-Path $Root "logs"
$ts = Get-Date -Format "yyyyMMdd-HHmmss"
$LogFile = Join-Path $LogDir "live-server-$ts.log"
$StateFile = Join-Path $LogDir "live-server-last.json"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
New-Item -ItemType Directory -Force -Path $RunLogsDir | Out-Null

Write-Host "=== Live Server Başlatılıyor ===" -ForegroundColor Cyan
Write-Host "Root      : $Root"
Write-Host "Port      : $Port"
Write-Host "Log       : $LogFile"
Add-Content -Path $LogFile -Value ("[{0}] Boot" -f (Get-Date))

# Ortam değişkenleri (AUTO akışı)
if($Auto){
	$env:BH_AUTO = '1'
	$env:BH_SAMPLEDATA = '1'
}

# Python komutu bulun
$PyCandidates = @('py','python','python3')
$PyCmd = $null
foreach($c in $PyCandidates){
	$found = Get-Command $c -ErrorAction SilentlyContinue
	if($found){ $PyCmd = $found; break }
}
if(-not $PyCmd){ throw "Python bulunamadı. https://www.python.org/" }
$PyPath = $PyCmd.Path; if([string]::IsNullOrEmpty($PyPath)) { $PyPath = $PyCmd.Source }
if([string]::IsNullOrEmpty($PyPath)) { throw "Python executable path alınamadı" }

if(-not (Test-Path -LiteralPath $Root)){ throw "Sunucu dizini bulunamadı: $Root" }

# Yalnız bu sayfa hedeflenir
$PageRel = 'futbol\ui.html'
$FullPagePath = Join-Path $Root $PageRel
if(-not (Test-Path -LiteralPath $FullPagePath)){ throw "Sayfa bulunamadı: $FullPagePath" }
Write-Host ("Seçilen sayfa (sabit): {0}" -f $PageRel) -ForegroundColor Yellow

# Yardımcılar
function Test-PortFree([int]$p){
	try {
		$client = New-Object System.Net.Sockets.TcpClient
		$iar = $client.BeginConnect('127.0.0.1', $p, $null, $null)
		$ok = $iar.AsyncWaitHandle.WaitOne(150)
		if($ok){ $client.EndConnect($iar); $client.Close(); return $false } # bağlı → dolu
		$client.Close(); return $true
	} catch { return $true }
}
function Stop-PortByScan([int]$p){
	try{
		$procs = @(Get-NetTCPConnection -State Listen -LocalPort $p -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique)
		foreach($pid in $procs){ try{ Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue }catch{} }
	}catch{}
}
function Stop-ExistingLiveServer([int]$defaultPort, [string]$statePath){
	try{
		# Bilinen job adlarını kapat
		Get-Job -Name 'LiveServerJob' -ErrorAction SilentlyContinue | ForEach-Object {
			try{ Stop-Job $_ -Force -ErrorAction SilentlyContinue }catch{}
			try{ Remove-Job $_ -Force -ErrorAction SilentlyContinue }catch{}
		}
		Get-Job -Name 'LiveServerControl' -ErrorAction SilentlyContinue | ForEach-Object {
			try{ Stop-Job $_ -Force -ErrorAction SilentlyContinue }catch{}
			try{ Remove-Job $_ -Force -ErrorAction SilentlyContinue }catch{}
		}
		# State dosyasından portu kapat
		if(Test-Path -LiteralPath $statePath){
			try{
				$st = Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json
				if($st.Port){ Stop-PortByScan ([int]$st.Port) }
			}catch{}
			try{ Remove-Item -LiteralPath $statePath -Force -ErrorAction SilentlyContinue }catch{}
		}
		# Güvenlik için parametre portu da kapatmayı dene
		if($defaultPort){ Stop-PortByScan $defaultPort }
	} catch {}
}

# Eski oturumu sonlandır (Ctrl+C etkisi)
Stop-ExistingLiveServer -defaultPort $Port -statePath $StateFile

# Port seçimi
$basePort = $Port
if(-not (Test-PortFree $Port)){
	for($i=1; $i -le $MaxPortProbe; $i++){
		if(Test-PortFree ($basePort+$i)){ $Port = $basePort+$i; break }
	}
}
Write-Host ("Port seçildi: {0}" -f $Port) -ForegroundColor Yellow

# Query string ve URL
$epoch = [int][double]::Parse((Get-Date -UFormat %s))
$q = @{}
if($Auto){ $q.auto='1'; $q.selectMarkets='all'; $q.clickInject='1'; $q.injectSample='1'; $q.v=$epoch; $q.name='TP-auto'; $q.report='1' } else { $q.injectSample='1'; $q.clickInject='1'; $q.selectMarkets='all' }
$qs = ($q.GetEnumerator() | ForEach-Object { "{0}={1}" -f [uri]::EscapeDataString($_.Key), [uri]::EscapeDataString([string]$_.Value) }) -join '&'
$TargetUrl = "http://localhost:{0}/{1}?{2}" -f $Port, ($PageRel -replace '\\','/'), $qs
Write-Host ("URL       : {0}" -f $TargetUrl) -ForegroundColor Cyan

# http.server başlat (background job)
try{
	Write-Host "HTTP server: $Root üzerinde çalıştırılıyor…" -ForegroundColor Green
	Add-Content -Path $LogFile -Value ("[{0}] Start http.server" -f (Get-Date))
	$job = Start-Job -Name 'LiveServerJob' -ScriptBlock {
		param($p, $dir, $python, $log)
		try{
			# Kökten servis (chdir yok, --directory var)
			& $python -m http.server $p --directory $dir *>&1 | Tee-Object -FilePath $log
		}catch{
			Write-Error $_
			exit 9
		}
	} -ArgumentList $Port, $Root, $PyPath, $LogFile

	Start-Sleep -Milliseconds 800
	if($job.State -ne 'Running'){ throw "HTTP server job çalışmıyor (State=$($job.State))" }
	Write-Host ("HTTP server RUNNING: http://localhost:{0}/" -f $Port) -ForegroundColor Green
	Write-Host ("JobId={0} State={1}" -f $job.Id, $job.State) -ForegroundColor Cyan

	# State kaydı
	try{ @{ Port=$Port; Root=$Root; JobId=$job.Id; Started=(Get-Date).ToString('s') } | ConvertTo-Json | Set-Content -LiteralPath $StateFile -Encoding UTF8 }catch{}
} catch {
	Write-Error "HTTP sunucusu başlatılamadı: $_"
	exit 3
}

# 200 OK bekle (max 10 sn)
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

# === KONTROL DİNLİYİCİ (8099) — stop/start/restart ===
try {
	$ControlPort = 8099
	Write-Host "Kontrol dinleyicisi açılıyor: http://localhost:$ControlPort/_control?cmd=..." -ForegroundColor Cyan
	$ctlJob = Start-Job -Name 'LiveServerControl' -ScriptBlock {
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
					$name = $req.QueryString['name']; if([string]::IsNullOrWhiteSpace($name)){ $name = 'auto' }
					$okq = $req.QueryString['ok']; $okb = ($okq -eq '1' -or $okq -eq 'true')
					$msg = $req.QueryString['msg']
					$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
					$file = Join-Path $using:RunLogsDir ("auto-{0}-{1}.log" -f $name, $stamp)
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

			$cmd = $req.QueryString['cmd']; $p = [int]$req.QueryString['port']; if(-not $p) { $p = 8080 }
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

Write-Host "Sunucu çalışıyor. Kapatmak için Enter'a basın (Job durdurulacak)..." -ForegroundColor Yellow
[void](Read-Host)

# Job’ı kapat ve state temizle
try{
	Stop-Job -Name 'LiveServerJob' -ErrorAction SilentlyContinue
	Remove-Job -Name 'LiveServerJob' -Force -ErrorAction SilentlyContinue
	Stop-Job -Name 'LiveServerControl' -ErrorAction SilentlyContinue
	Remove-Job -Name 'LiveServerControl' -Force -ErrorAction SilentlyContinue
	if(Test-Path -LiteralPath $StateFile){ Remove-Item -LiteralPath $StateFile -Force -ErrorAction SilentlyContinue }
	Write-Host "HTTP server job durduruldu." -ForegroundColor Cyan
}catch{
	Write-Warning "Job durdurulamadı: $_"
}
Write-Host "Çıkılıyor." -ForegroundColor Cyan
	Write-Warning "Job durdurulamadı: $_"

Write-Host "Çıkılıyor." -ForegroundColor Cyan
Write-Host "Çıkılıyor." -ForegroundColor Cyan
