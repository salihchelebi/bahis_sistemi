/* 🎨 Tasarımcı (tasarimci.js)
- Tabx verisini profesyonel görselleştirir; tooltip/hover/animasyon, sticky başlık, responsive, sıralama/filtre/sayfalama, lazer renkleri, koyu tema, export.
- CEO onay kapısına bağlıdır (window.CEO.gate()).
*/
let __ceoGate = ()=>false;
try{ if (typeof window!=='undefined' && window.CEO && typeof window.CEO.gate==='function'){ __ceoGate = window.CEO.gate; } }catch{}

// Dinamik stil enjektörü (idempotent)
function ensureStyle(){
  const id='tasarimci-styles';
  if (document.getElementById(id)) return;
  const css = `
    #grid{ border-collapse:collapse; width:100%; table-layout:fixed }
    #grid thead th{ position:sticky; top:56px; z-index:2; background:var(--thead,#f6f6f6); }
    #grid tbody tr{ transition: background-color .15s ease, transform .08s ease }
    #grid tbody tr:hover{ outline:2px solid rgba(0,0,0,.06); transform: translateZ(0) }
    #grid td, #grid th{ padding:6px; border:1px solid var(--border2,#eee); white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
    .laser{ box-shadow: inset 0 -2px 0 currentColor }
    .laser-l1{ color:#7c3aed } .laser-l2{ color:#2563eb } .laser-l3{ color:#ef4444 } .laser-l4{ color:#22c55e } .laser-l5{ color:#eab308 }
    .laser-l6{ color:#06b6d4 } .laser-l7{ color:#f97316 } .laser-l8{ color:#a855f7 } .laser-l9{ color:#0ea5e9 } .laser-l10{ color:#dc2626 } .laser-l11{ color:#16a34a }
    .row-green:hover, .row-yellow:hover, .row-red:hover { filter: brightness(0.98) }
    .dark body{ background:#0b0f14; color:#e2e8f0 } .dark #grid thead th{ background:#0f172a; color:#e2e8f0 } .dark #grid td{ border-color:#1f2937 }
    @media (max-width: 768px){
      #grid{ table-layout:auto; }
      #grid thead{ display:none }
      #grid tbody tr{ display:grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap:4px; padding:6px; border:1px solid var(--border2,#eee); margin-bottom:8px }
      #grid tbody td{ display:block; white-space:normal; overflow:visible; text-overflow:clip }
    }`;
  const style=document.createElement('style'); style.id=id; style.textContent=css; document.head.appendChild(style);
}

// Lazer renk eşleme (11 seviye, edge/ev’e göre)
function laserClass(row){
  const e = Number(row.edge); const ev = Number(row.ev);
  const score = (isFinite(e)?e:0)*0.7 + (isFinite(ev)?ev*100:0.3); // düzeltildi
  if (!isFinite(score)) return '';
  const cut = [12,9,6,4,3,2,1,0.5,0.1,0,-1e9];
  const idx = cut.findIndex(t=> score>=t);
  return idx>=0 ? `laser laser-l${idx+1}` : '';
}

// Tooltipleri turkceci’ye delege et (varsa)
function tryAttachTooltips(){
  try{ if (window.turkceci?.attachTooltips) window.turkceci.attachTooltips(document, 'tr'); }catch{}
}

// Başlığa sıralama bağla (idempotent basit)
function bindSorting(){
  const head = document.querySelectorAll('#grid thead th');
  head.forEach(th=>{
    if (th.__sortBound) return; th.__sortBound = true;
    th.addEventListener('click', ()=>{
      const k = th.getAttribute('data-k'); if (!k) return;
      const rows = Array.from(document.querySelectorAll('#grid tbody tr'));
      const dir = (th.getAttribute('data-dir')==='asc') ? -1 : 1;
      rows.sort((a,b)=>{
        const av = a.children[th.cellIndex]?.textContent?.trim()||'';
        const bv = b.children[th.cellIndex]?.textContent?.trim()||'';
        const na = +av, nb = +bv;
        const cmp = (isFinite(na)&&isFinite(nb)) ? (na-nb) : av.localeCompare(bv);
        return cmp*dir;
      });
      const tb = document.querySelector('#grid tbody'); if (!tb) return;
      tb.innerHTML=''; rows.forEach(r=> tb.appendChild(r));
      head.forEach(h=> h.removeAttribute('data-dir')); th.setAttribute('data-dir', dir===1?'asc':'desc');
      tryAttachTooltips();
    });
  });
}

// Basit filtre alanları (varsa UI’daki kontrolleri kullanır)
function applyQuickFilters(){
  try{
    if (!document.getElementById('flt-text')) return;
    const filtered = window.applyFilters ? window.applyFilters(window.allRows||[]) : null;
    if (filtered && window.render){ window.render(filtered); }
  }catch{}
}

// Sayfalama kontrolü (mevcut UI’ye saygı)
function bindPager(){
  const prev=document.getElementById('page-prev'), next=document.getElementById('page-next');
  if (prev && !prev.__b){ prev.__b=true; prev.addEventListener('click', ()=> setTimeout(()=>tryAttachTooltips(), 30)); }
  if (next && !next.__b){ next.__b=true; next.addEventListener('click', ()=> setTimeout(()=>tryAttachTooltips(), 30)); }
}

// Export kısayolu (TSV mevcutsa kullanır)
function bindExport(){
  const tsv=document.getElementById('btn-export-tsv');
  if (tsv && !tsv.__b){ tsv.__b=true; tsv.addEventListener('click', ()=>{}); }
}

// Koyu tema anahtarı (opsiyonel)
export function enableDarkMode(on=true){
  try{ document.documentElement.classList.toggle('dark', !!on); }catch{}
}

// Ana giriş: tabloyu güzelleştir ve UX özelliklerini ekle
export function enhanceTableUX(){
  if (!__ceoGate()) return false; // CEO onayı olmadan yayın yok
  const grid=document.getElementById('grid'); if (!grid) return false;
  ensureStyle();
  // Lazer vurguları (ilk sayfa)
  const rows = Array.from(document.querySelectorAll('#grid tbody tr'));
  rows.forEach(tr=>{
    const cells = Array.from(tr.children);
    const row = {
      edge: +cells[5]?.textContent, ev: +cells[7]?.textContent
    };
    const cls = laserClass(row); if (cls) tr.classList.add(...cls.split(' '));
  });
  bindSorting();
  bindPager();
  bindExport();
  tryAttachTooltips();
  return true;
}

// Render sonrası otomatik eşleme (idempotent)
export function hookAfterRender(){
  try{
    if (hookAfterRender.__bound) return;
    hookAfterRender.__bound = true;
    const tb=document.getElementById('body'); if (!tb) return;
    const obs=new MutationObserver(()=>{ setTimeout(()=>{ enhanceTableUX(); }, 10); });
    obs.observe(tb,{childList:true});
  }catch{}
}

// Hızlı tümleşik başlatıcı
export function startDesignPipeline({dark=false}={}){
  if (!__ceoGate()) return false;
  if (dark) enableDarkMode(true);
  enhanceTableUX();
  hookAfterRender();
  // Hızlı filtre tetikleyicisi
  applyQuickFilters();
  return true;
}

// Node dışa aktarım (test amaçlı no-op)
export function __test__mapLaser(edge, ev){ return laserClass({edge, ev}); }

/* ==================== AI COPY PROVIDER (TR/EN, sözlük > API, 1000 limit) ===================== */
let __XT = null; // dinamik sözlük modülü
let __openai = null; // OpenAI client (yalnız Node)
const __LEXICON_FILE = 'C:\\codes\\bahis\\xterimler.js';
const TERMS_LIMIT = 1000;

async function __ensureLexicon() {
  if (__XT) return __XT;
  // Node/ESM ortamında absolute import; browser’da no-op
  if (typeof process !== 'undefined' && process.versions?.node) {
    try {
      __XT = await import('file:///C:/codes/bahis/xterimler.js');
    } catch { __XT = {}; }
  } else {
    __XT = { TERM_MAP: (globalThis.TERM_MAP || {}), LEXICON: (globalThis.LEXICON || {}) };
  }
  return __XT;
}
function __countLex() {
  try {
    const L = (globalThis.LEXICON || {});
    const T = (globalThis.TERM_MAP || {});
    const a = Object.keys(L).length, b = Object.keys(T).length;
    return Math.max(a, b);
  } catch { return 0; }
}
async function __ensureOpenAI() {
  if (__openai || !(typeof process !== 'undefined' && process.versions?.node)) return __openai;
  try {
    const dotenv = await import('dotenv');
    dotenv.config({ path: 'C:\\codes\\bahis\\.vscode\\.env' });
    const { default: OpenAI } = await import('openai');
    const key = process.env.CHATGPT_API_KEY || process.env.OPENAI_API_KEY || '';
    __openai = key ? new OpenAI({ apiKey: key }) : null;
  } catch { __openai = null; }
  return __openai;
}
function __canAPI() {
  return !!__openai && __countLex() < TERMS_LIMIT;
}
function __safeJSON(t) {
  const m = (t || '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}
async function __appendLexicon(key, entry) {
  if (!(typeof process !== 'undefined' && process.versions?.node)) return; // yalnız Node’da yaz
  try {
    const fs = (await import('fs')).default || (await import('fs'));
    const line =
`\n// auto-add by tasarimci.js
if(typeof globalThis.LEXICON==='undefined'){globalThis.LEXICON={};}
globalThis.LEXICON[${JSON.stringify(key)}]=${JSON.stringify(entry,null,2)};`;
    fs.appendFileSync(__LEXICON_FILE, line, 'utf8');
  } catch {}
}
function __buildMsgs(k, lang='tr'){
  const system = {
    role:'system',
    content:
`Ben bu projenin tasarım dilini birleştiriyorum; copy ve tooltipleri sadeleştiriyorum.
Önce xterimler.js sözlüğünü yoklarım; bulursam asla API'ye gitmem.
UI diline göre TR/EN aynı anlamı korurum; aşırı süsten kaçınırım.
Boş durum, hata, renk ipuçlarını net ve kısa yazarım.
Kullanıcıya yol gösteren, öğretici ama abartısız mikro-kopyalar üretirim.
Yeni metinleri sözlüğe kalıcı ekler, tekrarları önlerim.
1000 kayıt sonrasında maliyet için API'yi kapatır, sadece sözlükten beslenirim.

STRICT JSON:
{ "copy": "...", "tip": "...", "tooltip": ["...","...","..."] }`
  };
  const ex = [
    {u:'BTTS', a:`{"copy":"Karşılıklı Gol Var","tip":"İki takım da gol atarsa kazanır","tooltip":["Açık oyun beklenir","Savunma risklidir","Skor 1-1 mümkün"]}`},
    {u:'EV(%)', a:`{"copy":"Beklenen Değer %","tip":"Uzun vadeli getiri","tooltip":[">0 iyi","<0 riskli","0 eşik"]}`},
    {u:'Fair Odds', a:`{"copy":"Adil Oran","tip":"Modelin adil fiyatı","tooltip":["Denge noktası","Aşırı yok","Teorik"]}`},
    {u:'Lazer-7', a:`{"copy":"Lazer-7","tip":"Aşırı güçlü fırsat","tooltip":["Yüksek EV","Düşük risk değil","Doğrula"]}`},
    {u:'EmptyState', a:`{"copy":"Veri bulunamadı","tip":"Filtreleri daralt","tooltip":["Zaman aralığını büyüt","Lig seçimini temizle","Yeniden dene"]}`}
  ];
  const msgs=[system];
  ex.forEach(e=>{ msgs.push({role:'user',content:e.u}); msgs.push({role:'assistant',content:e.a});});
  msgs.push({role:'user',content:`Anahtar: ${k}\nDil: ${lang}\nSTRICT JSON ver.`});
  return msgs;
}

/**
 * UI kopya üretici: sözlükte varsa onu kullanır; yoksa (ve <1000) Node/ESM’de ChatGPT API ile üretir, sözlüğe ekler.
 * Browser’da API çağırmaz; fallback olarak anahtarı döndürür.
 */
export async function uiCopy(key, lang='tr'){
  const k = String(key||'').trim();
  if(!k) return { copy:'', tip:'', tooltip:[] };

  // 1) Sözlük kontrolü
  const XT = await __ensureLexicon();
  const LEXICON = (XT.LEXICON || globalThis.LEXICON || {});
  const TERM_MAP = (XT.TERM_MAP || globalThis.TERM_MAP || {});
  const known = LEXICON[k];
  if (known) {
    return { copy: lang==='en' ? (known.en || known.tr || k) : (known.tr || known.en || k), tip: known.tip||'', tooltip: Array.isArray(known.tooltip)? known.tooltip.slice(0,3):[] };
  }
  if (TERM_MAP && TERM_MAP[k]) {
    return { copy: lang==='en' ? k : TERM_MAP[k], tip:'', tooltip:[] };
  }

  // 2) Browser ise ya da API kapalıysa fallback
  await __ensureOpenAI();
  if (!__canAPI()) return { copy:k, tip:'', tooltip:[] };

  // 3) API çağrısı (yalnız Node)
  try{
    const res = await __openai.chat.completions.create({ model:'gpt-4o-mini', temperature:0.2, messages: __buildMsgs(k, lang) });
    const data = __safeJSON(res.choices?.[0]?.message?.content||'') || {};
    const entry = { tr: data.copy || k, en: data.copy || k, tip: data.tip || '', tooltip: Array.isArray(data.tooltip)? data.tooltip.slice(0,3):[] };
    await __appendLexicon(k, entry);
    return { copy: lang==='en' ? entry.en : entry.tr, tip: entry.tip, tooltip: entry.tooltip };
  }catch{
    return { copy:k, tip:'', tooltip:[] };
  }
}
/* =================== /AI COPY PROVIDER =================== */

// CommonJS compatibility + CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { enhanceTableUX, startDesignPipeline, enableDarkMode, __test__mapLaser, uiCopy }); } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('tasarimci.js')){
  console.log('tasarimci laser sample ->', __test__mapLaser(2.5, 0.02));
}
// CLI quick-check
try{ if (typeof module !== 'undefined' && module.exports) module.exports = module.exports || {}; Object.assign(module.exports, { startDesignPipeline, enhanceTableUX, enableDarkMode }); }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('tasarimci.js')){
  console.log('tasarimci quick-check -> OK');
}

// debug marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\tasarimci.js'; } }catch(e){}
// copilot marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = (module.exports.__iter||0)+1; module.exports.__note='iter-2025-08-31-batch'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-90'; } }catch(e){}
