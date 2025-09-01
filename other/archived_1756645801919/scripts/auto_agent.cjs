#!/usr/bin/env node
// Auto Agent: .vscode/task.json 'Nightly Run' zincirini onaysız, tekrar denemeli ve raporlu çalıştırır.
// - Her görev en fazla 5 deneme (bir turda); sonra sıradakine geçer.
// - Turlar biter, başarısız kalanlar için yeniden denenir.
// - MaxTur: 5 (sonsuz döngüyü önlemek için). Tüm süreç sonunda rapor üretir.

const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const root = process.cwd();
const tasksPath = path.join(root, '.vscode', 'task.json');
if (!fs.existsSync(tasksPath)) {
  console.error('❌ .vscode/task.json bulunamadı');
  process.exit(1);
}

let cfg;
try {
  cfg = JSON.parse(fs.readFileSync(tasksPath, 'utf8'));
} catch (e) {
  console.error('❌ task.json JSON parse hatası:', e.message);
  process.exit(1);
}

if (!cfg.tasks || !Array.isArray(cfg.tasks)) {
  console.error('❌ task.json içinde tasks yok');
  process.exit(1);
}

const findTask = (label) => cfg.tasks.find((t) => t.label === label);
const chain = findTask('Nightly Run');
if (!chain || !Array.isArray(chain.dependsOn)) {
  console.error('❌ Nightly Run dependsOn bulunamadı');
  process.exit(1);
}

const skip = new Set(['Backup Files']);
const ordered = chain.dependsOn.filter((l) => !skip.has(l));

const state = new Map();
for (const label of ordered) state.set(label, { success: false, attempts: 0, logs: [] });

const MaxTriesPerVisit = 5;
const MaxCycles = 5;

function runCommand(rawCmd, label) {
  // Node komutlarının sonuna --noConfirm ekleyelim; git vb. komutları bozmayalım
  const cmd = rawCmd.trim().startsWith('node ')
    ? rawCmd.trim() + ' --noConfirm'
    : rawCmd.trim();
  console.log('▶️', 'Çalıştırılıyor:', label);
  const r = cp.spawnSync('pwsh', ['-NoLogo', '-NoProfile', '-Command', cmd], {
    stdio: 'inherit',
    cwd: root,
    shell: false,
    windowsHide: true,
  });
  const code = typeof r.status === 'number' ? r.status : 1;
  if (code !== 0) console.warn('⚠️', label, 'çıkış kodu', code);
  return code === 0;
}

let cycle = 0;
while (cycle < MaxCycles) {
  cycle += 1;
  console.log(`🔁 Tur ${cycle}/${MaxCycles} başlıyor...`);
  let progress = false;

  for (const label of ordered) {
    const t = findTask(label);
    const s = state.get(label);
    if (!t || !t.command) {
      console.log('ℹ️ Atlanıyor (tanımsız):', label);
      s.success = true;
      continue;
    }
    if (s.success) continue;

    let triesThisVisit = 0;
    while (triesThisVisit < MaxTriesPerVisit && !s.success) {
      triesThisVisit += 1;
      s.attempts += 1;
      const ok = runCommand(t.command, label);
      s.logs.push({ cycle, attempt: s.attempts, ok, ts: new Date().toISOString() });
      if (ok) {
        s.success = true;
        progress = true;
      }
    }
    if (!s.success) {
      console.log('⏭️', label, 'bu turda 5 deneme yapıldı, sıradakine geçiliyor.');
    }
  }

  const allDone = [...state.values()].every((s) => s.success);
  if (allDone) {
    console.log('🎉 Tüm görevler başarıyla tamamlandı.');
    break;
  }
  if (!progress) {
    console.warn('⚠️ Bu turda ilerleme sağlanamadı, döngü sonlandırılıyor.');
    break;
  }
}

// Rapor yaz
const report = {
  startedAt: new Date().toISOString(),
  cycles: cycle,
  tasks: ordered.map((label) => ({ label, ...state.get(label) })),
};
const outDir = path.join(root, 'artifacts', 'logs');
fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
fs.writeFileSync(path.join(outDir, `auto-agent-report-${stamp}.json`), JSON.stringify(report, null, 2));
fs.writeFileSync(
  path.join(outDir, `auto-agent-report-${stamp}.txt`),
  report.tasks
    .map((t) => `- ${t.label}: success=${t.success} attempts=${t.attempts}`)
    .join('\n') + `\ncycles=${report.cycles}\n`
);

// Çıkış kodu: bir tane bile başarısız varsa 1
const exitCode = [...state.values()].some((s) => !s.success) ? 1 : 0;
process.exit(exitCode);
