const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = 'c:\\codes\\bahis';
const TESTDIR = path.join(ROOT, 'test');
const LOGDIR = path.join(ROOT, 'logs');
const LOGFILE = path.join(LOGDIR, 'run-tests.log');
const REV_NO = 'REV-2121-FIX-01'; // 2121 revizyon no

function safeRequire(name) { try { return require(name); } catch { return null; } }
function ensureDir(p) { if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true }); }

function appendLog(lines) {
  ensureDir(LOGDIR);
  const arr = Array.isArray(lines) ? lines : [String(lines)];
  fs.appendFileSync(LOGFILE, arr.join('\n') + '\n', 'utf8');
}

function initPackageJson() {
  const pkgPath = path.join(ROOT, 'package.json');
  let needInit = false;
  if (!fs.existsSync(pkgPath)) {
    needInit = true;
  } else {
    try { JSON.parse(fs.readFileSync(pkgPath, 'utf8')); }
    catch {
      try { fs.renameSync(pkgPath, pkgPath + '.bak'); } catch {}
      needInit = true;
    }
  }
  if (needInit) {
    spawnSync('npm', ['init', '-y'], { cwd: ROOT, stdio: 'ignore', shell: true });
  }
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    pkg.scripts = pkg.scripts || {};
    pkg.scripts['test:2121'] = 'node automation/run-tests-2121.js';
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2), 'utf8');
  } catch {}
}

function ensureDeps(mods) {
  const missing = mods.filter(m => !safeRequire(m));
  if (missing.length) {
    spawnSync('npm', ['i', '--silent', ...missing], { cwd: ROOT, stdio: 'inherit', shell: true });
  }
}

// Yeni: eksik modülü kur ve gerektiğinde cache verify ile fallback dene
function ensureModule(name, installSpec) {
  try {
    require.resolve(name);
    return true;
  } catch {
    appendLog(`[DELIL] '${name}' eksik: ilk kurulum`);
    const spec = installSpec || name;
    const r = spawnSync('npm', ['i', '--silent', spec], { cwd: ROOT, stdio: 'inherit', shell: true });
    if (r.status === 0) return true;
    appendLog(`[DELIL] '${name}' kurulum başarısız (status ${r.status}). Fallback: npm cache verify -> yeniden dene`);
    try { spawnSync('npm', ['cache', 'verify'], { cwd: ROOT, stdio: 'ignore', shell: true }); } catch {}
    const r2 = spawnSync('npm', ['i', '--silent', spec], { cwd: ROOT, stdio: 'inherit', shell: true });
    if (r2.status !== 0) {
      appendLog(`[DELIL] '${name}' kritik kurulum hatası (status ${r2.status})`);
      return false;
    }
    return true;
  }
}

// Yeni: Chalk için CJS uyumlu yükleyici (chalk@4)
function ensureChalkCjs() {
  try {
    const ch = require('chalk'); // chalk@5 ise ERR_REQUIRE_ESM atabilir
    return ch;
  } catch (e) {
    appendLog(`[DELIL] chalk require hatası: ${e && e.code ? e.code : e}`);
    ensureModule('chalk', 'chalk@4');
    try { return require('chalk'); }
    catch (e2) {
      appendLog(`[DELIL] chalk@4 ikinci deneme başarısız: ${e2 && e2.code ? e2.code : e2}`);
      return { green: s => s, red: s => s, yellow: s => s, cyan: s => s, gray: s => s, bold: s => s };
    }
  }
}

async function runTest(relFile) {
  const fpath = path.join(TESTDIR, relFile);
  delete require.cache[require.resolve(fpath)];
  const mod = require(fpath);
  if (typeof mod.run === 'function') {
    return await mod.run({});
  }
  const { status, stderr, stdout } = spawnSync(process.execPath, [fpath], { cwd: ROOT, encoding: 'utf8' });
  if (status === 0) return { ok: true, via: 'spawn' };
  const err = new Error(`Exit ${status}: ${stderr || stdout}`);
  err.code = status;
  throw err;
}

async function main() {
  ensureDir(LOGDIR);
  appendLog(`[${new Date().toISOString()}] RUN-TESTS-2121 START`);
  appendLog(`[REV] ${REV_NO}`);

  initPackageJson();

  // CHK-1/2/5: bağımlılıkları hazırla (jsdom ve chalk@4)
  ensureModule('jsdom');
  const chalk = ensureChalkCjs();

  // DELİL: ortam/versiyon bilgisi
  const npmV = (() => { try { return spawnSync('npm', ['-v'], { encoding: 'utf8', shell: true }).stdout.trim(); } catch { return 'unknown'; } })();
  const chalkV = (() => { try { return require('chalk/package.json').version; } catch { return 'missing'; } })();
  const jsdomV = (() => { try { return require('jsdom/package.json').version; } catch { return 'missing'; } })();
  appendLog(`[DELIL] ENV node=${process.version} npm=${npmV} chalk=${chalkV} jsdom=${jsdomV}`);

  console.log(chalk.cyan(`→ [${REV_NO}] Package.json ve bağımlılıklar hazır`));
  appendLog('INIT tamamlandı');

  const steps = [
    { id: 'INIT-1', name: 'Package.json Kontrol' },
    { id: 'INIT-2', name: 'Bağımlılık Kontrol' },
    { id: 'RUN-TP1', name: 'TP1 Çalıştır', file: 'TP1-InjectSampleData.js' },
    { id: 'RUN-TP2', name: 'TP2 Çalıştır', file: 'TP2-RenderExcelTable.js' },
    { id: 'RUN-TP3', name: 'TP3 Çalıştır', file: 'TP3-ButtonBindings.js' },
    { id: 'LOG-SAVE', name: 'Log Kaydı' },
    { id: 'FINISH', name: 'Tamamlama Mesajı' }
  ];

  const tests = steps.filter(s => s.file);
  let passed = 0, failed = 0;

  for (const t of tests) {
    const label = `${t.id} ${t.name}`;
    console.log(chalk.cyan(`→ ${label}`));
    appendLog(`RUN ${t.file}`);
    const t0 = Date.now(); // DELIL: süre
    try {
      const res = await runTest(t.file);
      const ok = !!(res && (res.ok === true || res === true));
      const dt = Date.now() - t0;
      appendLog(`[DELIL] ${t.file} süre=${dt}ms`);
      if (ok) {
        passed++;
        console.log(chalk.green(`✔ ${t.file} geçti`));
        appendLog(`[OK] ${t.file}`);
      } else {
        failed++;
        console.log(chalk.red(`✖ ${t.file} başarısız`));
        appendLog(`[ERR] ${t.file}`);
      }
    } catch (e) {
      failed++;
      const dt = Date.now() - t0;
      const msg = `Hata (${t.file}): ${e.message || e}`;
      console.log(chalk.red(`✖ ${msg}`));
      appendLog(`[DELIL] ${t.file} süre=${dt}ms`);
      appendLog(msg);
      if (e.stack) appendLog(String(e.stack));
      if (typeof e.code !== 'undefined') appendLog(`ExitCode: ${e.code}`);
    }
  }

  const summary = `Sonuç: ${passed} geçti, ${failed} kaldı`;
  console.log(chalk.bold(summary));
  appendLog(summary);

  console.log(chalk.yellow('🏁 Tüm testler tamamlandı'));
  appendLog(`FINISH RUN-TESTS-2121 ${REV_NO}`);
  if (failed > 0) process.exitCode = 1;
}

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-23:59'; module.exports.__edited_by='iter-batch-24'; } } catch(e) {}

main().catch(e => {
  try { appendLog(`Kritik: ${e.message || e}`); } catch {}
  console.error(e);
  process.exit(1);
});
}

main().catch(e => {
  try { appendLog(`Kritik: ${e.message || e}`); } catch {}
  console.error(e);
  process.exit(1);
});
