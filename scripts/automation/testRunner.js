const fs = require('fs');
const path = require('path');
const strategies = require('./strategies');
const qa = require('./qa');

const ROOT = 'c:\\codes\\bahis';
const TESTDIR = path.join(ROOT, 'test');
const LOGDIR = path.join(ROOT, 'logs');

function findTests() {
  if (!fs.existsSync(TESTDIR)) fs.mkdirSync(TESTDIR, { recursive: true });
  return fs.readdirSync(TESTDIR)
    .filter(f => /^TP\d+-.*\.js$/i.test(f))
    .map(f => path.join(TESTDIR, f))
    .sort();
}

function writeLog(name, payload) {
  if (!fs.existsSync(LOGDIR)) fs.mkdirSync(LOGDIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = path.join(LOGDIR, `${stamp}-${name}.json`);
  fs.writeFileSync(file, JSON.stringify(payload, null, 2), 'utf8');
  return file;
}

async function runTestFile(file, ctx) {
  const name = path.basename(file, '.js');
  let attempt = 0;
  let lastErr = null;
  const stratSeq = [
    'clearCache',
    'varyParams',
    'useAltModule',
    'reduceDataset',
    'fallbackMode'
  ];

  while (attempt < 3) {
    attempt++;
    let passed = false;
    let details = null;
    try {
      delete require.cache[require.resolve(file)];
      const mod = require(file);
      const result = await (mod.run ? mod.run(ctx) : mod(ctx));
      passed = !!(result && (result.ok === true || result === true));
      details = result;
    } catch (e) {
      lastErr = e;
    }
    const log = {
      test: name,
      attempt,
      passed,
      error: passed ? null : (lastErr ? { message: lastErr.message, stack: (lastErr.stack || "").split("\n") } : null),
      details,
      strategyApplied: attempt === 1 ? 'none' : stratSeq[attempt - 2] || 'none',
      timestamp: new Date().toISOString()
    };
    writeLog(`${name}-attempt${attempt}`, log);
    if (passed) {
      qa.add({ test: name, ok: true });
      return { ok: true, name };
    }
    // Strateji uygula ve tekrar dene
    const strat = stratSeq[attempt - 1];
    if (strategies[strat]) {
      try { await strategies[strat](ctx); } catch {}
    }
  }

  // Kritik başarısızlık
  qa.add({ test: name, ok: false });
  writeLog(`${name}-kritik`, { test: name, status: 'kritik başarısızlık', timestamp: new Date().toISOString() });
  return { ok: false, name, error: lastErr };
}

async function runAllTests(ctx = {}) {
  const files = findTests();
  const results = [];
  for (const f of files) {
    const r = await runTestFile(f, ctx);
    results.push(r);
  }
  const summary = {
    total: results.length,
    passed: results.filter(r => r.ok).length,
    failed: results.filter(r => !r.ok).length
  };
  qa.flush(summary);
  return { results, summary };
}

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-10:40'; module.exports.__edited_by='iter-batch-43'; } } catch(e) {}

module.exports = { runAllTests };
