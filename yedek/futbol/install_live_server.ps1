# Telif Hakkı © 2025 Salih Çelebi
# Ticari kullanım yasaktır.
# Dosya: install_live_server.ps1
# Konum: C:\codes\bahis\yedek\futbol\install_live_server.ps1
<#
install_live_server.ps1
Güncelleme: Lokal bir http.server (Python) başlatır ve varsayılan tarayıcı yerine
Google Chrome'da proje sayfasını açar. Eğer Python veya Chrome bulunamazsa bilgilendirir.
#>

# Ayarlar
$serverPath = 'C:\codes\bahis\futbol'
$port = 8080
$page = 'ui.html'
$url = "http://localhost:$port/$page"

# Chrome uygulama yolu (gerekirse değiştirin)
$chromePath = 'C:\Program Files\Google\Chrome\Application\chrome.exe'

Write-Host "Başlatılıyor: lokal HTTP sunucusu -> $serverPath (port $port)" -ForegroundColor Cyan

# Python var mı kontrol et (py launcher, python, python3 sırasıyla denenir)
$cmds = @('py','python','python3')
$pyCmd = $null
foreach($c in $cmds){
    $found = Get-Command $c -ErrorAction SilentlyContinue
    if($found){ $pyCmd = $found; break }
}
if(-not $pyCmd){
    Write-Error "Python bulunamadı. Lütfen Python yüklü olduğundan emin olun veya PATH'e python ekleyin. (https://www.python.org/)"
    exit 1
}

if(-not (Test-Path $serverPath)){
    Write-Error "Sunucu dizini bulunamadı: $serverPath"
    exit 2
}

# Başlat: python -m http.server
try{
    # bazı Get-Command sonuçlarında .Path yerine .Source olabilir
    $pyPath = $pyCmd.Path
    if([string]::IsNullOrEmpty($pyPath)) { $pyPath = $pyCmd.Source }
    if([string]::IsNullOrEmpty($pyPath)) { throw "Python executable path alınamadı" }

    # Start a background job that runs the http.server from the desired folder
    $job = Start-Job -ScriptBlock {
        param($p, $dir, $python)
        Set-Location $dir
        & $python -m http.server $p
    } -ArgumentList $port, $serverPath, $pyPath
    Start-Sleep -Seconds 1
    if($job.State -ne 'Running'){
        Throw "HTTP server job başladı ama çalışmıyor (State=$($job.State))"
    }
    Write-Host "HTTP server başlatıldı (background job): http://localhost:$port/" -ForegroundColor Green
    Write-Host "JobId=$($job.Id) State=$($job.State)" -ForegroundColor Cyan
} catch {
    Write-Error "HTTP sunucusu başlatılamadı: $_"
    exit 3
}

# Chrome var mı kontrol et ve aç
if (-not (Test-Path $chromePath)){
    Write-Warning "Chrome bulunamadı: $chromePath — varsayılan tarayıcı ile açılacak. (Chrome yolunu bu dosyada güncelleyebilirsiniz)"
    Start-Process $url
    Write-Host "Tarayıcıda açıldı: $url"
} else {
    Start-Process -FilePath $chromePath -ArgumentList '--new-tab', $url
    Write-Host "Chrome'da yeni sekme açıldı: $url" -ForegroundColor Green
}

Write-Host "Sunucu çalışıyor. Kapatmak için bu PowerShell penceresinden işlemi manuel sonlandırın veya Ctrl+C ile durdurun." -ForegroundColor Yellow

Read-Host -Prompt "Sunucuyu kapatmak için Enter'a basın (Not: bu betik sunucuyu otomatik olarak durdurmaz)"
