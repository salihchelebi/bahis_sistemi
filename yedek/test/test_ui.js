// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: test_ui.js
// Konum: C:\codes\bahis\yedek\test\test_ui.js
#!/usr/bin/env node
// UI smoke test: Temel dosyalar ve beklenen metinlerin varlığını doğrular.
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const htmlPath = path.join(root, 'ui.html');
if (!fs.existsSync(htmlPath)) {
  console.error('❌ ui.html yok');
  process.exit(1);
}
const html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.existsSync(path.join(root, 'ui.css'));
const js = fs.existsSync(path.join(root, 'js', 'ui.js'));

const hasTable = /<table[^>]*id=["']resultsTable["'][^>]*>/i.test(html);
const hasCards = /id=["']cardsContainer["']/.test(html);

if (!css || !js || !hasTable || !hasCards) {
  console.error('❌ UI smoke başarısız', { css, js, hasTable, hasCards });
  process.exit(1);
}
console.log('✅ UI smoke geçti');
process.exit(0);
