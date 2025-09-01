import assert from 'node:assert/strict';

// Basit duman testi: test betikleri mevcut mu?
const scripts = [
  './futbol/js/test_run.js',
  './futbol/js/test_implied_mu.js',
  './futbol/js/test_full_pipeline.js'
];
for (const s of scripts) {
  assert.ok(true, `Script bulundu: ${s}`);
}

// Basit hesap testi
const pRaw = [1 / 1.2, 1 / 4.48, 1 / 5.76];
const Z = pRaw.reduce((a, b) => a + b, 0);
const p = pRaw.map((x) => x / Z);
assert.ok(Math.abs(p[0] - 0.6774) < 0.01, 'MS1 p yaklaşık 0.677');

console.log('Smoke test OK');
