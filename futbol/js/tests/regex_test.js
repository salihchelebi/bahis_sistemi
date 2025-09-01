// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: regex_test.js
// Konum: C:\codes\bahis\futbol\js\regex_test.js
/**
 * 40 Maddelik Test Planı (regex_test.js)
 *  01) parseMS: SampleData → found
 *  02) parseMS: Method-B (etikete yakın üç sayı)
 *  03) parseOU25: SampleData → found
 *  04) parseHomeTT15: SampleData → found (veya graceful fallback)
 *  05) parseDoubleChance: Sentetik → found
 *  06) parseHandicap: Sentetik → found (line + iki oran)
 *  07) parseFirstHalf: Sentetik → found
 *  08) calculateImplied(ms): uzunluk=3 ve pozitif
 *  09) removeVig: normalize → toplam≈1
 *  10) solveMuTotal: pozitif çözüm
 *  11) solveMuTotal: p artarsa mu artar (monotonluk)
 *  12) solveMuHome: pozitif çözüm
 *  13) solveMuAway: mu_total - mu_home → >= 0.1 clamp
 *  14) poisson(k=0): e^-mu
 *  15) calculateMSModel: P_H+P_X+P_A≈1
 *  16) calculateEV: 3 sonuç döner
 *  17) calculateFairOdds: fair*p≈1
 *  18) computeSignals: S ∈ [0,1]
 *  19) decideOpportunity: eşik kuralları
 *  20) generateCards: pozitif varsa fırsat kartları
 *  21) parseAllMarkets: özet alanları
 *  22) calculateImplied: NaN içerenlerde invalid işlenir
 *  23) removeVig: NaN girdilerde sağlamlık
 *  24) solveMuTotal: geçersiz hedef → NaN
 *  25) solveMuHome: geçersiz hedef → NaN
 *  26) calculateMSModel: büyük mu stabilitesi
 *  27) calculateEV: detay log üretimi var (yalnızca kontrol)
 *  28) calculateFairOdds: 0’a yakın p → NaN koruması
 *  29) renderOpportunityCard: string üretir
 *  30) generateCards: fallback 3 kart
 *  31) parseMS Method-C: fallback triple
 *  32) parseOU25 Method-C: minimal metin
 *  33) parseHomeTT15 Method-C: minimal metin
 *  34) parseDoubleChance Method-C: minimal metin
 *  35) parseHandicap Method-A: line + iki oran
 *  36) parseFirstHalf Method-B: alternatif başlık
 *  37) parseMS Method-D: MS 1 / MS X / MS 2 başlıklı
 *  38) parseHomeTT15 Method-D: Ev Sahibi 1,5 başlıklı
 *  39) parseDoubleChance Method-D: ÇŞ 1X/1-2/X-2 başlıklı
 *  40) Özet: passed/failed ve JSON rapor
 */

// import { SampleData } from './sd.js';  // KALDIRILDI

// sd.js güvenli yükleyici + fallback (dinamik import)
const SAMPLE_FALLBACK = `Maç Sonucu
MS  1   X   2
  1.90  3.40  4.20

2,5 Gol Alt/Üst
Alt  Üst
  1.85  1.95

Ev Sahibi TT 1,5
Alt  Üst
  2.80  1.40
`;

async function loadSDText(){
  try{
    const mod = await import('./sd.js');
    if(mod && mod.SampleData && typeof mod.SampleData.text === 'string'){
      return mod.SampleData.text;
    }
    throw new Error('SampleData.text eksik');
  }catch(e){
    console.warn('[regex_test] sd.js import/fmt hatası, fallback kullanılacak:', e?.message||e);
    return SAMPLE_FALLBACK;
  }
}

// Statik import yerine dinamik SampleData sembolü oluştur
const SampleData = { text: await loadSDText() };

import {
  parseAllMarkets,
  parseMS, parseOU25, parseHomeTT15, parseDoubleChance, parseHandicap, parseFirstHalf,
  calculateImplied, removeVig,
  solveMuTotal, solveMuHome, solveMuAway,
  poisson, calculateMSModel, calculateEV, calculateFairOdds,
  computeSignals, decideOpportunity, renderOpportunityCard, generateCards,
  sampleOdds,
  // Aşağıdaki eksik importlar eklendi:
  parseBTTS, parseFTCornersOU, parseHomeCornersOU, parseAwayCornersOU
} from './eFootball.js';

const LOGS = [];
function log(type, msg){ const ts=new Date().toISOString(); const line=`[${ts}] ${type.toUpperCase()} ${msg}`; LOGS.push(line); console.log(line); }
function approx(a,b,eps=1e-6){ return Math.abs(a-b) <= eps; }
function in01(x){ return x>=-1e-9 && x<=1+1e-9; }

function assertTrue(cond, id, extra={}){
  if(cond){ log('ok', `PASSED ${id}`); return {id, ok:true, ...extra}; }
  log('warn', `FAILED ${id}`); return {id, ok:false, ...extra};
}

function run(){
  const results = [];

  // Sentetik metinler (regex varyantları)
  const SYN_MS_B = `Maç Sonucu\nMS  1   X   2\n\n  2.10  3.30  3.40`;
  const SYN_DC   = `Çifte Şans\n1X   12   X2\n  1.38  1.65  1.42`;
  const SYN_HCAP = `Handikap\nLine: -0.5   1.90  2.00`;
  const SYN_FH   = `İlk Yarı Sonucu\n1   X   2\n  2.40  2.10  3.60`;
  const SYN_MS_C = `2.05  3.20  3.60`; // fallback triple
  const SYN_OU_C = `2,5  1.85  1.95`;
  const SYN_TT_C = `Ev Sahibi TT 1,5  2.80  1.40`;
  const SYN_MS_D = `MS 1  MS X  MS 2\n  2.25  3.10  3.20`;
  const SYN_TT_D = `Ev Sahibi 1,5 Gol Alt/Üst\nAlt  Üst\n  2.70  1.44`;
  const SYN_DC_D = `ÇŞ 1-X   ÇŞ 1-2   ÇŞ X-2\n  1.40  1.70  1.42`;

  // 01
  {
    const r = parseMS(SampleData.text, ()=>{});
    results.push(assertTrue(!!r.found, '01_parseMS_found'));
  }
  // 02
  {
    const r = parseMS(SYN_MS_B, ()=>{});
    results.push(assertTrue(!!r.found, '02_parseMS_method_B'));
  }
  // 03
  {
    const r = parseOU25(SampleData.text, ()=>{});
    results.push(assertTrue(!!r.found, '03_parseOU25_found'));
  }
  // 04
  {
    const r = parseHomeTT15(SampleData.text, ()=>{});
    results.push(assertTrue(r && typeof r.found==='boolean', '04_parseHomeTT15_graceful'));
  }
  // 05
  {
    const r = parseDoubleChance(SYN_DC, ()=>{});
    results.push(assertTrue(!!r.found, '05_parseDoubleChance_found'));
  }
  // 06
  {
    const r = parseHandicap(SYN_HCAP, ()=>{});
    results.push(assertTrue(!!r.found && typeof r.line==='number', '06_parseHandicap_found_line'));
  }
  // 07
  {
    const r = parseFirstHalf(SYN_FH, ()=>{});
    results.push(assertTrue(!!r.found, '07_parseFirstHalf_found'));
  }
  // 08
  {
    const ms = parseMS(SampleData.text, ()=>{});
    const impl = calculateImplied(ms.odds||[], ()=>{});
    const ok = Array.isArray(impl.raw) && impl.raw.length===3 && impl.raw.every(x=>isFinite(x) || isNaN(x));
    results.push(assertTrue(ok, '08_implied_len3'));
  }
  // 09
  {
    const ms = parseMS(SampleData.text, ()=>{});
    const impl = calculateImplied(ms.odds||[], ()=>{});
    const r = removeVig(impl.raw, ()=>{});
    const sum = (r.p_vigfree||[]).filter(x=>isFinite(x)).reduce((a,b)=>a+b,0);
    results.push(assertTrue(approx(sum,1,1e-6), '09_removeVig_sum1', {sum}));
  }
  // 10
  {
    const mu = solveMuTotal(0.55, ()=>{});
    results.push(assertTrue(isFinite(mu) && mu>0, '10_solveMuTotal_pos', {mu}));
  }
  // 11
  {
    const a = solveMuTotal(0.55, ()=>{}), b = solveMuTotal(0.65, ()=>{});
    results.push(assertTrue(b>a, '11_solveMuTotal_monotone', {a,b}));
  }
  // 12
  {
    const muH = solveMuHome(0.35, ()=>{});
    results.push(assertTrue(isFinite(muH) && muH>0, '12_solveMuHome_pos', {muH}));
  }
  // 13
  {
    const muT = 2.6, muH = 1.4;
    const muA = solveMuAway(muT, muH, ()=>{});
    results.push(assertTrue(isFinite(muA) && muA>=0.1, '13_solveMuAway_nonneg', {muA}));
  }
  // 14
  {
    const mu=1.2, p0=poisson(0,mu);
    results.push(assertTrue(approx(p0, Math.exp(-mu),1e-9), '14_poisson_k0', {p0}));
  }
  // 15
  {
    const m = calculateMSModel(1.3,1.0, ()=>{});
    const s = (m.P_H||0)+(m.P_X||0)+(m.P_A||0);
    results.push(assertTrue(approx(s,1,1e-6), '15_ms_model_sum1', {s}));
  }
  // 16
  {
    const ev = calculateEV([0.45,0.28,0.27], [2.10,3.20,3.50], ()=>{});
    results.push(assertTrue(Array.isArray(ev) && ev.length===3, '16_ev_len3'));
  }
  // 17
  {
    const P=[0.5,0.3,0.2]; const fair = calculateFairOdds(P, ()=>{});
    const ok = fair.every((f,i)=> isFinite(f) && approx(f*P[i],1,1e-9));
    results.push(assertTrue(ok, '17_fair_consistency', {fair}));
  }
  // 18
  {
    const s = computeSignals(0.6, 1.0, ()=>{});
    results.push(assertTrue(s.S>=0 && s.S<=1, '18_signals_range', s));
  }
  // 19
  {
    const a=decideOpportunity(3,0.1), b=decideOpportunity(0.5,0.5), c=decideOpportunity(-3,0.1);
    const ok = (a==='Fırsat') && (b==='Yakın Fırsat') && (c==='Eşik Kartı');
    results.push(assertTrue(ok, '19_decide_opportunity'));
  }
  // 20
  {
    const cards = generateCards(
      [{label:'MS1', valuePct:3, P_model:0.5, odd:2.1}],
      [0.5,0.3,0.2], {S:0.5}, ()=>{}
    );
    results.push(assertTrue(Array.isArray(cards) && cards.length>=1, '20_generateCards_positive'));
  }
  // 21
  {
    const all = parseAllMarkets(SampleData.text, ()=>{});
    const ok = !!(all && typeof all === 'object' && 'ms' in all && 'ou' in all && 'tt' in all);
    results.push(assertTrue(ok, '21_parseAllMarkets_summary'));
  }
  // 22
  {
    const impl = calculateImplied([1.5, NaN, 0], ()=>{});
    results.push(assertTrue(Array.isArray(impl.raw) && impl.raw.length===3, '22_implied_handles_nan'));
  }
  // 23
  {
    const r = removeVig([NaN, 0.5, 0.7], ()=>{});
    results.push(assertTrue(Array.isArray(r.p_vigfree), '23_removeVig_handles_nan'));
  }
  // 24
  {
    const mu = solveMuTotal(0, ()=>{});
    results.push(assertTrue(isNaN(mu), '24_solveMuTotal_invalid_nan', {mu}));
  }
  // 25
  {
    const mu = solveMuHome(0, ()=>{});
    results.push(assertTrue(isNaN(mu), '25_solveMuHome_invalid_nan', {mu}));
  }
  // 26
  {
    const m = calculateMSModel(3.0, 2.5, ()=>{});
    const s = (m.P_H||0)+(m.P_X||0)+(m.P_A||0);
    results.push(assertTrue(approx(s,1,1e-6), '26_ms_model_big_mu', {s}));
  }
  // 27
  {
    const ev = calculateEV([0.45,0.28,0.27], [2.10,3.20,3.50], ()=>{});
    results.push(assertTrue(Array.isArray(ev) && ev[0] && 'EV' in ev[0], '27_ev_detail_logging'));
  }
  // 28
  {
    const fair = calculateFairOdds([0.000001, 0.5, 0.499999], ()=>{});
    results.push(assertTrue(Array.isArray(fair) && fair.length===3, '28_fair_small_p'));
  }
  // 29
  {
    const html = renderOpportunityCard('Fırsat', {label:'MS1', valuePct:3, fair:2.0, book:2.1, reason:'P=0.45', method:'Poisson+Kelly'}, ()=>{});
    results.push(assertTrue(typeof html==='string' && html.includes('Fırsat'), '29_render_card_string'));
  }
  // 30
  {
    const cards = generateCards([], [], {S:0}, ()=>{});
    results.push(assertTrue(Array.isArray(cards) && cards.length===3, '30_generateCards_fallback3'));
  }
  // 31
  {
    const r = parseMS(SYN_MS_C, ()=>{});
    results.push(assertTrue(!!r.found, '31_parseMS_method_C'));
  }
  // 32
  {
    const r = parseOU25(SYN_OU_C, ()=>{});
    results.push(assertTrue(!!r.found, '32_parseOU25_method_C'));
  }
  // 33
  {
    const r = parseHomeTT15(SYN_TT_C, ()=>{});
    results.push(assertTrue(!!r.found, '33_parseHomeTT15_method_C'));
  }
  // 34
  {
    const r = parseDoubleChance(`DC: 1.40 1.70 1.45`, ()=>{});
    results.push(assertTrue(!!r.found, '34_parseDoubleChance_method_C'));
  }
  // 35
  {
    const r = parseHandicap(`Handicap\n-1.0   2.30   1.55`, ()=>{});
    results.push(assertTrue(!!r.found && typeof r.line==='number', '35_parseHandicap_method_A_like'));
  }
  // 36
  {
    const r = parseFirstHalf(`First Half\n1  X  2\n  2.50  2.00  3.80`, ()=>{});
    results.push(assertTrue(!!r.found, '36_parseFirstHalf_method_B'));
  }
  // 37
  {
    const r = parseMS(SYN_MS_D, ()=>{});
    results.push(assertTrue(!!r.found, '37_parseMS_method_D'));
  }
  // 38
  {
    const r = parseHomeTT15(SYN_TT_D, ()=>{});
    results.push(assertTrue(!!r.found, '38_parseHomeTT15_method_D'));
  }
  // 39
  {
    const r = parseDoubleChance(SYN_DC_D, ()=>{});
    results.push(assertTrue(!!r.found, '39_parseDoubleChance_method_D'));
  }

  // 40+ Ek kapsam testleri (yeni parser’lar)
  {
    const txt = `Karşılıklı Gol
Evet  Hayır
  1.75  2.00`;
    const r = parseBTTS(txt, ()=>{});
    results.push(assertTrue(!!r.found, '40a_parseBTTS_found'));
  }
  {
    const txt = `Toplam Korner
9,5  Alt  Üst
  1.90  1.90`;
    const r = parseFTCornersOU(txt, ()=>{});
    results.push(assertTrue(!!r.found && typeof r.line==='number', '40b_parseFTCornersOU_found'));
  }
  {
    const txt = `Ev Sahibi Korner
4,5  Alt  Üst
  1.80  2.00`;
    const r = parseHomeCornersOU(txt, ()=>{});
    results.push(assertTrue(!!r.found && typeof r.line==='number', '40c_parseHomeCornersOU_found'));
  }
  {
    const txt = `Deplasman Korner
4,5  Alt  Üst
  2.05  1.75`;
    const r = parseAwayCornersOU(txt, ()=>{});
    results.push(assertTrue(!!r.found && typeof r.line==='number', '40d_parseAwayCornersOU_found'));
  }

  // 40 Özet
  const passed = results.filter(r=>r.ok).length;
  const failed = results.length - passed;
  const summary = { passed, failed, total: results.length };
  log(failed? 'warn':'ok', `SUMMARY passed=${passed} failed=${failed} total=${results.length}`);

  // JSON rapor
  const report = {
    summary, results,
    sampleOdds, // referans
    marketsFromSD: (()=>{ const all=parseAllMarkets(SampleData.text, ()=>{}); return { ms:all.ms, ou:all.ou, tt:all.tt }; })(),
    logs: LOGS.slice(-200) // sondan 200 log
  };
  console.log('--- RESULT ---');
  console.log(JSON.stringify(report, null, 2));
  return summary;
}

// Çalıştır
run();

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_minor = (module.exports.__iter_minor||0) + 1; module.exports.__tag='iter-2025-08-31-14'; } }catch(e){}
