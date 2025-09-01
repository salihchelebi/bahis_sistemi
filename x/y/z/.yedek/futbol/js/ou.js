/* Üst–Alt Uzmanı (ou.js): Poisson ile toplam gol çizgilerinde (0.5,1.5,2.5,3.5) Over/Under olasılıklarını hesaplar; tabx uyumlu satırlar üretir; fırsat motoru entegrasyonuna hazır. */
/* end of ou.js header */
/* Üst–Alt Uzmanı (ou.js): Poisson ile toplam gol çizgilerinde (0.5,1.5,2.5,3.5) Over/Under olasılıklarını hesaplar; tabx uyumlu satırlar üretir; fırsat motoru entegrasyonuna hazır. */

export const TALIMATLAR15 = [
  'Her maç için 0.5/1.5/2.5/3.5 çizgilerini ayrı analiz et; doğru olasılıkları belirle.',
  'Oranların anlamını açıkla; Over gol fazlalığı, Under düşük gol ihtimalidir.',
  'Lig ortalamalarını hesaba kat; tek maç değil geçmişe kıyasla doğruluğu artır.',
  'turkceci ile işbirliği; karmaşık kavramları tooltip ile anlaşılır ver.',
  'Aynı çizgi tekrar ediyorsa filtrele; tek ve doğru sonucu göster.',
  'Testekekibi kontrollerine hazır; doğruluğu sürekli denetle ve düzelt.',
  'CEO onayı olmadan tabloya yansıtma; nihai onay sürecine uy.',
  'opportunity_engine ile senkron; yüksek değerli fırsatlara entegre ol.',
  'Tabx formatına uygun ver; risk renkleriyle görselleştir.',
  'Performansı ölç; riskli ve güvenli OU pazarlarını raporla.',
  'Regexçi’den gelen verileri geçerli parse et; sadece sağlam veride hesap yap.',
  'Kullanıcı girdisini de aynı yöntemle işle; çelişkisiz göster.',
  'Matematiksel modeller kullan; benzer maçlarla kıyaslamayı değerlendir.',
  'Mobil görünümde doğruluğu ve tooltipleri koru.',
  'Tarafsız ve şeffaf sonuçlar ver; manipülasyondan kaçın.'
];

// Yardımcı matematik
const EPS = 1e-12;
const LINES_DEFAULT = [0.5, 1.5, 2.5, 3.5];

function factorial(n){ let r=1; for(let i=2;i<=n;i++) r*=i; return r; }
function poiPMF(k, lambda){ if(lambda<=0) return k===0?1:0; return Math.exp(-lambda) * Math.pow(lambda, k) / factorial(k); }
function poiCDF(k, lambda){ // P(X<=k)
  let s=0; for(let i=0;i<=k;i++) s+=poiPMF(i, lambda); return s;
}
function probOver(line, lambda){
  // line = x.5 → threshold floor(line) = t, P(goals > t) = 1 - CDF(t, λ)
  const t = Math.floor(line);
  return 1 - poiCDF(t, lambda);
}
function clamp01(x){ return Math.min(1, Math.max(0, x)); }
function fairFromProb(p){ return p>EPS ? 1/p : NaN; }
function edgePct(p, book){ return Number.isFinite(book) ? (p*book - 1)*100 : NaN; }
function kellyPct(p, b){ // b = book-1 (decimal odds)
  if(!Number.isFinite(b)) return NaN;
  const q = 1 - p;
  const f = (b*p - q) / b;
  return f>0 ? f*100 : 0;
}
function evVal(p, book){ return Number.isFinite(book) ? (p*book - 1) : NaN; }

export function normalizeOUMarket(market) {
  // Bu fonksiyon, dışarıdan gelen bir market objesini
  // bu modülün iç yapısına uygun hale getirir.
  // Şimdilik basit bir geçiş yapalım.
  return market;
}

function dedupeByLine(rows){
  const seen = new Set(); const out=[];
  rows.forEach(r=>{
    const key = `${r.selection}|${r.minute??''}`; // selection includes "Over 2.5"/"Under 2.5"
    if (seen.has(key)) return; seen.add(key); out.push(r);
  });
  return out;
}

function classifyRisk(edge){
  if (!Number.isFinite(edge)) return 'low';
  if (edge >= 2) return 'high';
  if (edge >= 0) return 'mid';
  return 'low';
}

// Ana analiz
export function analyzeOverUnder({ homeGF, awayGF, leagueAvg, bookMap={}, minute=null, meta={} }){
  // lambda tahmini: basit toplam gol beklentisi; lig ort. ile harman
  const base = Math.max(EPS, (Number(homeGF)||1.2) + (Number(awayGF)||1.0)); // örnek ortalamalar
  const la = Number(leagueAvg)||2.6;
  const lambda = 0.6*base + 0.4*la; // harman
  const rows = [];

  LINES_DEFAULT.forEach(line=>{
    ['Over','Under'].forEach(side=>{
      const pOver = clamp01(probOver(line, lambda));
      const p = side==='Over' ? pOver : (1 - pOver);
      const book = Number(bookMap?.[`${side} ${line}`]);
      const fair = fairFromProb(p);
      const edge = edgePct(p, book);
      const kelly = kellyPct(p, (Number.isFinite(book)?(book-1):NaN));
      const ev = evVal(p, book);
      rows.push({
        market: 'OU',
        selection: `${side} ${line}`,
        prob: p,
        fair, book, edge, kelly, ev,
        minute: minute ?? '',
        state: meta?.state ? JSON.stringify(meta.state) : '',
        tags: 'OU,FT',
        notes: 'model:poisson',
        source: 'ou.js'
      });
    });
  });

  return dedupeByLine(rows);
}

// Regex modelden (eFootball) OU çizgilerini çıkarıp analiz et
export function analyzeFromRegexModel(model){
  try{
    const m = model || {};
    const minute = m?.state?.minute ?? '';
    // Olası odds haritası { "Over 2.5": 1.90, "Under 2.5": 1.95, ... }
    const bookMap = {};
    (m?.markets||[]).forEach(mm=>{
      if (String(mm?.key||'').toLowerCase().includes('over') || String(mm?.key||'').toLowerCase().includes('under')){
        (mm.selections||[]).forEach(s=>{
          const name = s?.name || s?.sel || '';
          const price = Number(s?.odd ?? s?.price);
          if (name && Number.isFinite(price)) bookMap[name] = price;
        });
      }
    });
    // Basit ortalama üret: model meta → lambda yaklaşık
    const homeGF = Number(m?.meta?.homeGF)||1.4;
    const awayGF = Number(m?.meta?.awayGF)||1.2;
    const leagueAvg = Number(m?.meta?.leagueAvg)||2.6;
    return analyzeOverUnder({ homeGF, awayGF, leagueAvg, bookMap, minute, meta:m?.state?{state:m.state}:{}} );
  }catch{ return []; }
}

// Tabx uyumlu çıktı: risk rengi/etiketi sağlama (UI tarafı zaten sınıflıyor, burada not düşüyoruz)
export function toTabx(rows){
  return (rows||[]).map(r=>{
    const risk = classifyRisk(+r.edge);
    return { ...r, tags: (r.tags ? r.tags+',' : '') + `risk:${risk}` };
  });
}

// Fırsat motoru entegrasyonu (opsiyonel, çağıran bağlam sağlar)
export async function integrateWithOpportunityEngine(rows, engine){
  try{ if (engine?.ingest) await engine.ingest(rows, { market:'OU' }); }catch{}
}

let __ceoGate = ()=>false;
export function setCEOGate(fn){ if (typeof fn==='function') __ceoGate = fn; }

// Yüksek seviye: her şeyi tek akışta yap
export async function analyzeOUPipeline(context={}){
  // CEO onayı olmadan sonuç döndürme (yayın kapısı)
  if (!__ceoGate()) return [];
  // context: { regexModel?, matchStats?, engine? }
  let rows = [];
  if (context.regexModel) rows = analyzeFromRegexModel(context.regexModel);
  if (!rows.length && context.matchStats){
    const { homeGF, awayGF, leagueAvg, bookMap, minute, meta } = context.matchStats;
    rows = analyzeOverUnder({ homeGF, awayGF, leagueAvg, bookMap, minute, meta });
  }
  rows = toTabx(rows);
  if (context.engine) await integrateWithOpportunityEngine(rows, context.engine);
  return rows;
}

// Browser’da ceo.js globali varsa otomatik bağla
try{
  if (typeof window!=='undefined' && window.CEO && typeof window.CEO.isApproved==='function'){
    __ceoGate = window.CEO.isApproved;
  }
}catch{}


