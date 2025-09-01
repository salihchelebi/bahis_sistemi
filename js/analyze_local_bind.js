// analyze_local_bind.js
// Lightweight parser: textarea lines -> table rows. Keeps UI structure intact.
(function(){
  function $(id){return document.getElementById(id);} 
  // Try multiple INX selectors used in plans
  const INX_SELECTORS = ['#oranMetni', '#src-input', '#inputOran', "textarea[name='oranMetni']", '#odds', '#odds_input'];
  function findInxElement(){ for(const s of INX_SELECTORS){ try{ const el = document.querySelector(s); if(el) return { el, selector: s }; }catch{} } return null; }
  function clearReport(){ const r=$('qaReport'); if(!r) return; r.innerHTML=''; }
  function showFailures(list){ const r=$('qaReport'); if(!r) return; r.innerHTML=''; const ul=document.createElement('ol'); ul.style.paddingLeft='18px'; ul.style.color='#f8d7da'; ul.style.background='#2b1b1b'; ul.style.border='1px solid #5a2a2a'; ul.style.borderRadius='6px'; ul.style.padding='8px'; ul.style.margin='8px 0'; list.slice(0,3).forEach(it=>{ const li=document.createElement('li'); li.textContent=it; ul.appendChild(li); }); r.appendChild(ul); }
  function renderRow(tbody, item){ const tr=document.createElement('tr'); tr.className='row-small'; tr.innerHTML = `
    <td>${item.id||''}</td>
    <td>${escapeHtml(item.market||'')}</td>
    <td>${escapeHtml(item.match||'')}</td>
    <td>${escapeHtml(item.league||'')}</td>
  <td>${escapeHtml(item.odd1||'')}</td>
  <td>${escapeHtml(item.oddx||'')}</td>
  <td>${escapeHtml(item.odd2||'')}</td>
    <td>${escapeHtml(item.margin||'')}</td>
    <td>${escapeHtml(item.ev||'')}</td>
    <td>${escapeHtml(item.limit||'')}</td>
    <td>${escapeHtml(item.status||'')}</td>
    <td>0</td>
  `; tbody.appendChild(tr); }

  // ensure we attach tooltip data attributes for each row so the hover handler can show rich content
  // (use both HTML and plain text fallbacks)
  function renderRowWithTooltip(tbody, item){
    renderRow(tbody, item);
    try{
      const tr = tbody.lastElementChild;
      if(!tr) return;
      try{ tr.setAttribute('data-anax-tooltip-html', buildScientificTooltipHtml(item) || ''); }catch(e){}
      try{ tr.setAttribute('data-anax-tooltip', buildScientificTooltip(item) || ''); }catch(e){}
    }catch(e){}
  }

  // (date/time injection into main table removed per user request)

  function buildScientificTooltip(item){
    try{
      // Describe filters: EV threshold, market, date
      const parts = [];
      if(item.market) parts.push(`Market=${item.market}`);
      if(item.ev) parts.push(`EV=${item.ev}`);
      if(item.margin) parts.push(`Edge=${item.margin}`);
      // Confidence inference
      if(item.conf) parts.push(`Conf=${item.conf}`);
      if(item.date) parts.push(`Date=${item.date}`);
      if(item.time) parts.push(`Time=${item.time}`);
      // Compose a short scientific note
      return 'Filters applied: ' + parts.join('; ');
    }catch(e){ return ''; }
  }

  function buildScientificTooltipHtml(item){
    try{
      const parts = [];
      if(item.market) parts.push(`<strong>Market</strong>: ${escapeHtml(item.market)}`);
      if(item.match) parts.push(`<strong>Maç</strong>: ${escapeHtml(item.match)}`);
      if(item.ev) parts.push(`<strong>EV</strong>: ${escapeHtml(item.ev)}`);
      if(item.margin) parts.push(`<strong>Edge</strong>: ${escapeHtml(item.margin)}`);
      if(item.conf) parts.push(`<strong>Conf</strong>: ${escapeHtml(item.conf)}`);
  // date/time intentionally omitted per user request
      const body = parts.map(p=>`<li class="anax-tooltip-li">${p}</li>`).join('');
      const q = encodeURIComponent(`${item.market || ''} ${item.match || ''}`.trim());
      const searchUrl = `https://www.google.com/search?q=${q}`;
      const copyText = escapeHtml(`${item.market||''} ${item.match||''}`.trim());
      return `
        <div class="anax-tooltip-outer">
          <div class="anax-tooltip-title">Analiz Özeti</div>
          <ul class="anax-tooltip-list">${body}</ul>
          <div class="anax-tooltip-actions">
            <a href="${searchUrl}" target="_blank" rel="noreferrer" class="anax-tooltip-link">Ara (Google)</a>
            <a href="#" data-copy-text="${copyText}" class="anax-tooltip-copy anax-tooltip-link">Kopyala</a>
          </div>
        </div>
      `;
    }catch(e){ return buildScientificTooltip(item); }
  }

  function ensureTooltipContainer(){
    try{
  console.info('ANAX: ensureTooltipContainer called');
  if(document.getElementById('anax-tooltip')) return;
  // Styles moved to central CSS `futbol/css/ui.css`
      const tip = document.createElement('div'); tip.id='anax-tooltip'; tip.setAttribute('role','tooltip'); document.body.appendChild(tip);
  console.info('ANAX: tooltip appended');
      // delegate hover on main table rows
      // Attach tooltip listeners to known container(s): prefer #firsatlar, then #oppAggTable (synth), else document.body
      const containers = [];
      const c1 = document.getElementById('firsatlar'); if(c1) containers.push(c1);
      const c2 = document.getElementById('oppAggTable'); if(c2) containers.push(c2);
      if(!containers.length) containers.push(document.body);
      containers.forEach(function(main){
        main.addEventListener('mouseover', function(e){
        try{
          const tr = e.target && e.target.closest && e.target.closest('tr'); if(!tr) return;
          const html = tr.getAttribute('data-anax-tooltip-html') || tr.getAttribute('data-anax-tooltip');
          if(!html) return;
          tip.innerHTML = html;
          tip.style.display = 'block';
          const rect = e.target.getBoundingClientRect();
          tip.style.left = (rect.right + 12) + 'px';
          tip.style.top = (rect.top + window.scrollY) + 'px';
        }catch(e){}
      });
        main.addEventListener('mousemove', function(e){ try{ const rect = e.target.getBoundingClientRect(); const tip = document.getElementById('anax-tooltip'); if(tip && tip.style.display==='block'){ tip.style.left = (e.clientX + 12) + 'px'; tip.style.top = (e.clientY + 12) + 'px'; } }catch(e){} });
        main.addEventListener('mouseout', function(e){ try{ const tr = e.target && e.target.closest && e.target.closest('tr'); if(!tr) return; const tip = document.getElementById('anax-tooltip'); if(tip) tip.style.display='none'; }catch(e){} });
      });
      // copy link handler
      document.addEventListener('click', function(e){ try{ const a = e.target && e.target.closest && e.target.closest('[data-copy-text]'); if(!a) return; e.preventDefault(); const txt = a.getAttribute('data-copy-text') || ''; if(navigator.clipboard){ navigator.clipboard.writeText(txt).then(()=>{ /* optionally show tiny toast */ }).catch(()=>{}); } }catch(e){} });
    }catch(e){}
  }

  // Date/time helpers removed per user request
  function escapeHtml(s){ return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

  function parseLines(txt){ // expected formats: pipe-separated or CSV (comma)
    const lines = String(txt||'').split(/\r?\n/).map(l=>l.trim()).filter(l=>l && !l.startsWith('#'));
    const items=[]; const errors=[];
    lines.forEach((ln,i)=>{
      // try pipe-separated
      const parts = ln.split('|').map(p=>p.trim());
      if(parts.length>=3){ // minimal: market|match|odd1
        const it={ id: i+1, market: parts[0], match: parts[1], odd1: parts[2] };
        if(parts[3]) it.league=parts[3]; if(parts[4]) it.date=parts[4]; if(parts[5]) it.time=parts[5];
        items.push(it); return;
      }
      // try comma-separated
      const csv = ln.split(',').map(p=>p.trim());
      if(csv.length>=3){ items.push({ id:i+1, market: csv[0], match: csv[1], odd1: csv[2] }); return; }
      // otherwise error
      errors.push(`Satır ${i+1}: çözümlenemedi (${ln.slice(0,60)})`);
    });
    return { items, errors };
  }

  function doAnalyze(dry){ clearReport(); const found = findInxElement(); if(!found){ showFailures(['Analiz inputu bulunamadı. Beklenen selectorler: '+INX_SELECTORS.join(', '),'Sayfa yapısı farklı olabilir veya script yüklenmemiş olabilir.','Buton düzgün bağlanmamış olabilir — developer konsolunu kontrol edin.']); return; }
    const ta = found.el; const txt = (ta.value||ta.textContent||'').toString(); if(!txt.trim()){ showFailures(['Analiz alanı boş. Lütfen oran metnini yapıştırın.','Buton tetiklenmiyor olabilir — yerel sunucu kapalı.','Format hatası: her satır "Market|Maç|Oran1" şeklinde olmalı.']); return; }
  const parsed = parseLines(txt);
  // Ensure demo: if fewer than MIN_ROWS, synthesize items up to 5-10 range
  try{ ensureMinRows(parsed.items); }catch(e){}
    if(parsed.errors.length){ showFailures(parsed.errors); }
    const tbody = $('oppAggTbody'); if(!tbody) return; // keep structure
    // clear previous rows
    while(tbody.firstChild) tbody.removeChild(tbody.firstChild);
    // attach date/time for each item if missing
    const now = new Date();
    parsed.items.forEach((it,idx)=>{
      // keep original behavior: do not add date/time
      renderRowWithTooltip(tbody,it);
    });
    // ensure tooltip container and handlers are present
    try{ ensureTooltipContainer(); }catch(e){}
    // updateMainTableDates removed by user request
    // update counters
    const passed = parsed.items.length; const failed = parsed.errors.length;
    const spass = $('qa-passed'); const sfail = $('qa-failed'); if(spass) spass.textContent=passed; if(sfail) sfail.textContent=failed;
    // emit opp:summary for other listeners
    try{ window.dispatchEvent(new CustomEvent('opp:summary',{detail:{count:passed}})); }catch{}
  // show a temporary heartbeat indicator with number of rows added
    try{
      const existing = document.getElementById('anax-heartbeat');
      if(existing) existing.remove();
      const hb = document.createElement('div'); hb.id = 'anax-heartbeat';
      const addedCount = parsed.items.length || 0;
      hb.setAttribute('role','status');
      hb.style.position = 'fixed';
      hb.style.right = '18px';
      hb.style.bottom = '18px';
      hb.style.zIndex = 99999;
      hb.style.pointerEvents = 'none';
      hb.style.display = 'flex';
      hb.style.flexDirection = 'column';
      hb.style.alignItems = 'center';
      hb.style.justifyContent = 'center';
      hb.style.width = '84px';
      hb.style.height = '84px';
      hb.style.borderRadius = '999px';
      hb.style.background = 'rgba(255,20,85,0.12)';
      hb.style.backdropFilter = 'blur(4px)';
      hb.style.transition = 'transform 0.12s linear';
      // heart element
      const heart = document.createElement('div');
      heart.textContent = '❤';
      heart.style.fontSize = '34px';
      heart.style.lineHeight = '1';
      heart.style.color = '#ff2d6f';
      heart.style.textShadow = '0 0 6px rgba(255,45,111,0.6)';
      heart.style.transform = 'scale(1)';
      heart.style.transition = 'transform 0.18s ease-in-out';
      // count label
      const lbl = document.createElement('div'); lbl.textContent = String(addedCount); lbl.style.fontSize='12px'; lbl.style.color='#ffd6e6'; lbl.style.marginTop='6px';
      hb.appendChild(heart); hb.appendChild(lbl);
      document.body.appendChild(hb);
      // pulse for 5 seconds
      let t = 0; const maxT = 5000; const interval = 500; const iv = setInterval(()=>{
        // pulse scale
        heart.style.transform = 'scale(1.35)';
        setTimeout(()=> heart.style.transform = 'scale(1)', 140);
        t += interval; if(t >= maxT){ clearInterval(iv); try{ hb.remove(); }catch{} }
      }, interval);
    }catch(e){ /* ignore heartbeat errors */ }
  try{ createDateFilterUI(); }catch(e){}
  }

  // If parsed items are less than MIN_ROWS, add synthetic rows until between MIN and MAX
  function ensureMinRows(items){
    try{
  // Only synthesize rows when explicitly enabled via URL param or global flag
  const enabledByFlag = (typeof window !== 'undefined' && !!window.__ANAX_SYNTHETIC);
  const enabledByUrl = (typeof location !== 'undefined' && String(location.search||'').includes('injectSample=1'));
  if(!enabledByFlag && !enabledByUrl) return;
  const MIN = 5;
  if(!Array.isArray(items)) return;
  if(items.length >= MIN) return;
      const needed = MIN - items.length;
      const now = new Date();
      for(let i=0;i<needed;i++){
        const idx = items.length + 1;
        const d = new Date(now.getTime() + (i+1)*1000);
  items.push({ id: idx, market: 'AUTO', match: 'Örnek Maç ' + idx, odd1: (1.5 + (i+1)*0.1).toFixed(2), ev: ((i+1)*0.5).toFixed(1), margin: ((i+1)*0.3).toFixed(1), conf: 'Med' });
      }
    }catch(e){}
  }

  // bind analyze button (local behavior) without changing UI layout
  function bind(){ 
    // Prefer exact '#anax' (visible primary button) but fall back to other selectors
    const BTN_SELECTORS = ['#anax','#analyze-btn','#analyzeBtn','#analyze','button[data-action="analyze"]'];
    let btn = null;
    for(const s of BTN_SELECTORS){ try{ const found = document.querySelector(s); if(found){ btn = found; break; } }catch{} }
    if(!btn){
      // nothing found — ensure we still have a document-level fallback
      attachDocumentFallback();
      return;
    }
    // ensure pointer events (in case CSS or overlay blocked it)
    try{ btn.style.pointerEvents = btn.style.pointerEvents || 'auto'; btn.removeAttribute('disabled'); }catch(e){}
    // idempotent binding guard
    if(btn.__anax_bound) return; btn.__anax_bound = true;
    btn.addEventListener('click', (e)=>{ e.preventDefault(); // run local analysis first
      try{
        // create an AbortController for this run so UI can cancel if needed
        try{ if(window.__anax_last_controller && window.__anax_last_controller.abort){ try{ window.__anax_last_controller.abort(); }catch(_){} } }catch(e){}
        const controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        if(controller) window.__anax_last_controller = controller;
        // 1) perform a guarded local analyze (with timeout)
        const TIMEOUT_MS = 8000;
        let finished = false;
        const tOut = setTimeout(()=>{
          if(!finished){ showFailures(['İşlem zaman aşımına uğradı.','Lütfen daha küçük bir girdi deneyin veya tekrar deneyin.']); if(controller) try{ controller.abort(); }catch(e){} }
        }, TIMEOUT_MS);
        // wrap analyze in safeAnalyze if available via fixups
        const safe = (window.__anax_fixups && window.__anax_fixups.safeAnalyze) ? window.__anax_fixups.safeAnalyze : function(fn){ try{ return fn(); }catch(e){ console.error(e); return {ok:false,error:String(e)}; } };
        const res = safe(function(){ return doAnalyze(false); });
        finished = true; clearTimeout(tOut);
        // 2) call orchestrator if present (central coordinator); pass abort signal if available
        try{
          if(window.orchestrator && typeof window.orchestrator.runPipeline === 'function'){
            const inxEl = (function(){ const s = findInxElement(); return s? s.el : null; })();
            const txt = inxEl ? (inxEl.value||inxEl.textContent||'') : '';
            const opts = {};
            if(controller) opts.abortSignal = controller.signal;
            // orchestrator should handle timeouts and async lifecycle itself
            window.orchestrator.runPipeline(String(txt||''), opts);
          }
        }catch(e){ console.warn('orchestrator call failed',e); }
      }catch(err){ showFailures([String(err),'Parser hata verdi','Lütfen formatı kontrol edin']); }
      // also trigger remote server if available (existing anax_button_bind handles it)
    });
    // also attach a lightweight document-level fallback in case the button is inside a shadow/overlay
    attachDocumentFallback();
  }

  function attachDocumentFallback(){
    if(window.__anax_doc_fallback) return; window.__anax_doc_fallback = true;
    // capture phase to catch early
    document.addEventListener('click', function(ev){
      try{
        const t = ev.target;
        if(!t) return;
        // direct id match or within element with id 'anax'
        if(t.id === 'anax' || (t.closest && t.closest('#anax'))){
          ev.preventDefault(); ev.stopPropagation();
          // small defer to let other handlers settle
          setTimeout(()=>{ try{ doAnalyze(false); }catch(e){ console.error('anax fallback error',e); } }, 0);
        }
      }catch(e){/* ignore */}
    }, true);
    // keyboard fallback: Alt+A triggers analysis (helps when mouse events are blocked)
    document.addEventListener('keydown', function(e){
      try{ if((e.altKey || e.metaKey) && (e.key === 'a' || e.key === 'A')){ e.preventDefault(); setTimeout(()=>{ try{ doAnalyze(false); }catch(e){} },0); } }catch(e){}
    });
  }

  // --- Robustness helpers ---
  const __DEBUG = false; // set to true for verbose console logs during debugging
  function logDebug(){ if(!__DEBUG) return; console.debug.apply(console, arguments); }

  // Ensure the visible button is interactable: pointer-events, tabindex, role, z-index
  function ensureButtonInteractive(btn){
    try{
      if(!btn) return;
      btn.style.pointerEvents = btn.style.pointerEvents || 'auto';
      btn.style.zIndex = btn.style.zIndex || 9999;
      if(!btn.hasAttribute('role')) btn.setAttribute('role','button');
      if(!btn.hasAttribute('tabindex')) btn.setAttribute('tabindex','0');
      // if CSS overlay still intercepts, bring to front visually
      btn.style.position = btn.style.position || 'relative';
      logDebug('ensured interactive for', btn);
    }catch(e){ /* ignore */ }
  }

  // Observe DOM for late-inserted buttons (single observer shared)
  let __anax_observer_installed = false;
  function installMutationObserverIfNeeded(){
    if(__anax_observer_installed) return; __anax_observer_installed = true;
    try{
      const mo = new MutationObserver((mutations)=>{
        for(const m of mutations){
          for(const n of m.addedNodes || []){
            try{
              if(!(n instanceof Element)) continue;
              if(n.id === 'anax' || n.querySelector && n.querySelector('#anax')){
                logDebug('mutation found anax');
                // attempt to bind immediately
                bind();
                return;
              }
            }catch(e){}
          }
        }
      });
      mo.observe(document.documentElement || document.body, { childList:true, subtree:true });
      logDebug('anax mutation observer installed');
    }catch(e){ /* ignore */ }
  }

  // Self-test API: run quick diagnostics and optionally simulate a click
  function selfTest(simulateClick){
    const btn = document.getElementById('anax');
    const ta = (function(){ const s = findInxElement(); return s ? s.el : null; })();
    const diagnostics = {
      anax_present: !!btn,
      inx_present: !!ta,
      anax_bound: !!(btn && btn.__anax_bound),
      doc_fallback: !!window.__anax_doc_fallback,
      mutation_observer: !!__anax_observer_installed
    };
    try{ console.info('ANAX selfTest', diagnostics); }catch(e){}
    if(simulateClick && btn){ try{ btn.click(); }catch(e){ try{ doAnalyze(false); }catch(e){} } }
    return diagnostics;
  }

  // expose a safe self-test
  try{ if(typeof window !== 'undefined'){ window.__anax_self_test = selfTest; } }catch(e){}
  function ensureUiContainers(){
    try{
      if(!document.getElementById('qaReport')){
        const r=document.createElement('div'); r.id='qaReport'; r.style.display='none'; document.body.appendChild(r);
      }
      if(!document.getElementById('qa-passed')){
        const p=document.createElement('span'); p.id='qa-passed'; p.textContent='0'; p.style.display='none'; document.body.appendChild(p);
      }
      if(!document.getElementById('qa-failed')){
        const f=document.createElement('span'); f.id='qa-failed'; f.textContent='0'; f.style.display='none'; document.body.appendChild(f);
      }
      if(!document.getElementById('oppAggTbody')){
        const table = document.createElement('table'); table.id='oppAggTable'; table.style.display='none';
        const tbody = document.createElement('tbody'); tbody.id='oppAggTbody'; table.appendChild(tbody); document.body.appendChild(table);
      }
    }catch(e){}
  }
  if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded', bind, {once:true}); } else { bind(); }
  try{ ensureUiContainers(); }catch(e){}
  // test hook: allow direct trigger in test environments
  try{ if(typeof window !== 'undefined'){ window.__anax_trigger = function(){ try{ doAnalyze(false); }catch(e){ console.error('anax_trigger error',e);} }; } }catch{};
})();
