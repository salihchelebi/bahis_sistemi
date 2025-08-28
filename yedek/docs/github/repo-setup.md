<!--
Telif Hakkı © 2025 Salih Çelebi
Ticari kullanım yasaktır.
Dosya: repo-setup.md
Konum: C:\codes\bahis\yedek\docs\github\repo-setup.md
-->
# T1 — Ana Repo ve Main Branch Kurulumu

Bu adımlar, acemi dostu bir şekilde ana repo ve main branch kurmak içindir.

1. GitHub'da yeni repo oluşturun (ör: bahis-sistemi). Varsayılan branch: main.
2. VS Code veya terminal ile clonelayın:
   - HTTPS: git clone https://github.com/<kullanici>/bahis-sistemi.git
   - SSH: git clone git@github.com:<kullanici>/bahis-sistemi.git
3. Çalışma alanını açın (repo kökü). VS Code Git panelini tanır.
4. Klasör düzeni önerisi:
   - docs/github — dokümantasyon
   - .github/workflows — CI iş akışları
   - ps1 — yerel scriptler
5. Politika: main her zaman stabil kalır. Doğrudan main'e commit yapılmaz. Tüm geliştirme feature/fix branch'lerinde yapılır.
6. (İsteğe bağlı) GitHub Settings → Branches → Branch protection: main için PR zorunlu, review zorunlu, status checks (CI) zorunlu.
