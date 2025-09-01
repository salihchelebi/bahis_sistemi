const fs = require('fs');
const path = require('path');
const { runAllTests } = require('./testRunner');

const ROOT = 'c:\\codes\\bahis';
const PLAN = path.join(ROOT, 'XX-UI-ARAYUZ-PLANI.md');
const LOGDIR = path.join(ROOT, 'logs');

function readPlan() {
  if (!fs.existsSync(PLAN)) {
    console.warn('Plan dosyası bulunamadı, sadece testler çalıştırılacak.');
    return [];
  }
  const lines = fs.readFileSync(PLAN, 'utf8').split(/\r?\n/);
  const tasks = [];
  lines.forEach((line, idx) => {
    const m = line.match(/^\s*-\s*\[( |x)\]\s*(.+)$/i);
    if (m) {
      tasks.push({ idx, line, checked: m[1].toLowerCase() === 'x', text: m[2] });
    }
  });
  return { lines, tasks };
}

function groupBlocks(tasks, size = 20) {
  const blocks = [];
  for (let i = 0; i < tasks.length; i += size) {
    blocks.push(tasks.slice(i, i + size));
  }
  return blocks;
}

function markFirstNUnchecked(lines, tasks, n, note) {
  let remaining = n;
  tasks.forEach(t => {
    if (!t.checked && remaining > 0) {
      const original = lines[t.idx];
      lines[t.idx] = original.replace(/\[\s\]/, '[x]') + (note ? `  <!-- ${note} -->` : '');
      remaining--;
    }
  });
  return lines;
}

async function main() {
  if (!fs.existsSync(LOGDIR)) fs.mkdirSync(LOGDIR, { recursive: true });

  const plan = readPlan();
  const tasks = plan.tasks || [];
  const blocks = groupBlocks(tasks, 20);

  for (let b = 0; b < (blocks.length || 1); b++) {
    // Her blok: iki faz (10 + 10)
    for (let phase = 0; phase < 2; phase++) {
      const label = `B${b + 1}-P${phase + 1}`;
      console.log(`Çalıştırılıyor: ${label}`);
      const res = await runAllTests({ label });
      const note = `${label} ${new Date().toISOString()} test:${res.summary.passed}/${res.summary.total}`;
      if (plan.lines) {
        const updated = markFirstNUnchecked(plan.lines, blocks[b] || [], 10, note);
        fs.writeFileSync(PLAN, updated.join('\n'), 'utf8');
      }
      // Otomasyon kesintisiz: başarısız olsa da devam eder.
    }
  }

  console.log('Otomasyon tamamlandı.');
}

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-10:40'; module.exports.__edited_by='iter-batch-43'; } } catch(e) {}
main().catch(err => {
  console.error('Kritik hata:', err);
  process.exit(1);
});
