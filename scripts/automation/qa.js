const fs = require('fs');
const path = require('path');

const ROOT = 'c:\\codes\\bahis';
const LOGDIR = path.join(ROOT, 'logs');
const QA_FILE = path.join(LOGDIR, 'QA-SUMMARY.json');

let cache = { total: 0, passed: 0, failed: 0, tests: [] };

function add(ev) {
  cache.total++;
  if (ev.ok) cache.passed++; else cache.failed++;
  cache.tests.push({ name: ev.test, ok: ev.ok, at: new Date().toISOString() });
}

function flush(summaryOverride) {
  const payload = summaryOverride ? Object.assign({}, cache, summaryOverride) : cache;
  if (!fs.existsSync(LOGDIR)) fs.mkdirSync(LOGDIR, { recursive: true });
  fs.writeFileSync(QA_FILE, JSON.stringify(payload, null, 2), 'utf8');
  return payload;
}

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-11:30'; module.exports.__edited_by='iter-batch-45'; } } catch(e) {}

module.exports = { add, flush };
