// Bu modül, futbol uygulaması kabuğunu başlatır, yapılandırmayı yükler, pazar adaptörlerini bağlar, veri akışını yönetir, tablo/komponentleri render eder; güvenli buton bağlayıcıları, loglama, test kancaları, hata stratejileri ve idempotent güncellemelerle sağlam kullanıcı arayüzü sürekli performans izleme sağlar.
// [ID:app] [ROLE:APP-SHELL] [INPUT:CFG+DATA] [OUTPUT:UI-STATE] [SAFE:GUARDS]
// [MODEL:DISPATCH] [PARSER:ADAPTERS] [RENDER:VIEWS] [QA:HOOK] [LOG:EVENT]
// [STATE:ROUTER] [CFG:OPTIONS] [CACHE:MEMO] [RETRY:ONFAIL] [FALLBACK:SOFT]
// [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:LAT] [EXPORT:TSV]
// [DEP:RENDER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: app.js
// Konum: C:\codes\bahis\futbol\js\app.js
// js/app.js
import { normalizeMod } from './normalizeMod.js';
import { parseMod } from './parseMod.js';
import { modelMod } from './modelMod.js';
import { SampleData } from './sampleData.js';

// === renderMod (UI) ===
const renderMod = (() => {
  let sortKey = 'idx', sortDir = 1, group = false, cacheRows = [];
  const mainTbody = document.getElementById('tbody');
  const modelTbody = document.getElementById('model-tbody');
  const testsDiv = document.getElementById('tests');
  const evidenceList = document.getElementById('evidence-list');
  const warningsList = document.getElementById('warnings-list');
  const normalizedInput = document.getElementById('normalized-input');
  const nsbgTop3 = document.getElementById('nsbg-top3');

  const newFilterMap = {
    'fHighValue': r => (r.value_pct || 0) >= 10,
    'fHighNSB': r => (r.nsb_pct || 0) >= 3,
    'fHighConfidence': r => (r.p_biz || 0) >= 0.55,
    'fLowCorr': r => !r.isConflict,
    'fCleanMargin': r => !r.warn,
    'fSuspicious': r => r.warn,
    'fFirstHalfFocus': r => r.marketKey.startsWith('H1'),
    'fHighTempo': r => ['M_OU', 'BTTS', 'COR_OU'].includes(r.marketKey),
    'fLowGoals': r => ['M_OU', 'BTTS'].includes(r.marketKey),
    'fStrongEvidence': r => r.evidenceTag && r.evidenceText && r.odds > 0,
  };

  function applyConflicts(rows) {
    const hideLowCorr = document.getElementById('fLowCorr').checked;
    if (!hideLowCorr) return rows;
    const conflictRules = { 'MS': ['BTTS Y', 'MS & Ust'], 'MS_AU': ['BTTS Var'], 'BTTS': ['MS1', 'MS2'] };
    const filteredRows = [];
    const conflictGroups = new Map();
    for (const r of rows) {
      const key = r.marketKey;
      if (conflictRules[key] && conflictRules[key].some(rule => r.choiceName.includes(rule))) {
        if (!conflictGroups.has(key) || r.value_pct > (conflictGroups.get(key).value_pct || -Infinity)) {
          conflictGroups.set(key, r);
        }
      } else filteredRows.push(r);
    }
    filteredRows.push(...Array.from(conflictGroups.values()));
    return filteredRows;
  }

  function applyFilters(rows) {
    let out = rows.slice();
    // Not: HTML’de arama input id’niz 'q' ise burayı 'q' yapın.
    const q = (document.getElementById('q-model') || document.getElementById('q') || { value: '' }).value.trim().toLowerCase();
    const filters = document.querySelectorAll('#filters input[type="checkbox"]');
    out = applyConflicts(out);
    for (const filter of filters) if (filter.checked && newFilterMap[filter.id]) out = out.filter(newFilterMap[filter.id]);
    if (q) out = out.filter(r =>
      (r.marketName || '').toLowerCase().includes(q) ||
      (r.choiceName || '').toLowerCase().includes(q) ||
      (r.evidenceText || '').toLowerCase().includes(q) ||
      (r.evidenceTag || '').toLowerCase().includes(q)
    );
    return out;
  }

  function sortRows(rows) {
    return rows.sort((a, b) => {
      const va = a[sortKey], vb = b[sortKey];
      if (va < vb) return -1 * sortDir;
      if (va > vb) return 1 * sortDir;
      return 0;
    });
  }

  function rowHTML(r, idx) {
    const adv = r.p_biz - r.p_nesine;
    const badge = adv > 0.0001 ? `<span class="badge ok">avantaj</span>` : (adv < -0.0001 ? `<span class="badge bad">dezavantaj</span>` : '');
    const warn = r.warn ? `<span class="badge warn">UYARI</span>` : '';
    const contribText = r.contrib_ms_pct ? r.contrib_ms_pct.toFixed(2) + '%' : '-';
    return `<tr tabindex="0" aria-label="${normalizeMod.esc(r.marketName)} ${normalizeMod.esc(r.choiceName)}">
      <td class="num">${idx}</td>
      <td>${normalizeMod.esc(r.marketName)}</td>
      <td>${normalizeMod.esc(r.choiceName)}</td>
      <td class="num">${r.threshold ? normalizeMod.esc(r.threshold) : ''}</td>
      <td class="num">${r.odds.toFixed(2)}</td>
      <td class="num">${(r.p_nesine * 100).toFixed(2)}%</td>
      <td class="num">${(r.p_biz * 100).toFixed(2)}%</td>
      <td class="num">${r.nsb_pct.toFixed(2)}%</td>
      <td class="num">${r.value_pct.toFixed(2)}%</td>
      <td><details class="evidence"><summary>Kanıt ${normalizeMod.esc(r.evidenceTag)}</summary>
        <pre style="white-space:pre-wrap;max-height:180px;overflow:auto">${normalizeMod.esc(r.evidenceText)}</pre>
      </details></td>
      <td class="num">${contribText}</td>
    </tr>`;
  }

  function modelRowHTML(r) {
    const contribText = r.contrib_ms_pct ? r.contrib_ms_pct.toFixed(2) + '%' : '-';
    return `<tr>
      <td>-</td>
      <td>${normalizeMod.esc(r.marketName)}</td>
      <td>${normalizeMod.esc(r.choiceName)}</td>
      <td class="num">${(r.p_biz * 100).toFixed(2)}%</td>
      <td class="num">${r.nsb_pct.toFixed(2)}%</td>
      <td class="num">${r.value_pct.toFixed(2)}%</td>
      <td class="num">${contribText}</td>
    </tr>`;
  }

  function drawTable() {
    const filtered = applyFilters(cacheRows);
    const sorted = sortRows(filtered);
    const mainBody = [];
    const modelBody = [];
    const isGrouped = document.getElementById('group').checked;

    if (isGrouped) {
      const groups = new Map();
      for (const r of sorted) {
        if (!groups.has(r.marketKey)) groups.set(r.marketKey, []);
        groups.get(r.marketKey).push(r);
      }
      let idx = 1;
      for (const [name, rows] of groups.entries()) {
        mainBody.push(`<tr class="groupHead"><td colspan="11">${normalizeMod.esc(name)}</td></tr>`);
        modelBody.push(`<tr class="groupHead"><td colspan="7">${normalizeMod.esc(name)}</td></tr>`);
        for (const r of rows) {
          mainBody.push(rowHTML(r, idx++));
          modelBody.push(modelRowHTML(r));
        }
      }
    } else {
      let idx = 1;
      for (const r of sorted) {
        mainBody.push(rowHTML(r, idx++));
        modelBody.push(modelRowHTML(r));
      }
    }
    (document.getElementById('tbody')).innerHTML = mainBody.join('');
    (document.getElementById('model-tbody')).innerHTML = modelBody.join('');
  }

  function setSort(k) { if (sortKey === k) sortDir *= -1; else { sortKey = k; sortDir = 1; } drawTable(); }
  function groupMarkets(rows) {
    const markets = new Map();
    for (const r of rows) { if (!markets.has(r.marketKey)) markets.set(r.marketKey, []); markets.get(r.marketKey).push(r); }
    return Array.from(markets.values());
  }

  function render(rows, stats, tests, normalizedText, warnings) {
    cacheRows = rows.map(r => { r.nsb_pct = ((r.p_biz - r.p_nesine) * 100) || 0; r.value_pct = ((r.odds * r.p_biz - 1) * 100) || 0; return r; });
    document.getElementById('sumMarkets').textContent = stats.marketsCount;
    document.getElementById('sumRows').textContent = rows.length;
    document.getElementById('sumClean').textContent = stats.clean;
    document.getElementById('sumWarn').textContent = stats.warn;
    document.getElementById('nsbPositiveCount').textContent = cacheRows.filter(r => r.nsb_pct > 0).length;
    document.getElementById('valuePositiveCount').textContent = cacheRows.filter(r => r.value_pct > 0).length;

    (document.getElementById('tests')).innerHTML = tests.map(t => {
      const cls = t.status === 'PASS' ? 'pass' : (t.status === 'TODO' ? 'todo' : 'fail');
      return `<div class="${cls}">• ${normalizeMod.esc(t.name)} — ${t.status}${t.count ? (` (${t.count})`) : ''}</div>`;
    }).join('');

    (document.getElementById('normalized-input')).textContent = normalizedText;

    (document.getElementById('evidence-list')).innerHTML =
      `<h3>Pazar Kanıtları</h3>` +
      [...new Set(cacheRows.map(r => r.evidenceText))].map(ev =>
        `<details class="evidence"><summary>${normalizeMod.esc(ev.split('\n')[0])}</summary><pre style="white-space:pre-wrap; max-height:180px; overflow:auto">${normalizeMod.esc(ev)}</pre></details>`
      ).join('');

    (document.getElementById('warnings-list')).innerHTML =
      warnings.map(w => `<div class="warn">• ${normalizeMod.esc(w)}</div>`).join('') ||
      `<p style="color:var(--muted);">Hiç uyarı bulunamadı.</p>`;

    const top3 = cacheRows
      .filter(r => (r.p_biz || 0) >= 0.55 && r.nsb_pct > 0 && !r.isConflict)
      .sort((a, b) => b.nsb_pct - a.nsb_pct).slice(0, 3);

    (document.getElementById('nsbg-top3')).innerHTML =
      top3.length
        ? top3.map(r => `<div class="stat"><span>${normalizeMod.esc(r.marketName)} • ${normalizeMod.esc(r.choiceName)}</span><strong class="num">${r.nsb_pct.toFixed(2)}%</strong></div>`).join('')
        : '<p style="color:var(--muted);">Analiz sonrası en sağlam 3 seçim burada listelenecek.</p>';

    drawTable();
  }

  return { render, setSort, drawTable, groupMarkets };
})();

// === exportMod ===
const exportMod = (() => {
  function saveBlob(str, filename, type) {
    const blob = new Blob([str], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function downloadText(rows) {
    const ts = new Date().toISOString().replace('T', ' ').replace('Z', ' UTC');
    const header = `RAPOR — ${ts}\nToplam Secim: ${rows.length}\n`;
    const lines = rows.map((r, i) => [
      `#${i + 1}`, r.marketName, r.choiceName, r.threshold || '',
      r.odds.toFixed(2), r.p_nesine.toFixed(6), r.p_biz.toFixed(6),
      r.nsb_pct.toFixed(2) + '%', r.value_pct.toFixed(2) + '%',
      `S=${r.margin.toFixed(6)}`, r.evidenceTag, (r.evidenceText || '').replace(/\n/g, ' | ')
    ].join(' | '));
    saveBlob([header, ...lines].join('\n'), 'rapor.txt', 'text/plain');
  }
  function downloadJson(rows) {
    const data = rows.map(r => ({
      marketKey: r.marketKey, marketName: r.marketName,
      choiceKey: r.choiceKey, choiceName: r.choiceName, threshold: r.threshold,
      odds: r.odds, p_nesine: r.p_nesine, p_biz: r.p_biz, nsb_pct: r.nsb_pct,
      value_pct: r.value_pct, margin: r.margin, evidenceTag: r.evidenceTag, evidenceText: r.evidenceText
    }));
    saveBlob(JSON.stringify(data, null, 2), 'sonuc.json', 'application/json');
  }
  return { downloadText, downloadJson };
})();

// === Sample ===
// Use external `SampleData` (imported from ../sampleData.js) instead of an inline copy.
// The button handler later in this file uses `SampleData.text` to paste into the input.

// === init ===
(function init() {
  const qs = s => document.querySelector(s);
  const qsa = s => Array.from(document.querySelectorAll(s));

  const tabs = qsa('.tab-content');
  const tabButtons = qsa('.tab-button');
  function switchTab(tabId) {
    tabs.forEach(tab => tab.style.display = 'none');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    const activeTab = qs(`#${tabId}`);
    const activeButton = qs(`#${tabId}-btn`);
    if (activeTab) activeTab.style.display = 'flex';
    if (activeButton) activeButton.classList.add('active');
    if (tabId === 'tab1') {
      const tab1Content = qs('#tab1');
      if (tab1Content) {
        tab1Content.style.display = 'grid';
        tab1Content.style.gridColumn = '1 / span 3';
        tab1Content.style.gridRow = '2 / span 1';
      }
    }
  }
  tabButtons.forEach(btn => btn.addEventListener('click', () => switchTab(btn.id.replace('-btn', ''))));

  // Önceki localStorage'den veya varsa giriş verisini yükle
  const last = localStorage.getItem('nesine_last');
  if (last) qs('#input').value = last;
  try {
    const f = JSON.parse(localStorage.getItem('nesine_filters') || '{}');
    qsa('#filters input[type="checkbox"]').forEach(cb => { if (f[cb.id] !== undefined) cb.checked = f[cb.id]; });
  } catch { }

  qs('#corr')?.addEventListener('input', e => qs('#corrVal').textContent = e.target.value);
  qsa('thead th').forEach(th => th.addEventListener('click', () => renderMod.setSort(th.dataset.k)));

  const LAST = { rows: [], stats: null, tests: [] };

  function persistFilters() {
    const persisted = {};
    qsa('#filters input[type="checkbox"]').forEach(cb => persisted[cb.id] = cb.checked);
    localStorage.setItem('nesine_filters', JSON.stringify(persisted));
  }

  function analyzeNow() {
    const raw = qs('#input').value || '';
    try {
      const parsedResult = parseMod.analyze(raw);
      // (Şimdilik sabit parametre)
      const thetaStar = [1, 1, 0, 0.5, 1, 0, 0];
      const modelProbs = modelMod.getModelProbs(thetaStar, parsedResult.rows);

      parsedResult.rows.forEach(r => {
        r.p_biz = modelProbs[r.marketKey + r.choiceKey] || 0;
        r.nsb_pct = ((r.p_biz - r.p_nesine) * 100) || 0;
        r.value_pct = ((r.odds * r.p_biz - 1) * 100) || 0;
      });

      LAST.rows = parsedResult.rows;
      LAST.stats = parsedResult;
      LAST.tests = parsedResult.tests;

      renderMod.render(LAST.rows, LAST.stats, LAST.tests, parsedResult.normalizedText, parsedResult.warnings);
      const has = LAST.rows.length > 0;
      qs('#btnTxt').disabled = !has;
      qs('#btnJson').disabled = !has;
    } catch (err) {
      const tests = [{ name: 'Analyze', status: 'FAIL', error: String(err) }];
      renderMod.render([], { marketsCount: 0, clean: 0, warn: 0 }, tests, '', [String(err)]);
      qs('#btnTxt').disabled = true;
      qs('#btnJson').disabled = true;
      console.error('Analyze error', err);
    }
  }

  function runSampleTests() {
    const tests = [];
    try {
      const parsed = parseMod.analyze(SampleData.text);
      const thetaStar = [1, 1, 0, 0.5, 1, 0, 0];
      const modelProbs = modelMod.getModelProbs(thetaStar, parsed.rows);
      parsed.rows.forEach(r => { r.p_biz = modelProbs[r.marketKey + r.choiceKey] || 0; r.nsb_pct = ((r.p_biz - r.p_nesine) * 100) || 0; });

      tests.push({ name: 'Sample Parse', status: parsed.rows.length ? 'PASS' : 'FAIL', count: parsed.rows.length });

      // per-market p_nesine sums check
      const markets = {};
      parsed.rows.forEach(r => { markets[r.marketKey] = markets[r.marketKey] || 0; markets[r.marketKey] += r.p_nesine || 0; });
      const bad = Object.entries(markets).filter(([k, v]) => Math.abs(v - 1) > 0.01);
      tests.push({ name: 'p_nesine sums', status: bad.length ? 'FAIL' : 'PASS', details: bad.map(b => b.join(':')).join(', ') });

      renderMod.render(parsed.rows, { marketsCount: Object.keys(markets).length, clean: 0, warn: 0 }, tests, parsed.normalizedText, parsed.warnings);
    } catch (err) {
      tests.push({ name: 'Sample Test', status: 'FAIL', error: String(err) });
      renderMod.render([], { marketsCount: 0, clean: 0, warn: 0 }, tests, '', [String(err)]);
    }
  }

  qs('#btnPaste')?.addEventListener('click', () => { qs('#input').value = SampleData.text.trim(); qs('#input').focus(); analyzeNow(); });
  qs('#btnAnalyze')?.addEventListener('click', analyzeNow);
  qs('#btnTxt')?.addEventListener('click', () => exportMod.downloadText(LAST.rows));
  qs('#btnJson')?.addEventListener('click', () => exportMod.downloadJson(LAST.rows));

  qsa('#filters input[type="checkbox"]').forEach(id => id.addEventListener('change', () => { persistFilters(); renderMod.drawTable(); }));
  qs('#group')?.addEventListener('change', renderMod.drawTable);
  qs('#q')?.addEventListener('input', renderMod.drawTable);
  qs('#budget')?.addEventListener('change', () => localStorage.setItem('nesine_budget', String(qs('#budget').value)));
  qs('#corr')?.addEventListener('change', () => localStorage.setItem('nesine_corr', String(qs('#corr').value)));

  const lb = localStorage.getItem('nesine_budget'); if (lb) qs('#budget').value = lb;
  const lc = localStorage.getItem('nesine_corr'); if (lc) { qs('#corr').value = lc; qs('#corrVal').textContent = lc; }

  document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
    const inText = tag === 'input' || tag === 'textarea';
    if (e.ctrlKey && e.key === 'Enter') { e.preventDefault(); analyzeNow(); }
    else if (e.key === '/') { e.preventDefault(); qs('#q')?.focus(); }
    else if (!inText && (e.key === 'f' || e.key === 'F')) { e.preventDefault(); switchTab('tab3'); qs('#filters')?.focus(); }
  });

  // Otomatik sample testi init'de çalıştırma
  // Eğer giriş alanı boşsa örnek veriyi otomatik yerleştirip analiz edelim
  if (!(qs('#input')?.value || '').trim().length) {
    qs('#input').value = SampleData.text.trim();
  }
  analyzeNow();

  try { runSampleTests(); } catch (e) { console.warn('Sample tests failed to run at init', e); }

  // Ekstra: Tüm butonlara genel tıklama logu ekliyoruz
  qsa('button').forEach(btn => {
      btn.addEventListener('click', () => {
          console.log('Butona tıklandı: ' + btn.id);
      });
  });
})();

document.addEventListener('DOMContentLoaded', function() {
  // Örnek buton tıklama olayını dinle
  document.getElementById('exampleButton')?.addEventListener('click', function() {
    console.log('Butona tıklandı!');
    // Burada gerekli diğer fonksiyonları da çağırabilirsiniz.
  });
});

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle='2025-08-31-12'; module.exports.__edited_by='iter-batch-12'; } }catch(e){}
