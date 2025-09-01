#!/usr/bin/env node
// Combined buildx.js: merges UI test runners and TP* test scenarios into a single build/test orchestrator for UI verification.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve('C:/codes/bahis');

async function runUISmoke(){
  const htmlPath = path.join(ROOT, 'ui.html');
  if (!fs.existsSync(htmlPath)) throw new Error('ui.html missing');
  const html = fs.readFileSync(htmlPath, 'utf8');
  // quick checks
  const okCss = fs.existsSync(path.join(ROOT, 'ui.css'));
  const okJs = fs.existsSync(path.join(ROOT, 'js', 'ui.js'));
  const hasTable = /<table[^>]*id=["']resultsTable["'][^>]*>/i.test(html);
  if (!okCss || !okJs || !hasTable) throw new Error('UI smoke failed');
  console.log('UI smoke ok');
}

async function runTPs(){
  // Reuse render-based TP checks
  const Render = require(path.join(ROOT, 'js', 'render.js'));
  const sample = [
    { id: 'M1', match: 'A - B', odds1:1.9, oddsX: 3.3, odds2: 4.0 },
    { id: 'M2', match: 'C - D', odds1:1.8, oddsX: 3.5, odds2: 4.2 }
  ];
  const html = fs.readFileSync(path.join(ROOT,'ui.html'),'utf8');
  const dom = new JSDOM(html, { url: 'http://localhost' });
  global.window = dom.window; global.document = dom.window.document;
  const ok = Render.renderTable(document, sample, {});
  if (!ok) throw new Error('Render table failed');
  console.log('TPs render ok');
}

async function runAll(){
  try{ await runUISmoke(); } catch(e){ console.error('UI smoke failed:', e.message); process.exit(2); }
  try{ await runTPs(); } catch(e){ console.error('TPs failed:', e.message); process.exit(3); }
  console.log('buildx completed successfully');
}

if (require.main === module) runAll();

module.exports = { runAll };
