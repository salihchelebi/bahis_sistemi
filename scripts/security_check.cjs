#!/usr/bin/env node
// Basit güvenlik taraması: şüpheli anahtar kelimeleri arar ve raporlar. (CommonJS)
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const suspicious = [/eval\(/i, /Function\(/, /child_process/, /spawn\(/, /exec\(/];
let findings = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir)) {
    if (entry.startsWith('.') || entry === 'node_modules' || entry === '.git' || entry === 'yedek' || entry === 'scripts') continue;
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (/\.(js|mjs|cjs|html|css)$/i.test(entry)) {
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
process.exit(0);
