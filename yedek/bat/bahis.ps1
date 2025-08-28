# Telif Hakkı © 2025 Salih Çelebi
# Ticari kullanım yasaktır.
# Dosya: bahis.ps1
# Konum: C:\codes\bahis\yedek\bat\bahis.ps1
# bahis.ps1
# Bu betik, Google Chrome kullanarak belirtilen bahis.html dosyasını açar.

# Google Chrome uygulama yolu
$chromePath = 'C:\Program Files\Google\Chrome\Application\chrome.exe'

# 'bahis.html' için dosya yolu (dosya sistem yolu)
$localPath = 'C:\codes\bahis\futbol\efutbol.html'

# 'bahis.html' dosyasının varlığını kontrol et (dosya sistemi yolu kullan)
if (-not (Test-Path $localPath -PathType Leaf)) {
    Write-Error "Hata: $localPath bulunamadı. Lütfen doğru dizini kontrol edin."
    exit 1
}

# Chrome'un varlığını kontrol et
if (-not (Test-Path $chromePath -PathType Leaf)) {
    Write-Error "Hata: Google Chrome bulunamadı: $chromePath"
    Write-Output "Lütfen Chrome yolu için betikte güncelleme yapın." 
    exit 2
}

# file URI oluştur (tarayıcıya verilecek)
$fileUri = 'file:///' + (Resolve-Path $localPath).Path.Replace('\','/')

# Mevcut Chrome örneğinde yeni sekme açma komutu
Start-Process -FilePath $chromePath -ArgumentList '--new-tab', $fileUri

# Başarılı bir şekilde işlemi tamamladığını bildir
Write-Output "Chrome'da yeni sekme açıldı: $fileUri"
