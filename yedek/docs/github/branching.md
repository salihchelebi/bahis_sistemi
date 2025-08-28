<!--
Telif Hakkı © 2025 Salih Çelebi
Ticari kullanım yasaktır.
Dosya: branching.md
Konum: C:\codes\bahis\yedek\docs\github\branching.md
-->
# T2–T3 — Feature Branch, PR ve Merge Akışı

## Branch isimlendirme
- feature/<kısa-konum>
- fix/<hata-kodu-ya-da-kısa-aciklama>
- chore/<bakim>
- docs/<belge>

## Akış
1. main'den yeni branch: git switch -c feature-parse-mod
2. Küçük ve anlamlı commit'ler yazın (Conventional Commits önerilir: feat:, fix:, docs:, chore:).
3. Branch'i push edin: git push -u origin feature-parse-mod
4. GitHub'da Pull Request (PR) açın; şablon otomatik dolar.
5. Review → Gerekirse düzeltmeler → CI yeşil → Merge (prefer: Squash & merge).
6. Branch'i silin ve main'i yerelde güncelleyin: git switch main && git pull.

## PR iyi uygulamalar
- Açık başlık ve kısa özet.
- Değişiklik listesi ve etkiler.
- Test/görsel kanıt.
- Kapatılan issue referansı: Closes #<id>.
