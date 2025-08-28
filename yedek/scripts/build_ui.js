// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: build_ui.js
// Konum: C:\codes\bahis\yedek\scripts\build_ui.js
#!/usr/bin/env node
// Basit build: ui.html var mı ve temel başlıklar mevcut mu kontrol eder, log yazar.
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const uiPath = path.join(root, 'ui.html');
if (!fs.existsSync(uiPath)) {
  console.error('❌ ui.html bulunamadı:', uiPath);
  process.exit(1);
}
const html = fs.readFileSync(uiPath, 'utf8');
const ok = /ANA BAHİS İSMİ|Bahis Analiz Paneli|resultsTable/i.test(html);
console.log('🛠  ui.html kontrol:', ok ? 'OK' : 'ZAYIF');
console.log('📄 Dosya:', uiPath);
process.exit(0);
