/* Amaç:
 * - C:\codes\bahis\XXX-DOSYALAR.md içeriğine göre futbol/ui.html’in:
 *   - 14 sütunlu Excel benzeri tablo, trafik ışığı sınıfları/emoji,
 *   - Filtre/sıralama/TSV-CSV uyumu (CSV dış bağlayıcı),
 *   - orchestrator + sd.js/sampleData.js fallback akışı,
 *   - regex/parse entegrasyon izleri
 *   statik olarak doğrulanır.
 * - Başarısız her kural ayrı raporlanır; exit code 1 ile biter.
 */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = 'c:\\codes\\bahis';
const UI = path.join(ROOT, 'futbol', 'ui.html');
const MD = path.join(ROOT, 'XXX-DOSYALAR.md');
const PLAN = path.join(ROOT, 'XX-UI-ARAYUZ-PLANI.md');

function read(p){ return fs.readFileSync(p, 'utf8'); }
function ok(b, msg, errs, passList){ if(!b){ errs.push(msg); } else if (passList) { passList.push(msg); } }
function has(str, needle){ return str.indexOf(needle) >= 0; }
function matchCount(str, re){ const m = str.match(re); return m ? m.length : 0; }
function parseDOM(html){ return new JSDOM(html).window.document; }

// YENİ: pass kaydı destekli ok()
function ok(b, msg, errs, passList){ if(!b){ errs.push(msg); } else if (passList) { passList.push(msg); } }

// MD dosyalarını toplar
function collectMdFiles(md){
  const lines = md.split(/\r?\n/);
  const out = [];
  let cur = null;
  for(const ln of lines){
    const m1 = ln.match(/^\s*DOSYA ADI\s*:\s*(.+)\s*$/);
    const m2 = ln.match(/^\s*\+\s*DOSYA KONUMU\s*:\s*(.+)\s*$/);
    if(m1){ cur = { name: m1[1].trim(), path: null, comments: [] }; out.push(cur); continue; }
    if(m2 && cur){ cur.path = m2[1].trim(); continue; }
    if(cur && (ln.trim().startsWith('//') || ln.trim().startsWith('/*') || ln.trim().startsWith('*') || ln.trim().startsWith('<!--'))){
      cur.comments.push(ln.trim());
    }
  }
  return out;
}

// testUI → passes/meta toplar
function testUI(html, errs, passes, meta){
  // 1) 50 talimat başlıkları
  ok(has(html, 'GÖRSEL (30)'), 'GÖRSEL (30) talimat bloğu bulunamadı', errs, passes);
  ok(has(html, 'VERİ/AKIŞ (20)'), 'VERİ/AKIŞ (20) talimat bloğu bulunamadı', errs, passes);

  // 2) 14 sütunlu başlık
  const dom = parseDOM(html);
  const ths = Array.from(dom.querySelectorAll('#grid thead th'));
  meta.thCount = ths.length;
  ok(ths.length === 14, `Tablo başlık sayısı 14 değil (=${ths.length})`, errs, passes);
  const wanted = ['market','selection','prob','fair','book','edge','kelly','ev','risk','minute','state','tags','notes','source'];
  wanted.forEach(k=>{
    const el = dom.querySelector(`#grid thead th[data-k="${k}"]`);
    ok(!!el, `Kolon eksik: ${k}`, errs, passes);
  });

  // 3) Filtre/toolbar elemanları
  const filters = ['#flt-text','#flt-edge','#flt-kelly','#flt-risk','#btn-reset','#btn-copy','#btn-export-tsv','#btn-export-csv','#chips','#status'];
  meta.filterCount = filters.length;
  filters.forEach(sel=> ok(!!dom.querySelector(sel), `Filtre/toolbar elemanı eksik: ${sel}`, errs, passes));
  ok(!!dom.querySelector('[data-action="export-csv"]'), 'CSV butonu data-action="export-csv" yok', errs, passes);

  // 4) Trafik ışığı sınıfları ve emoji
  ['row-green','row-yellow','row-red'].forEach(c=>{
    ok(html.includes(`.${c}`) || html.includes(`tr.${c}`), `CSS sınıfı eksik: ${c}`, errs, passes);
  });
  ok(has(html, '🟢') && has(html, '🟡') && has(html, '🔴'), 'Emoji gösterimleri eksik', errs, passes);

  // 5) İdempotent/pattern izleri
  ok(has(html, 'document.createDocumentFragment'), 'DocumentFragment kullanımı yok', errs, passes);
  ok(has(html, 'localStorage.setItem') && has(html, 'localStorage.getItem'), 'localStorage filtre kaydı yok', errs, passes);
  ok(has(html, 'applyFilters('), 'applyFilters fonksiyonu yok', errs, passes);
  ok(has(html, 'render('), 'render fonksiyonu yok', errs, passes);
  ok(has(html, 'setTimeout(()=>{ saveFilters(); render(applyFilters'), 'Debounce/yeniden çizim izi yok', errs, passes);

  // 6) Akış: orchestrator + sd/sample fallback
  ok(has(html, "import('./js/orchestrator.js')"), 'orchestrator import yok', errs, passes);
  ok(has(html, "import('./js/sd.js'") || has(html, "import('./js/sampleData.js'"), 'sd.js/sampleData.js fallback import yok', errs, passes);
  ok(has(html, 'flattenMarkets('), 'flattenMarkets fonksiyonu yok', errs, passes);
  ok(has(html, 'OrchestratorUI') || has(html, 'window.OrchestratorUI'), 'OrchestratorUI kancası yok', errs, passes);

  // 7) Risk eşiği
  ok(has(html, 'edgeG:') || has(html, 'riskEdgeGreen'), 'Risk eşik config yok', errs, passes);

  // Yeni kontroller
  ['#flt-market','#flt-half','#flt-min','#flt-max','#col-chooser','#col-panel','#page-size','#page-prev','#page-next','#page-info']
    .forEach(sel=> ok(!!dom.querySelector(sel), `Yeni UI kontrolü eksik: ${sel}`, errs, passes));
  // data-atribütleri (zaten eklenmişti)
  const table = dom.querySelector('#grid');
  ok(!!table, 'Tablo #grid bulunamadı', errs, passes);
  if (table) {
    ok(table.getAttribute('data-ui-plan') === 'v1', 'data-ui-plan=v1 yok', errs, passes);
    ok(table.getAttribute('data-cols') === '14', 'data-cols="14" yok', errs, passes);
    ok(table.getAttribute('data-plan-compliant') === 'true', 'data-plan-compliant=true yok', errs, passes);
  }
  // Kolon görünürlüğü uygulama izi
  ok(has(html, 'function applyColVis('), 'applyColVis() bulunamadı', errs, passes);
  ok(has(html, 'localStorage.setItem(\'oppColVis\''), 'Kolon görünürlük kalıcılığı yok', errs, passes);
  // Sayfalama izi
  ok(has(html, 'function updatePager(') && has(html, 'function pageSlice('), 'Sayfalama fonksiyonları eksik', errs, passes);

  // 15 satır textarea
  const src = dom.querySelector('#src-input');
  ok(!!src, '#src-input yok', errs, passes);
  if (src) ok(parseInt(src.getAttribute('rows')||'0',10) >= 15, '#src-input rows<15', errs, passes);

  // Güvenli render izleri
  ok(/function\s+normalizeRows\(/.test(html), 'normalizeRows() yok', errs, passes);
  ok(/function\s+sanitizeCell\(/.test(html), 'sanitizeCell() yok', errs, passes);
  ok(/td\.textContent\s*=/.test(html), 'Hücrelere textContent yazımı yok', errs, passes);
  ok(!/tbody\.innerHTML\s*=\s*rows\.map/.test(html), 'tbody.innerHTML ile toplu üretim tespit edildi', errs, passes);
  ok(/Object\.defineProperty\([\s\S]*'innerHTML'/.test(html) || /insertAdjacentHTML\s*=\s*function\s*\(\)/.test(html), 'tbody inject blokesi izi yok', errs, passes);
  ok(/new\s+MutationObserver\(/.test(html), 'MutationObserver guard yok', errs, passes);
}

// testFromMd → passes/meta toplar
function testFromMd(md, errs, passes, meta){
  const files = collectMdFiles(md);
  meta.mdFiles = files.length;
  ok(files.length > 20, 'XXX-DOSYALAR.md dosya sayısı düşük görünüyor', errs, passes);

  // Kritik modüller listede olmalı
  const must = [
    'eFootball.js','_efutbol_script_tmp.js','parseMod.js','MacSonucuVeKarsilikliGol.js',
    'ilkYari_Mac_Skoru.js','OyuncuGolAtar.js','OyuncuIlkGoluAtar.js','orchestrator.js',
    'sd.js','sampleData.js','xbutonlar.js'
  ];
  must.forEach(n=>{
    const found = files.some(f=> (f.name||'').toLowerCase().includes(n.toLowerCase()));
    ok(found, `XXX-DOSYALAR.md içinde beklenen dosya yok: ${n}`, errs, passes);
  });

  // Etiketli açıklamalar
  const hasTagged = files.filter(f => (f.comments||[]).some(c => /\[ID:|\[MODEL:|\[ROLE:/.test(c)));
  meta.tagged = hasTagged.length;
  ok(hasTagged.length >= 10, 'Etiketli açıklama (ID/MODEL/ROLE) çok az', errs, passes);
}

// YENİ: plan uyumluluk testi
function testPlan(mdPlan, errs, passes, meta){
  const lines = mdPlan.split(/\r?\n/);
  const revised = lines.filter(l => /\[\s*x\s*\].*REVİZE EDİLDİ !!!/i.test(l)).length;
  meta.planRevised = revised;
  ok(revised >= 30, `Plan revizyon maddeleri yetersiz (bulunan=${revised}, beklenen≥30)`, errs, passes);
}

// Özet yazıcı (varsa korunur)
function printSummary(meta, passes, verbose){
  console.log('ARAYUZ TEST SONUCU — Başarılı.');
  console.log(`Özet: Kurallar geçti=${passes.length}, Hata=0`);
  console.log(`- Tablo kolonları: ${meta.thCount}/14`);
  console.log(`- Filtre/toolbar elemanları: ${meta.filterCount}`);
  console.log(`- XXX-DOSYALAR.md dosya sayısı: ${meta.mdFiles}, Etiketli açıklama sayısı: ${meta.tagged}`);
  console.log(`- Plan revizyonlu madde sayısı: ${meta.planRevised ?? 0}`);
  if (verbose) {
    console.log('Geçen kurallar:');
    passes.forEach((p,i)=> console.log(`  ${i+1}) ${p}`));
  }
}

function main(){
  const errs=[]; const passes=[]; const meta={}; const verbose=process.argv.includes('--verbose');
  try{
    const html = read(UI); const md = read(MD); const mdPlan = fs.existsSync(PLAN)?read(PLAN):'';
    testUI(html, errs, passes, meta); testFromMd(md, errs, passes, meta); if(mdPlan) testPlan(mdPlan, errs, passes, meta);
  }catch(e){ errs.push('Okuma hatası: '+(e&&e.message?e.message:String(e))); }
  if(errs.length){ console.error('ARAYUZ TEST SONUCU — Hatalar:'); errs.forEach((e,i)=>console.error(`${i+1}) ${e}`)); process.exit(1); }
  else { if(typeof printSummary==='function'){ printSummary(meta, passes, verbose); } else { console.log('ARAYUZ TEST SONUCU — Başarılı.'); } process.exit(0); }
}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-21:40'; module.exports.__edited_by='iter-batch-80'; } } catch(e) {}
if (require.main === module) { main(); }
module.exports = { main };
