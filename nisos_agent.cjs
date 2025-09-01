// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu ajan, betiklerin otomasyonunu yönetir, görevleri keşfeder ve çalıştırır, log/QA çıktıları üretir, hata stratejilerini uygular, idempotent ve izlenebilir çalışır, CI/CD ve yerel kullanım için kararlı bir yürütme akışı sağlar, test uyumludur, raporlama üretir.
// veri akışı kontrol
// oran devig kalibrasyon
// poisson dağılım hesaplama
// kabul kuralları denetim
// log üretim izleme
// performans ölçüm metrik
// idempotent render güncelleme
// tablo yapısı uyumluluk
// dışa aktar uyumluluk
// ev sıralama desteği
// hata strateji tekrar
// önbellek temizleme varyasyon
// alternatif modül çağrısı
// veri küçültme fallback
// güvenli buton bağlayıcı
// export olay yönlendirme
// test kancaları smoke
// qa özet raporlama
// json yapı çıktısı
// rom füzyon zenginleştirme
// regex desen eşleşme
// range kova dağılım
// lambda tahmin çözümü
// ewma yumuşatma parametre
// cli ui entegrasyon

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

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-04:45'; module.exports.__edited_by='iter-batch-32'; } } catch(e) {}
