<!--
Telif Hakkı © 2025 Salih Çelebi
Ticari kullanım yasaktır.
Dosya: hooks.md
Konum: C:\codes\bahis\yedek\docs\github\hooks.md
-->
# Git Hook'ları

Yerel pre-commit hook ile hızlı kalite kontrol yapılabilir.

## Örnek pre-commit (Linux/macOS)
.git/hooks/pre-commit içine çalıştırılabilir bir script ekleyin:

```
#!/bin/sh
# Basit örnek: sadece dosya isimlerini yazdır
echo "Pre-commit: dosyalar kontrol ediliyor"
```

Windows PowerShell için .git/hooks/pre-commit.sample üzerinden uyarlama yapabilirsiniz.
