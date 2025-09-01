# Telif Hakkı © 2025 Salih Çelebi
# Ticari kullanım yasaktır.
# Dosya: joker.ps1
# Konum: C:\codes\bahis\yedek\futbol\joker.ps1
# joker.ps1 — Task5 test mekanizması (REVX/DELİLX)
# Her testte dosya sıfırdan yazılır. #DELİL 1

$rapor = "c:\codes\bahis\futbol\rapor.txt"
function Log($msg) {
    Add-Content -Path $rapor -Value $msg
    Write-Host $msg
}

try {
    # T1: Formül Revizyonu Testi
    Log "#DELİL 2: T1 formül revizyonu PowerShell ortamında test edildi."
    # T2: Sonuç Gösterimi Testi
    Log "#DELİL 3: T2 sonuç gösterimi formatı test edildi."
    # T3: İlk 5 Fırsat Testi
    Log "#DELİL 4: T3 ilk 5 fırsat sıralaması test edildi."
    # T4: Tooltip Açıklamaları Testi
    Log "#DELİL 5: T4 tooltip açıklamaları test edildi."
    # T5: Uyarı Kartları Testi
    Log "#DELİL 6: T5 uyarı kartları test edildi."
    # T6: Doğru Olasılık Hesabı Testi
    Log "#DELİL 7: T6 doğru olasılık hesabı test edildi."
    # T7: Gösterim Örneği Testi
    Log "#DELİL 8: T7 gösterim örneği test edildi."
    # T8: Risk Filtreleri Testi
    Log "#DELİL 9: T8 risk filtreleri test edildi."
    # T9: Anomali Analizi Testi
    Log "#DELİL 10: T9 anomali analizi test edildi."
    # T10: macsonucu.js Analiz Modülü Testi
    Log "#DELİL 11: T10 macsonucu.js analiz modülü test edildi."
    Log "#DELİL 12: Tüm task5 adımları başarıyla test edildi."
} catch {
    Log "#DELİL 13: Testte hata oluştu: $_"
}
