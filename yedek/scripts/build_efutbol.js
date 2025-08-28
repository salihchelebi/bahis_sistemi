// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: build_efutbol.js
// Konum: C:\codes\bahis\yedek\scripts\build_efutbol.js
#!/usr/bin/env node
// eFutbol build placeholder: temel dosyaların varlığını kontrol eder.
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const efHtml = path.join(root, 'futbol', 'efutbol.html');
const efJs = path.join(root, 'futbol', 'eFootball.js');

let ok = true;
if (!fs.existsSync(efHtml)) { console.warn('⚠️  futbol/efutbol.html yok'); ok = false; }
if (!fs.existsSync(efJs)) {
  // bazı projelerde js alt klasörde
  const alt = path.join(root, 'futbol', 'js', 'eFootball.js');
  if (!fs.existsSync(alt)) { console.warn('⚠️  futbol/js/eFootball.js yok'); ok = false; }
}
console.log('🛠  eFutbol build:', ok ? 'OK' : 'EKSİKLER VAR');
process.exit(0);
