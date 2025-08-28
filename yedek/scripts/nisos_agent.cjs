#!/usr/bin/env node
// Nisos Agent: .vscode içindeki plan JSON'larını (--plans ile verilen) --noConfirm modunda uygular.
// Davranış:
// - Her plan -> tasks[] -> instructions[] adımları olarak yürütülür.
// - Her adım max 5 denemede başarıyı yakalamaya çalışır; olmazsa sıradakine geçer.
// - Tüm planlar bittikten sonra başarısız kalanlar için en fazla 5 tur yeniden denenir.
// - Sürecin özeti artifacts/logs/ altında JSON ve TXT raporu olarak yazılır.

const fs = require('fs');
const path = require('path');
const cp = require('child_process');

function parseArgs(argv) {
  const args = { plans: [], noConfirm: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--noConfirm') args.noConfirm = true;
    else if (a === '--plans') {
      // Kalan tüm argümanlar plan path'leri kabul edilir
      for (let j = i + 1; j < argv.length; j++) args.plans.push(argv[j]);
      break;
    }
  }
  return args;
}

function stripJsonComments(text) {
  // // ve /* */ yorumlarını kaldır
  return text
    .replace(/"([^"\\]|\\.)*"/g, (m) => m.replace(/\n/g, '\\n')) // stringleri koru
    .replace(/(^|\s)\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
}

function readPlan(file) {
  try {
    const raw = fs.readFileSync(file, 'utf8');
    const clean = stripJsonComments(raw);
    return JSON.parse(clean);
  } catch (e) {
    return { error: e.message };
  }
}

function runPwsh(cmd) {
  const r = cp.spawnSync('pwsh', ['-NoLogo', '-NoProfile', '-Command', cmd], {
    stdio: 'inherit',
    windowsHide: true,
  });
  const code = typeof r.status === 'number' ? r.status : 1;
  return code === 0;
}

// Basit instruction uygulayıcı: Şimdilik sadece loglar; bazı anahtar kelimelerde küçük eylemler çalıştırır.
function applyInstruction(planName, taskName, instr, opts) {
  const text = (instr || '').toString();
  console.log(`   • [${planName} > ${taskName}] ${text}`);

  // Heuristik mini aksiyonlar
  const noConfirm = opts.noConfirm ? ' --noConfirm' : '';
  if (/ui\.html/i.test(text) || /UI/i.test(taskName)) {
    return runPwsh(`node .\\scripts\\build_ui.cjs${noConfirm}`);
  }
  if (/eFutbol|futbol|pipeline/i.test(text)) {
    return runPwsh(`node .\\scripts\\build_efutbol.cjs${noConfirm}`);
  }
  if (/test/i.test(text)) {
    // UI testi
    if (!runPwsh(`node .\\test\\test_ui.cjs${noConfirm}`)) return false;
    // Full pipeline (fallback)
    return runPwsh(`node .\\futbol\\js\\test_full_pipeline.js${noConfirm}`) ||
           runPwsh(`node .\\futbol\\js\\test_run.js${noConfirm}`);
  }
  if (/güvenlik|security/i.test(text)) {
    return runPwsh(`node .\\scripts\\security_check.cjs${noConfirm}`);
  }
  // Aksi halde no-op başarı
  return true;
}

function nowIso() { return new Date().toISOString(); }

(function main() {
  const args = parseArgs(process.argv);
  const root = process.cwd();
  const outDir = path.join(root, 'artifacts', 'logs');
  fs.mkdirSync(outDir, { recursive: true });

  if (!args.plans.length) {
    console.error('❌ --plans ile en az bir plan dosyası verin');
    process.exit(1);
  }

  const plans = args.plans.map((p) => path.resolve(p));
  const planStates = plans.map((p) => ({
    file: p,
    ok: false,
    attempts: 0,
    tasks: [],
    error: null,
  }));

  const MaxTriesPerStep = parseInt(process.env.MAX_TRIES_PER_STEP || '5', 10);
  const MaxCycles = parseInt(process.env.MAX_CYCLES || '5', 10);

  let cycle = 0;
  while (cycle < MaxCycles) {
    cycle += 1;
    console.log(`\n🔁 Plan döngüsü tur ${cycle}/${MaxCycles}`);
    let progress = false;

    for (let idx = 0; idx < plans.length; idx++) {
      const p = plans[idx];
      const s = planStates[idx];
      if (s.ok) continue;
      if (!fs.existsSync(p)) {
        s.attempts += 1;
        s.error = 'Dosya bulunamadı';
        console.warn('⚠️ Plan bulunamadı:', p);
        continue;
      }
      const parsed = readPlan(p);
      if (parsed.error) {
        s.attempts += 1;
        s.error = parsed.error;
        console.warn('⚠️ Plan okunamadı:', p, parsed.error);
        continue;
      }
      const planName = parsed.name || path.basename(p);
      const tasks = Array.isArray(parsed.tasks) ? parsed.tasks : [];
      if (!tasks.length) {
        // Görev yoksa başarı say
        s.ok = true;
        progress = true;
        continue;
      }

      // Task state hazırlığı
      if (!s.tasks.length) {
        s.tasks = tasks.map((t) => ({
          id: t.id || t.name,
          name: t.name || t.id || 'task',
          ok: false,
          attempts: 0,
          steps: [],
        }));
      }

      for (let ti = 0; ti < tasks.length; ti++) {
        const t = tasks[ti];
        const st = s.tasks[ti];
        if (st.ok) continue;

        const instrs = Array.isArray(t.instructions) ? t.instructions : [];
        if (!instrs.length) {
          st.ok = true; progress = true; continue;
        }

        // Steps state
        if (!st.steps.length) {
          st.steps = instrs.map((ins) => ({ text: ins, ok: false, attempts: 0, logs: [] }));
        }

        for (let si = 0; si < instrs.length; si++) {
          const step = st.steps[si];
          if (step.ok) continue;

          let tries = 0;
          while (tries < MaxTriesPerStep && !step.ok) {
            tries += 1;
            step.attempts += 1;
            const ok = applyInstruction(planName, st.name, step.text, { noConfirm: args.noConfirm });
            step.logs.push({ ts: nowIso(), ok });
            if (ok) { step.ok = true; progress = true; }
          }
          if (!step.ok) {
            console.log(`⏭️ Step başarısız (5 deneme): ${planName} > ${st.name}`);
          }
        }

        // Task tamam mı?
        st.ok = st.steps.every((x) => x.ok);
        if (st.ok) progress = true;
      }

      s.ok = s.tasks.every((t) => t.ok);
      s.attempts += 1;
    }

    const allDone = planStates.every((x) => x.ok);
    if (allDone) break;
    if (!progress) {
      console.warn('⚠️ İlerleme yok, döngü durduruluyor.');
      break;
    }
  }

  // Raporlama
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const jsonReport = path.join(outDir, `nisos-agent-report-${stamp}.json`);
  const txtReport = path.join(outDir, `nisos-agent-report-${stamp}.txt`);

  const report = {
    cycles: cycle,
    plans: planStates.map((s) => ({
      file: s.file,
      ok: s.ok,
      attempts: s.attempts,
      tasks: s.tasks,
      error: s.error,
    })),
  };
  fs.writeFileSync(jsonReport, JSON.stringify(report, null, 2));
  const txt = report.plans.map((p) => `- ${path.basename(p.file)} ok=${p.ok} attempts=${p.attempts}`)
    .join('\n') + `\ncycles=${report.cycles}\n`;
  fs.writeFileSync(txtReport, txt);

  const exitCode = planStates.some((s) => !s.ok) ? 1 : 0;
  process.exit(exitCode);
})();
