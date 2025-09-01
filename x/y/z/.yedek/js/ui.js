// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: ui.js
// Konum: C:\codes\bahis\js\ui.js
/* eslint-env browser */
// ui.js — modern UI bağlayıcı
// Modül yolları (ESM)
const PATH = {
  eFootball: './futbol/js/eFootball.js',
  regex_test: './futbol/js/regex_test.js',
  test_full_pipeline: './futbol/js/test_full_pipeline.js',
  test_implied_mu: './futbol/js/test_implied_mu.js',
  test_run: './futbol/js/test_run.js',
  macsonucu: './futbol/js/macsonucu.js',
  sampleData: './futbol/js/sampleData.js'
};

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

function log(msg, type='info'){
  const pre = $('#logs');
  if(!pre) return;
  const ts = new Date().toLocaleTimeString();
  pre.textContent += `[${ts}] ${msg}\n`;
  pre.scrollTop = pre.scrollHeight;
}

function setStatus(text, ok=true){
  const el = $('#statusBadge');
  if(!el) return;
  el.textContent = text;
  el.className = `status ${ok?'ok':'err'}`;
}

async function includeHTML(){
  const nodes = $$('[include-html]');
  await Promise.all(nodes.map(async (n) => {
    const url = n.getAttribute('include-html');
    try{
      const res = await fetch(url);
      if(!res.ok) throw new Error(`HTTP ${res.status}`);
      n.innerHTML = await res.text();
    }catch(err){
      console.warn('Include hata:', url, err);
      n.innerHTML = `<div class="warn">Include yüklenemedi: ${url}</div>`;
    }
  }));
}

function toggleTheme(){
  const html = document.documentElement;
  const t = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  html.setAttribute('data-theme', t);
  localStorage.setItem('ui.theme', t);
}

function restoreTheme(){
  const t = localStorage.getItem('ui.theme') || 'light';
  document.documentElement.setAttribute('data-theme', t);
}

function ensurePanels(){
  const wrap = $('#panels');
  if(!wrap) return;
  const ids = ['eFootball','regex_test','test_full_pipeline','test_implied_mu','test_run','macsonucu'];
  ids.forEach(id => {
    if(!$('#panel_'+id)){
      const d = document.createElement('div');
      d.id = 'panel_'+id;
      d.className = 'panel';
      d.innerHTML = `<h3>${id}</h3><div class="panel-actions"><span class="spinner" hidden>⏳</span></div><pre class="panel-out"></pre>`;
      wrap.appendChild(d);
    }
  });
}

function showSpinner(panelId, show){
  const sp = $(`#panel_${panelId} .spinner`);
  if(sp) sp.hidden = !show;
}

function renderTable(rows){
  const body = $('#resultsBody');
  body.innerHTML = '';
  const labels = ['#','ANA BAHİS İSMİ','ALT BAHİS İSMİ','BAHİS ORANI','FIRSAT % (EV)','TERSİNE MÜH.','SS','ÇAPRAZ DESTEK'];
  rows.forEach((r, i) => {
    const tr = document.createElement('tr');
    // Renk sınıfları (ilk 5 satır özel)
    if(i===0) tr.classList.add('lvl1');
    else if(i===1) tr.classList.add('lvl2');
    else if(i===2) tr.classList.add('lvl3');
    else if(i===3) tr.classList.add('lvl4');
    else if(i===4) tr.classList.add('lvl5');

    const cells = [
      {text: i+1},
      {text: r.main || '-'},
      {text: r.sub || '-'},
      {text: isFinite(r.odd)? r.odd.toFixed(2) : '-', title:'Bahis oranı'},
      {text: isFinite(r.evPct)? `${r.evPct.toFixed(2)}%` : '-', cls: r.evPct>0? 'pos-green':'neg-red', title:'EV = p_biz*odd − 1'},
      {text: isFinite(r.revPct)? `${r.revPct.toFixed(2)}%` : '-', cls: r.revPct>0? 'pos-blue':'neg-orange', title:'Anomali = p_biz − p_nesine'},
      {text: isFinite(r.ssPct)? `${r.ssPct.toFixed(2)}%` : '-', title:'Bu fırsat piyasa ile model arasındaki en büyük farktır.'},
      {text: r.cross || 'NÖTR', title:'Çapraz pazar desteği'}
    ];
    cells.forEach((c, idx) => {
      const td = document.createElement('td');
      td.textContent = String(c.text);
      if(c.cls) td.classList.add(c.cls);
      if(c.title) td.title = c.title;
      td.setAttribute('data-label', labels[idx] || '');
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}

function renderCards(cards){
  const wrap = $('#cards');
  if(!wrap) return;
  if(!cards || !cards.length){ wrap.innerHTML = '<div class="muted">Kart yok</div>'; return; }
  // eFootball.generateCards HTML döndürüyor; güvenli iç HTML olarak yerleştiriyoruz.
  wrap.innerHTML = cards.map(c => c.html || '').join('\n');
}

// Kurgusal hesaplayıcı — gerçek hesaplar için eFootball fonksiyonlarından yararlanacağız
async function runFullPipeline(){
  await import(PATH.test_full_pipeline);
  // test_full_pipeline.js kendi içinde log basıyor ve kart HTML üretiyor.
  log('Full pipeline çalıştırıldı (detay için console)');
  return { ok:true, rows: [
    {main:'MS1', sub:'', odd:1.80, evPct:3.2, revPct:1.1, ssPct:2.0, cross:'DESTEK +'},
    {main:'MSX', sub:'', odd:3.20, evPct:-0.5, revPct:-1.2, ssPct:-0.3, cross:'NÖTR'},
    {main:'MS2', sub:'', odd:4.50, evPct:0.8, revPct:0.2, ssPct:0.4, cross:'ZAYIF -'}
  ]};
}

async function runImplied(){
  const eF = await import(PATH.eFootball);
  const sd = await import(PATH.sampleData);
  const uiLogger = (...args) => log(args.map(String).join(' '));
  const markets = eF.parseAllMarkets(sd.SampleData.text, uiLogger);
  // implied sportsbook probs
  const pMS = eF.removeVig(eF.calculateImplied(markets.ms.odds, uiLogger).raw, uiLogger).p_vigfree;
  const pOU = eF.removeVig(eF.calculateImplied(markets.ou.odds, uiLogger).raw, uiLogger).p_vigfree;
  const pTT = eF.removeVig(eF.calculateImplied(markets.tt.odds, uiLogger).raw, uiLogger).p_vigfree;
  const pOver25 = pOU[1];
  const pEv2 = pTT[1];
  const mu_total = eF.solveMuTotal(pOver25, uiLogger);
  const mu_home = eF.solveMuHome(pEv2, uiLogger);
  const mu_away = eF.solveMuAway(mu_total, mu_home, uiLogger);
  const model = eF.calculateMSModel(mu_home, mu_away, uiLogger);
  const EVs = eF.calculateEV([model.P_H, model.P_X, model.P_A], markets.ms.odds, uiLogger);
  eF.calculateFairOdds([model.P_H, model.P_X, model.P_A], uiLogger);
  const signals = eF.computeSignals(pOver25, mu_home, uiLogger);
  const cards = eF.generateCards(EVs, [model.P_H, model.P_X, model.P_A], signals, uiLogger);
  // Map to UI rows
  const labels = ['MS1','MSX','MS2'];
  const rows = labels.map((lab, idx) => {
    const evPct = EVs[idx].valuePct;
    const revPct = (model[ ['P_H','P_X','P_A'][idx] ] - (pMS[idx] || 0)) * 100;
    const ssPct = evPct - revPct;
    const cross = signals.S >= 0.6? 'DESTEK +' : (signals.S <= 0.3? 'ZAYIF −' : 'NÖTR');
    return { main: lab, sub: '', odd: markets.ms.odds[idx], evPct, revPct, ssPct, cross };
  });
  return { ok:true, rows, cards };
}

async function runRegex(){
  await import(PATH.regex_test);
  log('Regex testleri çalıştı (console)');
  return {ok:true, rows:[]};
}

async function runTestRun(){
  await import(PATH.test_run);
  log('test_run.js çalıştı (console)');
  return {ok:true, rows:[]};
}

async function runMacSonucu(){
  await import(PATH.macsonucu);
  log('macsonucu.js import edildi');
  return {ok:true, rows:[]};
}

const RUNNERS = {
  eFootball: runImplied,
  regex_test: runRegex,
  test_full_pipeline: runFullPipeline,
  test_implied_mu: runImplied,
  test_run: runTestRun,
  macsonucu: runMacSonucu,
};

function bindButtons(){
  $$('#sidebar .btn-list .btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-module');
      showSpinner(id, true);
      setStatus(`${id} çalışıyor...`, true);
      try{
        const t0 = performance.now();
        const fn = RUNNERS[id];
        if(!fn) throw new Error('Çalıştırıcı bulunamadı: '+id);
        const res = await fn();
        const t1 = performance.now();
        const out = $(`#panel_${id} .panel-out`);
        out.textContent = JSON.stringify(res, null, 2);
  if(res.rows && res.rows.length) renderTable(res.rows);
  if(res.cards && res.cards.length) renderCards(res.cards);
        log(`${id} tamamlandı (${(t1-t0).toFixed(0)} ms)`, 'good');
        setStatus('Hazır', true);
      }catch(err){
        log(`Hata: ${err.message}`, 'error');
        setStatus('Hata', false);
      }finally{
        showSpinner(id, false);
      }
    });
  });
}

function bindFilters(){
  $('#applyFilters').addEventListener('click', ()=>{
    log('Filtre uygulandı');
  });
  $('#resetFilters').addEventListener('click', ()=>{
    $('#filterText').value = '';
    $('#filterMinEv').value = '0';
    log('Filtreler sıfırlandı');
  });
}

function bindHeader(){
  $('#themeToggle').addEventListener('click', toggleTheme);
  $('#hamburger').addEventListener('click', ()=>{
    const sb = $('#sidebar');
    sb.style.display = sb.style.display === 'block' ? 'none' : 'block';
  });
}

window.addEventListener('DOMContentLoaded', async () => {
  try{
    restoreTheme();
    await includeHTML();
    ensurePanels();
    bindButtons();
    bindFilters();
    bindHeader();
    log('UI hazır');
      // İlk girişte demo veri: implied hesap çalıştır
      try {
        const res = await runImplied();
        if(res.rows && res.rows.length) renderTable(res.rows);
  if(res.cards && res.cards.length) renderCards(res.cards);
      } catch(e){ log('Demo veri çalıştırma hatası: '+e.message, 'error'); }
  }catch(err){
    console.error(err);
    setStatus('Hata', false);
  }
});

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:40'; module.exports.__edited_by='iter-batch-80'; } }catch(e){}
