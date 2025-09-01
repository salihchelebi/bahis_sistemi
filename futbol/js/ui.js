import { withParenNote } from '../../yedek/futbol/js/ui_nlg_render.js';
import { runQA } from '../../yedek/futbol/js/testekekibi.js';
import { approvePublish } from './ceo.js';
import { metaphors } from '../../yedek/futbol/js/turkceci_tooltip_helper.js';
import { summarizeQA } from './raporcu.js'; // raporcu.js'nin var olduğunu varsayıyoruz

// Değişmeyen yardımcılar/filtre alanı değişkenleri
    const $ = (s,d=document)=>d.querySelector(s);
    const EPS = 1e-12;
    const cfg = { edgeG:2.0, edgeY:0.0, kHigh:1.0, kMid:0.25 };
    let allRows=[], sortKey='edge', sortDir=-1, pageIdx=0, pageSize=100, colVis={};
// Güvenli sarmalayıcılar
const safeApplyFilters = (rows)=> (typeof window.applyFilters==='function' ? window.applyFilters(rows) : rows);
const safeUpdatePager = (rows)=> { if (typeof window.updatePager==='function') window.updatePager(rows); };
const safeAcquireData = async ()=> (typeof window.acquireData==='function' ? await window.acquireData() : []);
// metaphors sonuçları için basit cache
const _metaCache = new Map();
const META_CACHE_MAX = 200;
function ensureMetaCacheBudget(){
  if (_metaCache.size > META_CACHE_MAX) {
    const it = _metaCache.keys().next();
    if (!it.done) _metaCache.delete(it.value);
  }
}
// Analiz debounce bayrağı
let _analyzing = false;
// debounce state
let _analyzeDebounceTimer = null;
// Kalıcılık anahtarları
const COL_VIS_KEY = 'bahis.colVis';

// URL ve durum
function loadConfigFromURL(){
  try{
    const sp=new URL(location.href).searchParams;
    const s=sp.get('sort');
    const d=sp.get('dir');
    if(s) sortKey=s;
    if(d==='asc'||d==='desc') sortDir=(d==='asc'?1:-1);
    // Yeni: page ve ps desteği
    const p = Number(sp.get('page'));
    const ps = Number(sp.get('ps'));
    if (Number.isFinite(p) && p>=0) pageIdx = p|0;
    if (Number.isFinite(ps) && ps>0) pageSize = ps|0;
  }catch(e){console.warn('Data load step failed', e)} // gem9
}
// setStatus fonksiyonunu üst seviyeye taşı
function setStatus(msg, ok=true){
  try{
    const el=$('#status');
    if(el){
      el.textContent=msg;
      el.style.color= ok?'#2b6':'#c33';
    }
    const aria=$('#aria-live');
    if(aria){
      aria.textContent=msg;
    }
  }catch(e){console.warn('Data load step failed', e)} // gem9
}

// Güvenlik: sanitize ve normalize
const MAX_CELL_LEN=140, CODE_BLOCK_RE = /[{;][^]{0,200}[{};][^]{0,200}[{};]/; // yoğun süslü/; dizisi
const SUSPICIOUS_RE = /<|<\/|script\b|function\s|\breturn\b|\bconst\b|\blet\b|window\.|document\.|import\(|=>/i;
const toPlain=s=>String(s??'').replace(/[\r\n\t]+/g,' ').trim();
const isSuspicious=s=>SUSPICIOUS_RE.test(String(s??''));
const sanitizeCell = s => {
  const p = toPlain(s);
  if (!p) return '−';
  if (SUSPICIOUS_RE.test(p) || CODE_BLOCK_RE.test(p)) return '—';
  return p.length>MAX_CELL_LEN ? (p.slice(0,MAX_CELL_LEN)+'…') : p;
};

function normalizeRows(rows){
  if(!Array.isArray(rows)) return [];
  const out=[]; for(const r of rows){ if(!r||typeof r!=='object'||Array.isArray(r)) continue;
    const rr={...r}; ['market','selection','tags','notes','state','source'].forEach(k=> rr[k]=sanitizeCell(rr[k]));
    // minute artık sayısal alanda
    ['prob','fair','book','edge','kelly','ev','minute'].forEach(k=> rr[k]=Number.isFinite(+rr[k])?+rr[k]:NaN);
    out.push(rr);
  } return out;
}

// gem1
// Veri kaynak zinciri
async function loadBahxData() {
  try {
    // prefer packaged txt in ./txt — UI should not embed bahx content
    const res = await fetch('./txt/xx-bahis-oranlari.txt', { cache: 'no-store' });
    if (res.ok) {
      const txt = (await res.text()).trim();
      if (txt) return txt;
    }
  } catch (e) { console.warn('bahx load failed', e); }
  return null;
}
    let __dataLoadOnce=false;
    async function loadInputChain(){
      try{
        const ta = $('#src-input');
        if(!ta) return;
        // 1) Kullanıcı girişi öncelikli
        // gem4
        if(ta.value && ta.value.trim().length>0){ __dataLoadOnce = true; return; }
        // gem5
        if(__dataLoadOnce) return;

        // 2) bahx: /test/xx-bahis-oranlari.txt
        try{
          const res = await fetch('../test/xx-bahis-oranlari.txt', {cache:'no-store'});
          if(res.ok){
            const txt = (await res.text()).trim();
            if(txt){ ta.value = txt; __dataLoadOnce = true; return; }
          }
        }catch(e){console.warn('Data load step failed', e)} // gem9

        // gem2
// 3) sd.js
        try{
          const mod = await import('./sd.js');
          const txt = String(mod?.SampleData?.text||'').trim();
          if(txt){ ta.value = txt; __dataLoadOnce = true; return; }
        }catch(e){console.warn('Data load step failed', e)} // gem9

        // gem3
// 4) sampleData.js
        try{
          const mod2 = await import('./sampleData.js');
          const txt2 = String(mod2?.SampleData?.text||'').trim();
          if(txt2){ ta.value = txt2; __dataLoadOnce = true; return; }
        }catch(e){console.warn('Data load step failed', e)} // gem9

        // 5) loadBahxData son fallback
        try{
          const txt3 = await loadBahxData();
          if(txt3){ ta.value = txt3; __dataLoadOnce = true; return; }
        }catch(e){console.warn('Data load step failed', e)} // gem9

        // safety: clear large stray text nodes outside src-box to prevent bahx leakage
        try{
          const nodes = Array.from(document.body.querySelectorAll('p,div,span'));
          for(const n of nodes){
            if(n.closest && n.closest('#src-box')) continue;
            const t = (n.textContent||'').trim();
            if(t.length > 300){ try{ n.textContent = ''; }catch(_){} }
          }
        }catch(e){}

      }catch(e){console.warn('Data load step failed', e)} // gem9
    }

    // Orchestrator/regex düzleştiriciler;
    function flattenMarkets(markets, sourceLabel){
      const rows=[];
      for(const m of markets){
        const sels = Array.isArray(m?.selections)?m.selections:[];
        for(const s of sels){
          const p = s?.extra?.fusedProb ?? s?.prob ?? 0;
          const fair = s?.extra?.fair ?? (1/Math.max(EPS, p));
          const book = s?.odd ?? s?.price ?? NaN;
          const edge = (Number.isFinite(book)? (p*book-1)*100 : NaN);
          const kelly = (s?.extra?.kelly ?? 0)*100;
          const ev = Number.isFinite(book)? (p*book-1) : NaN;
          rows.push({
            market: m?.key || m?.market || 'N/A',
            selection: s?.name || s?.sel || s?.key || 'N/A',
            prob: p, fair, book, edge, kelly, ev,
            minute: m?.state?.minute ?? '', state: m?.state? JSON.stringify(m.state):'',
            tags: (m?.tags||[]).join(','),
            notes: m?.notes||'',
            source: m?.source || sourceLabel || ''
          });
        }
      } return rows;
    }

    // Unsafe innerHTML enjeksiyonunu engelle (yalnız #body için)
    (function hardenTBody(){
      const tb = document.getElementById('body');
      if(!tb) return;
      try{
        // innerHTML setter’ını bloke et
        try{ Object.defineProperty(tb,'innerHTML',{ configurable:true, enumerable:false, get(){ return ''; }, set(v){ /* block */ } }); }catch(e){console.warn('Data load step failed', e)} // gem9
        // insertAdjacentHTML’ü bloke et
        try{ tb.insertAdjacentHTML = function(){ /* block */ }; }catch(e){console.warn('Data load step failed', e)} // gem9
      }catch(e){console.warn('Data load step failed', e)} // gem9
    })();

    // Yeni sayfalama yardımcıları
    function getPageRange(){
      const start = pageIdx * pageSize;
      const end = start + pageSize;
      return { start, end };
    }
    function pageSlice(arr){
      const { start, end } = getPageRange();
      return Array.isArray(arr) ? arr.slice(start, end) : [];
    }
    // Sayfalama koruması
    function getTotalPages(total){ return Math.max(1, Math.ceil(Math.max(0,total)/Math.max(1,pageSize))); }
    function clampPageIdx(total){
      const maxIdx = getTotalPages(total) - 1;
      pageIdx = Math.min(Math.max(0, pageIdx), maxIdx);
    }
    // Yeni: pageSize için güvenli sınırlama
    function safeSetPageSize(ps){
      const v = Number(ps);
      if (Number.isFinite(v) && v>0){
        pageSize = Math.min(1000, Math.max(1, v|0));
      }
    }

    // Sıralama yardımcıları
    const ALLOWED_SORT_KEYS = new Set(['market','selection','prob','fair','book','edge','kelly','ev','risk','minute','state','tags','notes','source']);
    function riskRank(edgeValue){
      const e = +edgeValue || 0;
      return (e >= cfg.edgeG) ? 2 : (e >= cfg.edgeY) ? 1 : 0;
    }
    function sortRows(rows){
      try{
        const k0 = sortKey;
        const k = ALLOWED_SORT_KEYS.has(k0) ? k0 : 'edge';
        const d = sortDir;
        const numKeys = new Set(['prob','fair','book','edge','kelly','ev','minute']);
        const arr = Array.isArray(rows) ? [...rows] : [];
        arr.sort((a,b)=>{
          if (k === 'risk') return d * (riskRank(b?.edge) - riskRank(a?.edge));
          const av = a?.[k]; const bv = b?.[k];
          if (numKeys.has(k)) {
            const na = +av; const nb = +bv;
            if (Number.isFinite(na) && Number.isFinite(nb)) return d * (nb - na);
            if (Number.isFinite(na)) return -d;
            if (Number.isFinite(nb)) return d;
            return 0;
          } else {
            const sa = String(av??'').toLowerCase();
            const sb = String(bv??'').toLowerCase();
            if (sa<sb) return d;
            if (sa>sb) return -d;
            return 0;
          }
        });
        return arr;
      }catch(_){ return rows||[]; }
    }

    // URL durum senkronizasyonu
    function syncURLQuery(){
      try{
        const url = new URL(location.href);
        url.searchParams.set('sort', sortKey);
        // Düzeltme: dir eşleşmesi (sortDir<0 => desc, aksi asc)
        url.searchParams.set('dir', sortDir<0 ? 'desc':'asc');
        url.searchParams.set('page', String(pageIdx));
        url.searchParams.set('ps', String(pageSize));
        history.replaceState(null, '', url.toString());
      }catch(_){}
    }

    // Tek noktadan pipeline
    function announceRenderCount(total, sliceCount){
      try{
        const aria=$('#aria-live');
        if (aria){
          const pageInfo = `Sayfa ${pageIdx+1}/${getTotalPages(total)} • Gösterilen ${sliceCount}/${total}`;
          aria.textContent = pageInfo;
        }
      }catch(_){}
    }
    function reflowAndRender(baseRows = allRows){
      const f = safeApplyFilters(baseRows||[]);
      const s = sortRows(f);
      clampPageIdx(s.length);
      safeUpdatePager(s);
      const sliced = pageSlice(s);
      render(sliced);
      updateSortIndicators?.();
      announceRenderCount(s.length, sliced.length);
      syncURLQuery();
    }
    window.reflowAndRender = reflowAndRender;

// Güvenli tekil render
window.printAndRender = undefined; // eski olası bağlayıcıyı devre dışı bırak
const VIRTUALIZATION_THRESHOLD = 200; // 200 satırdan sonra sanallaştırmayı etkinleştir
// NOTE: Duplicate helper definitions (getPageRange, pageSlice, ALLOWED_SORT_KEYS, sortRows)
// were removed here to avoid block-scoped re-declaration errors. The file already
// defines these helpers earlier; the renderer will use the first definitions.

    // render: named + global köprü
    function render(rows){
      try{
        rows = normalizeRows(Array.isArray(rows)?rows:[]);
        const tb = document.getElementById('body'); if(!tb) return;
        // Yine de olası kirlenmiş tabloyu temizle
        while(tb.firstChild) tb.removeChild(tb.firstChild);
        const frag = document.createDocumentFragment();
        let rowsToRender = rows;
        if (rows.length > VIRTUALIZATION_THRESHOLD) {
          const { start, end } = getPageRange();
          rowsToRender = rows.slice(start, end);
        }
        rowsToRender.forEach(r=>{
          // satır şüpheli alan sayısı (market/selection/tags/notes/state/source)
          const suspiciousCount = ['market','selection','tags','notes','state','source']
            .reduce((n,k)=> n + (sanitizeCell(r[k])==='—' ? 1 : 0), 0);
          if (suspiciousCount >= 3) return; // row-skip guard (eşik düzeltildi)

          const e = +r.edge || 0;
          const rk = e >= cfg.edgeG ? 'risk-low' : (e >= cfg.edgeY ? 'risk-mid' : 'risk-high');
          const tr = document.createElement('tr');
          tr.className = rk;

          const cols = [
            { key: 'market', value: r.market },
            { key: 'selection', value: r.selection },
            { key: 'prob', value: Number.isFinite(+r.prob) ? (+r.prob * 100).toFixed(2) : '−' },
            { key: 'fair', value: Number.isFinite(+r.fair) ? (+r.fair).toFixed(2) : '−' },
            { key: 'book', value: Number.isFinite(+r.book) ? (+r.book).toFixed(2) : '−' },
            { key: 'edge', value: Number.isFinite(+r.edge) ? (+r.edge).toFixed(2) : '−' },
            { key: 'kelly', value: Number.isFinite(+r.kelly) ? (+r.kelly).toFixed(2) : '−' },
            { key: 'ev', value: Number.isFinite(+r.ev) ? (+r.ev).toFixed(2) : '−' },
            { key: 'risk', value: (+r.edge||0) >= cfg.edgeG ? '🟢 high' : ((+r.edge||0) >= cfg.edgeY ? '🟡 mid' : '🔴 low') },
            { key: 'minute', value: r.minute ?? '' },
            { key: 'state', value: sanitizeCell(r.state) },
            { key: 'tags', value: sanitizeCell(r.tags) },
            { key: 'notes', value: sanitizeCell(r.notes) },
            { key: 'source', value: sanitizeCell(r.source) }
          ];

          cols.forEach(col => {
            const td = document.createElement('td');
            const sanitizedValue = sanitizeCell(col.value);
            td.textContent = sanitizedValue;
            td.title = sanitizedValue;

            // Yeni: kolon görünürlüğü uygula
            if (colVis && colVis[col.key] === false){ td.style.display = 'none'; }
            if (col.key === 'market') {
              try{
                const key = String(r.market ?? '');
                if (_metaCache.has(key)) {
                  const cached = _metaCache.get(key);
                  td.title = Array.isArray(cached) ? cached.join(' • ') : String(cached ?? sanitizedValue);
                } else {
                  const m = metaphors(key, 'tr');
                  if (m && typeof m.then === 'function') {
                    m.then(meta => {
                      ensureMetaCacheBudget();
                      _metaCache.set(key, meta);
                      td.title = Array.isArray(meta) ? meta.join(' • ') : String(meta ?? '');
                    }).catch(()=>{ /* noop */ });
                  } else {
                    ensureMetaCacheBudget();
                    _metaCache.set(key, m);
                    td.title = Array.isArray(m) ? m.join(' • ') : String(m ?? sanitizedValue);
                  }
                }
              }catch(_){ /* noop */ }
            }
            tr.appendChild(td);
          });

          tr.addEventListener('click', () => tr.classList.toggle('sel'));
          frag.appendChild(tr);
        });
        tb.appendChild(frag);
        updateSortIndicators();
      }catch(e){ console.warn(e); }
    }
    window.render = render;

// Tbody guard (MutationObserver)
(function guardBody(){
  const tb=document.getElementById('body'); if(!tb) return;
  const obs=new MutationObserver(()=>{
    const bad = Array.from(tb.childNodes).some(n=> n.nodeType!==1 || n.nodeName!=='TR');
    if(bad){
      while(tb.firstChild) tb.removeChild(tb.firstChild);
      try{
        reflowAndRender(window.allRows||[]);
      }catch(e){console.warn('Data load step failed', e)} // gem9
    }
  });
  obs.observe(tb,{childList:true,subtree:false,characterData:true});
  window._tbodyGuard=obs;
})();

// Başlık okları
function updateSortIndicators(){
  try{
    const ths = Array.from(document.querySelectorAll('#grid thead th'));
    ths.forEach(th=>{
      const k = th.getAttribute('data-k'); if(!k) return;
      const base = th.textContent.replace(/[ ▲▼]+$/,'');
      th.textContent = base + (k===sortKey ? (sortDir<0 ? ' ▲' : ' ▼') : '');
    });
  }catch(e){console.warn('Data load step failed', e)} // gem9
}
// Başlık click → sort + ok güncelle (DOMContentLoaded sonrası ve idempotent)
function bindHeaderSorters(){
  if (window._headerSortersBound) return;
  window._headerSortersBound = true;
  const ths = document.querySelectorAll('#grid thead th');
  ths.forEach(th=>{
    const handler = ()=>{
      const k = th.getAttribute('data-k'); if(!k) return;
      sortDir = (sortKey===k ? -sortDir : -1); sortKey = k;
      reflowAndRender(allRows||[]);
    };
    th.addEventListener('click', handler, { passive:true });
    // Klavye erişilebilirliği: Enter/Space
    th.addEventListener('keydown', (ev)=>{
      if (ev.key==='Enter' || ev.key===' ') { ev.preventDefault(); handler(); }
    });
    th.setAttribute('tabindex','0');
    th.setAttribute('role','button');
    th.setAttribute('aria-label', (th.textContent||'').trim() + ' sütununa göre sırala');
  });
}

// Kolon panelini dış tıklamada kapat (idempotent)
    document.addEventListener('click', (e)=>{
      const panel = document.getElementById('col-panel');
      const btn = document.getElementById('col-chooser');
      if (!panel) return;
      if (panel.style.display==='block' && !panel.contains(e.target) && e.target!==btn){
        panel.style.display='none';
      }
    }, { passive:true });

    // Kolon görünürlüğünü dışarı aç (kalıcılık ile)
    function setColVisibility(key, visible){
      colVis = { ...colVis, [key]: !!visible };
      try{ localStorage.setItem(COL_VIS_KEY, JSON.stringify(colVis)); }catch(_){}
      reflowAndRender(allRows||[]);
    }
    window.setColVisibility = setColVisibility;
    function loadColVisLocal(){
      try{
        const raw = localStorage.getItem(COL_VIS_KEY);
        if (raw) colVis = { ...colVis, ...(JSON.parse(raw)||{}) };
      }catch(_){}
    }

    // Satır seçimlerini temizlemek için yardımcı
    function clearSelection(){
      try{
        document.querySelectorAll('#body tr.sel').forEach(tr=> tr.classList.remove('sel'));
      }catch(_){}
    }
    window.clearSelection = clearSelection;

    // Sayfa/sayfa boyutu setter’ları (global)
    function setPage(i){
      pageIdx = Math.max(0, Number(i)|0);
      reflowAndRender(allRows||[]);
    }
    function setPageSize(ps){
      safeSetPageSize(ps);
      clampPageIdx( (allRows||[]).length );
      reflowAndRender(allRows||[]);
    }
    window.setPage = setPage;
    window.setPageSize = setPageSize;

    // Analiz akışında sayfalamayı başa al
    async function analyzeAndRender(){
      try{
        if (_analyzing) return;
        _analyzing = true;
        const btn = document.getElementById('analyze-btn'); btn?.setAttribute('disabled','');
        setStatus('Analiz başlıyor…');
        const ta = $('#src-input');
        // Ensure input chain completed or wait briefly for it
        // Wait up to 2s for loadInputChain to populate src-input when empty
        const startWait = Date.now();
        while((!ta || !String(ta.value||'').trim()) && (Date.now() - startWait) < 2000) {
          try{ await loadInputChain(); }catch(_){}
          // small yield
          await new Promise(r=>setTimeout(r,120));
        }
        // gem6
        const txt = String(ta?.value||'').trim();
        // gem7
        let rows = [];

        // orchestrator varsa kullan
        try{
          const orch = await import('./orchestrator.js');
          if(orch?.orchestrateMarkets){
            // gem23
            const run = orch.orchestrateMarkets(txt, null, {});
            if(run?.accepted?.length){ rows = flattenMarkets(run.accepted, 'orchestrator'); }
          }
        }catch(e){console.warn('Data load step failed', e)} // gem9

        // gem12
        // regex fallback (eFootball.js varsa)
        if(rows.length===0){
          try{
            const ef = await import('./eFootball.js');
            if(typeof ef.parseAll === 'function'){
              // gem22
              const model = ef.parseAll(txt);
              // model → satır (pazar bazlı) dönüşümü (asgari alanlar)
              (model?.markets||[]).forEach(m=>{
                (m.selections||[]).forEach(s=>{
                  const p = s.prob ?? s.fusedProb ?? 0;
                  const book = s.odd ?? s.price ?? NaN;
                  rows.push({
                    market: m.key || m.market || 'N/A',
                    selection: s.name || s.sel || 'N/A',
                    prob: p,
                    fair: Number.isFinite(p) && p>0 ? 1/Math.max(EPS,p) : NaN,
                    book,
                    edge: (Number.isFinite(book)? (p*book-1)*100 : NaN),
                    kelly: (s?.kelly ?? 0)*100,
                    ev: Number.isFinite(book)? (p*book-1) : NaN,
                    minute: m?.state?.minute ?? '',
                    state: m?.state ? JSON.stringify(m.state) : '',
                    tags: (m?.tags||[]).join(','),
                    notes: m?.notes || '',
                    source: 'regex'
                  });
                });
              });
            }
          }catch(e){console.warn('Data load step failed', e)} // gem9
        }

        // Fallback hâlâ boşsa mevcut acquireData zinciri
        if(rows.length===0){
          rows = await safeAcquireData();
        }
        allRows = rows;
        pageIdx = 0;
        reflowAndRender(allRows);
        setStatus('Hazır'); // gem20
        // QA tetikleme
        const snapshot = { data: allRows, filters: (window.currentFilters || {}) };
        const qaResult = await runQA(snapshot);
        const qaSummary = summarizeQA(qaResult);
        console.log("QA Özet Raporu:", qaSummary);
      }catch(e){
        console.error(e); setStatus('Analiz hatası: '+(e.message||e), false);
      } finally {
        _analyzing = false;
        const btn = document.getElementById('analyze-btn'); btn?.removeAttribute('disabled');
      }
    }

// Ensure analyze button binding is idempotent and debounced.
function ensureAnalyzeBinding(){
  if (window._analyzeBound) return;
  window._analyzeBound = true;
  const btn = document.getElementById('analyze-btn');
  if(!btn) return;
  const handler = (ev)=>{
    // debounce rapid user clicks (300ms)
    if (_analyzeDebounceTimer) clearTimeout(_analyzeDebounceTimer);
    _analyzeDebounceTimer = setTimeout(()=>{
      try{ analyzeAndRender(); }catch(e){ console.error(e); }
    }, 300);
  };
  btn.addEventListener('click', handler, { passive:true });

  // Expose a test helper that other scripts (or Node-side harness via puppeteer) can call.
  window.__TEST_triggerAnalyze = async function({timeout=5000}={}){
    // ensure input chain executed at least once
    try{
      const ta = $('#src-input');
      if (!ta) throw new Error('src-input not found');
      const start = Date.now();
      while(!String(ta.value||'').trim() && (Date.now()-start) < timeout){
        try{ await loadInputChain(); }catch(_){ }
        await new Promise(r=>setTimeout(r,120));
      }
      // call analyze and await completion
      if (_analyzing) {
        // wait for current run
        while(_analyzing && (Date.now()-start)<timeout) await new Promise(r=>setTimeout(r,80));
      } else {
        analyzeAndRender();
        const start2 = Date.now();
        while(_analyzing && (Date.now()-start2) < timeout) await new Promise(r=>setTimeout(r,80));
      }
      return { ok: true, analyzing: _analyzing };
    }catch(e){ return { ok:false, error: String(e) }; }
  };
}

    // İlk yükleme
    // gem21
    window.addEventListener('DOMContentLoaded', ()=>{
      $('#analyze-btn')?.addEventListener('click', analyzeAndRender);
      loadInputChain().catch(()=>{});
      ensureAnalyzeBinding?.();
      bindHeaderSorters();
      // URL’den gelen değerleri önce yükle
      loadConfigFromURL();
      // URL’den gelen ps değeri varsa normalize et
      safeSetPageSize(pageSize);
      clampPageIdx(0);
      loadColVisLocal();
      // Veri varsa mevcut görünümü uygula
      if ((allRows||[]).length) reflowAndRender(allRows);
      updateSortIndicators();
    });

    // Geri/ileri (popstate) ile URL’den yeniden yükle ve uygula
    window.addEventListener('popstate', ()=>{
      try{
        loadConfigFromURL();
        safeSetPageSize(pageSize);
        clampPageIdx((allRows||[]).length);
        reflowAndRender(allRows||[]);
      }catch(_){}
    });

    // Ayrıca mevcut bootstrap akışı (idempotent)
    if (typeof autoFillSourceText === 'function') { autoFillSourceText().catch(()=>{}); }
    loadPageState?.();
    loadColVis?.();
    loadConfigFromURL?.();

    // [TEMİZLİK]: Yinelenen yardımcı bloklar KALDIRILDI (ikinci kopya)
    // - getPageRange/pageSlice (ikinci kopya)
    // - ALLOWED_SORT_KEYS/sortRows (ikinci kopya)
// debug marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\ui.js'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__batch='iter-2025-08-31-10'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_minor = (module.exports.__iter_minor||0) + 1; module.exports.__tag='iter-2025-08-31-14'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-06:05'; module.exports.__edited_by='iter-batch-35'; } } catch(e) {}
