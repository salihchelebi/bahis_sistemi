#!/usr/bin/env node
// VS Code .vscode/task.json içindeki görevleri sırasıyla çalıştırır (onaysız). Backup Files atlanır.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const root = process.cwd();
const tasksPath = path.join(root, '.vscode', 'task.json');
if (!fs.existsSync(tasksPath)) {
  console.error('❌ .vscode/task.json bulunamadı');
  process.exit(1);
}
const raw = fs.readFileSync(tasksPath, 'utf8');
let cfg;
try { cfg = JSON.parse(raw); } catch (e) { console.error('❌ task.json JSON parse hatası:', e.message); process.exit(1); }
if (!cfg.tasks || !Array.isArray(cfg.tasks)) { console.error('❌ task.json içinde tasks yok'); process.exit(1); }

const label = process.argv[2] || 'Nightly Run';
const findTask = (name) => cfg.tasks.find(t => t.label === name);
const nightly = findTask(label);
if (!nightly) { console.error('❌ Görev bulunamadı:', label); process.exit(1); }

const queue = Array.isArray(nightly.dependsOn) ? nightly.dependsOn.slice() : [];
const skipLabels = new Set(['Backup Files']);

function runCommand(cmd, name) {
  console.log('▶️', 'Çalıştırılıyor:', name);
  const r = cp.spawnSync('pwsh', ['-NoLogo', '-NoProfile', '-Command', cmd], {
    stdio: 'inherit',
    cwd: root,
    shell: false,
    windowsHide: true,
  });
  if (typeof r.status === 'number' && r.status !== 0) {
    console.warn('⚠️ Uyarı:', name, 'çıkış kodu', r.status);
  } else {
    console.log('✅ Başarılı:', name);
  }
}

for (const name of queue) {
  if (skipLabels.has(name)) { console.log('ℹ️ Atlanıyor (skip):', name); continue; }
  const t = findTask(name);
  if (!t) { console.warn('⚠️ Görev bulunamadı, atlanıyor:', name); continue; }
  if (!t.command) { console.warn('⚠️ Komut yok, atlanıyor:', name); continue; }
  runCommand(t.command, name);
}

console.log('🏁', label, 'TAMAMLANDI');
process.exit(0);
