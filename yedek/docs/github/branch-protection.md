<!--
Telif Hakkı © 2025 Salih Çelebi
Ticari kullanım yasaktır.
Dosya: branch-protection.md
Konum: C:\codes\bahis\yedek\docs\github\branch-protection.md
-->
# Branch Protection — Önerilen Ayarlar

GitHub repo Settings > Branches > Branch protection rules:

1. Add rule: main
2. Require a pull request before merging
   - Require approvals: 1 (veya ekip politikasına göre 2)
   - Dismiss stale pull request approvals when new commits are pushed (opsiyonel)
3. Require status checks to pass before merging
   - CI (name: CI) iş akışı seçilir
   - Require branches to be up to date before merging (opsiyonel)
4. Require conversation resolution before merging (opsiyonel, önerilir)
5. Include administrators (isteğe bağlı, önerilir)

Ek notlar:
- Protected branch: main üzerinde doğrudan push yasak.
- Merge yöntemi: Squash & merge önerilir (tarihi temiz tutar).
- Release branch’leri için ayrı koruma kuralı tanımlanabilir.
