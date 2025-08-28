// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: security_check.js
// Konum: C:\codes\bahis\yedek\scripts\security_check.js
#!/usr/bin/env node
// Basit güvenlik taraması: şüpheli anahtar kelimeleri arar ve raporlar.
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const suspicious = [/eval\(/i, /Function\(/, /child_process/, /spawn\(/, /exec\(/];
let findings = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir)) {
    if (entry.startsWith('.') || entry === 'node_modules' || entry === '.git') continue;
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (/\.(js|html|css)$/i.test(entry)) {
      const txt = fs.readFileSync(full, 'utf8');
      suspicious.forEach((re) => {
        if (re.test(txt)) {
          findings++;
          console.log(`⚠️  ${re} bulundu: ${full}`);
        }
      });
    }
  }
}

walk(root);
console.log(findings ? `❗Bulgu sayısı: ${findings}` : '✅ Şüpheli bir ifade bulunmadı');
// soft-fail: her durumda 0 ile çık
process.exit(0);
