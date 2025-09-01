// Lightweight runtime fixes for ANALIZ button UX and robustness.
(function(){
  if (typeof window === 'undefined') return; // node-safe

  const ANAX = {};

  // 1) Ensure INX has data, otherwise inject sampleData if available
  ANAX.ensureInxHasData = function(sampleText){
    const selectors = ["#oranMetni","#inputOran","textarea[name='oranMetni']","#inx","#anaxInput"];
    const el = selectors.map(s=>document.querySelector(s)).find(Boolean);
    if (!el) return false;
    const v = (el.value || el.textContent || '').trim();
    if (v.length === 0 && sampleText) {
      if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') el.value = sampleText; else el.textContent = sampleText;
      el.dispatchEvent(new Event('input'));
      return true;
    }
    return !!v;
  };

  // 2) Bind analyze button with tolerant selectors
  ANAX.bindAnalyzeTolerant = function(handler){
    const btnSelectors = ["#btnAnalyze","#anax","button[data-action='analyze']","button.anax","#btnAnalis","button[name='anax']"];
    const attached = [];
    btnSelectors.forEach(s=>{ const b = document.querySelector(s); if (b && !b.dataset.anaxBound) { b.addEventListener('click', handler); b.dataset.anaxBound='1'; attached.push(s); }});
    return attached;
  };

  // 3) Safe bind on load (DOMContentLoaded + MutationObserver fallback)
  ANAX.safeBindOnLoad = function(init){
    if (document.readyState === 'complete' || document.readyState === 'interactive') { init(); return; }
    document.addEventListener('DOMContentLoaded', init);
    const mo = new MutationObserver((m)=>{
      if (document.querySelector('body')) { init(); mo.disconnect(); }
    });
    mo.observe(document.documentElement || document, {childList:true, subtree:true});
  };

  // 4) Wrap analyze routine with try/catch and report failures
  ANAX.safeAnalyze = function(fn){
    try {
      return fn();
    } catch (err) {
      console.error('[ANAX] parse error', err);
      ANAX.reportDiagnostic('Parse error: '+(err && err.message));
      return {ok:false, error: String(err)};
    }
  };

  // 5) Ensure module fallbacks (detect missing global functions/modules and provide simple emulation)
  ANAX.ensureModuleFallbacks = function(){
    const missing = [];
    if (typeof window.opportunityEngine === 'undefined') {
      window.opportunityEngine = { find: ()=>[] };
      missing.push('opportunity_engine.js');
    }
    return missing;
  };

  // 8) incremental parse: small chunk parser (example)
  ANAX.incrementalParse = function(text, onChunk){
    const lines = text.split(/\r?\n/);
    for (let i=0;i<lines.length;i+=200){
      const chunk = lines.slice(i, i+200).join('\n');
      onChunk(chunk, i/200);
    }
  };

  // 9) normalize input text
  ANAX.normalizeInputText = function(text){
    if (!text) return text;
    return text.replace(/\r/g,'').replace(/\u00A0/g,' ').trim();
  };

  // 10) ensure button visible
  ANAX.ensureButtonVisible = function(selector){
    const b = document.querySelector(selector || '#anax') || document.querySelector('#btnAnalyze');
    if (!b) return false;
    const st = window.getComputedStyle(b);
    if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity||1)===0) {
      b.style.display='inline-block'; b.style.visibility='visible'; b.style.opacity=1; return 'fixed';
    }
    return 'ok';
  };

  // 12) Install global handlers
  ANAX.installGlobalHandlers = function(){
    window.addEventListener('unhandledrejection', e=>{ console.warn('[ANAX] unhandledRejection', e.reason); ANAX.reportDiagnostic('unhandledRejection: '+String(e.reason)); });
    window.addEventListener('error', e=>{ console.warn('[ANAX] window error', e.message); ANAX.reportDiagnostic('error: '+e.message); });
  };

  // 13) ensure table mount point
  ANAX.ensureTableMount = function(){
    const mount = document.querySelector('#firsatlar') || document.querySelector('#anaxTable') || document.querySelector('table[data-anax]');
    if (!mount) {
      const panel = document.createElement('div'); panel.id='anax-mount'; panel.innerHTML='<table id="anaxTable" data-anax><thead></thead><tbody></tbody></table>'; document.body.appendChild(panel); return panel;
    }
    return mount;
  };

  // 17) protect empty view when filters hide everything
  ANAX.protectEmptyView = function(){
    const tbody = document.querySelector('#anaxTable tbody') || document.querySelector('#firsatlar tbody');
    if (!tbody) return;
    if (tbody.children.length === 0) {
      const tr = document.createElement('tr'); tr.className='anax-empty'; tr.innerHTML='<td colspan="10">Sonuç bulunamadı — filtreleri temizleyin veya örnek veriyi yükleyin.</td>'; tbody.appendChild(tr);
    }
  };

  // 18) Programmatic tooltip support
  ANAX.programmaticTooltip = function(row){
    if (!row) return;
    row.dispatchEvent(new MouseEvent('mouseover', {bubbles:true, cancelable:true}));
  };

  // 19) heartbeat and self-test
  ANAX.heartbeatAndSelfTest = function(){
    let hb = document.querySelector('#anax-heartbeat');
    if (!hb) { hb = document.createElement('div'); hb.id='anax-heartbeat'; hb.textContent='ANAX ✓'; hb.style.position='fixed'; hb.style.right='8px'; hb.style.bottom='8px'; hb.style.padding='6px'; hb.style.background='#0b6'; hb.style.color='#012'; document.body.appendChild(hb); }
    setTimeout(()=>{ if (hb && hb.parentNode) hb.parentNode.removeChild(hb); }, 7000);
    window.__anax_self_test = function(){ return {hbPresent: !!document.querySelector('#anax-heartbeat')}; };
  };

  // 20) diagnostic panel
  // diagnostics now include optional severity and improved UI
  ANAX._diagnostics = [];
  ANAX.reportDiagnostic = function(msg, severity){
    // severity: 'info'|'warn'|'error'
    const entry = {t:new Date().toISOString(), m: String(msg), s: severity||'info'};
    ANAX._diagnostics.unshift(entry);
    ANAX._diagnostics = ANAX._diagnostics.slice(0,200);
    ANAX.renderDiagnosticPanel();
    // auto-export on error when feature flag enabled
    try{
      if (entry.s === 'error' && window.__ANAX_AUTO_EXPORT_ON_ERROR) {
        const blob = new Blob([JSON.stringify(ANAX._diagnostics, null, 2)], {type:'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href=url; a.download='anax-diagnostics-auto.json'; document.body.appendChild(a); a.click(); a.remove();
      }
    }catch(e){}
  };

  ANAX.renderDiagnosticPanel = function(){
    let p = document.querySelector('#anax-diagnostics');
    if (!p) {
      p = document.createElement('div'); p.id='anax-diagnostics';
      p.style.position='fixed'; p.style.left='12px'; p.style.bottom='12px'; p.style.maxWidth='480px'; p.style.background='linear-gradient(180deg, rgba(32,33,36,0.96), rgba(18,18,20,0.96))'; p.style.color='#e6edf3'; p.style.padding='10px'; p.style.fontSize='13px'; p.style.zIndex=999999; p.style.border='1px solid rgba(255,255,255,0.06)'; p.style.borderRadius='8px'; document.body.appendChild(p);
    }
    const top3 = ANAX._diagnostics.slice(0,3);
    const list = top3.map(d=>`<li><strong>[${d.s}]</strong> ${d.m}</li>`).join('');
    p.innerHTML = `
      <div class="anax-diagnostics-header">
        <strong class="anax-diagnostics-title">ANAX Diagnostics</strong>
        <div class="anax-diagnostics-actions">
          <button id="anax-diagnostics-export">Export</button>
          <button id="anax-diagnostics-toggle">Detay</button>
          <button id="anax-diagnostics-cancel" class="anax-diagnostics-cancel">İptal</button>
        </div>
      </div>
      <ol class="anax-diagnostics-list">${list}</ol>
      <div id="anax-diagnostics-details" class="anax-diagnostics-details" style="display:none"></div>
    `;
    // apply safe styles via JS to avoid inline property lint issues
    try{
      const header = p.querySelector('.anax-diagnostics-header'); if(header){ header.style.display='flex'; header.style.alignItems='center'; header.style.justifyContent='space-between'; header.style.marginBottom='8px'; }
      const title = p.querySelector('.anax-diagnostics-title'); if(title) title.style.fontSize='14px';
      const actions = p.querySelector('.anax-diagnostics-actions'); if(actions) actions.style.display='flex';
      const expBtn = p.querySelector('#anax-diagnostics-export'); if(expBtn) expBtn.style.marginInlineEnd='6px';
      const cancelBtn = p.querySelector('#anax-diagnostics-cancel'); if(cancelBtn){ cancelBtn.style.marginInlineStart='8px'; cancelBtn.style.color='#fff'; cancelBtn.style.background='#a00'; cancelBtn.style.border='0'; cancelBtn.style.padding='6px'; cancelBtn.style.borderRadius='4px'; }
      const ol = p.querySelector('.anax-diagnostics-list'); if(ol){ ol.style.listStyle='decimal'; ol.style.paddingInlineStart='18px'; ol.style.margin='0'; }
      const details = p.querySelector('.anax-diagnostics-details'); if(details){ details.style.marginTop='8px'; details.style.maxHeight='220px'; details.style.overflow='auto'; details.style.background='rgba(0,0,0,0.2)'; details.style.padding='8px'; details.style.borderRadius='6px'; }
      // style list items
      const lis = p.querySelectorAll('.anax-diagnostics-list li'); lis.forEach(li=>{ li.style.marginBottom='6px'; li.style.padding='6px'; li.style.borderRadius='6px'; li.style.background='rgba(255,255,255,0.02)'; });
    }catch(e){}
    // export
    const exp = p.querySelector('#anax-diagnostics-export'); if(exp){ exp.addEventListener('click', ()=>{
      const blob = new Blob([JSON.stringify(ANAX._diagnostics, null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href=url; a.download='anax-diagnostics.json'; document.body.appendChild(a); a.click(); a.remove();
    }); }
    // toggle details
    const tog = p.querySelector('#anax-diagnostics-toggle'); if(tog){ tog.addEventListener('click', ()=>{
      const d = p.querySelector('#anax-diagnostics-details'); if(!d) return; if(d.style.display==='none'){ d.style.display='block'; d.textContent = JSON.stringify(ANAX._diagnostics, null, 2); } else { d.style.display='none'; }
    }); }
    // cancel button: abort last running pipeline if exists
    const canc = p.querySelector('#anax-diagnostics-cancel'); if(canc){ canc.addEventListener('click', ()=>{
      try{ if(window.__anax_last_controller instanceof AbortController){ window.__anax_last_controller.abort(); ANAX.reportDiagnostic('Kullanıcı tarafından iptal edildi', 'info'); } else { ANAX.reportDiagnostic('İptal edilebilecek aktif bir işlem yok', 'warn'); } }catch(e){}}
    ); }
  };

  // expose
  window.__anax_fixups = ANAX;
  // auto-install global handlers
  ANAX.installGlobalHandlers();

})();
