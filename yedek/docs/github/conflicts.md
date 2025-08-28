<!--
Telif Hakkı © 2025 Salih Çelebi
Ticari kullanım yasaktır.
Dosya: conflicts.md
Konum: C:\codes\bahis\yedek\docs\github\conflicts.md
-->
# T5 — Cross-Branch ve Conflict Çözümü

## Neden olur?
İki branch aynı satırları değiştirirse merge sırasında conflict oluşur.

## VS Code ile çözüm
1. Git panelinde veya PR görüntüsünde conflict dosyaları listelenir.
2. Dosyayı açın; HEAD (sizin) ve Incoming (diğer) blokları görünür.
3. "Accept Current/Incoming/Both" seçeneklerinden uygun olanı seçin.
4. Dosyayı kaydedin, test edin, commit edin.
5. Merge'i tamamlayın. Gerekirse yeniden review alın.

## İpuçları
- main'i sık sık kendi branch'inize merge/rebase edin.
- Büyük PR yerine küçük ve sık PR açın.
- Otomatik formatter kullanın (prettier, eslint, editorconfig).
