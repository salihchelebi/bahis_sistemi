// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: opportunity_engine.js
// Konum: C:\codes\bahis\yedek\futbol\js\opportunity_engine.js
// opportunity_engine.js — Fırsat motoru (RevX/DelilX uyumlu)

import * as core from './eFootball.js';
import { SampleData } from './sd.js';
import { applySmartFilter, Delil } from './smart_filter.js';

const STORE = 'opp_engine_state_v1';
const HIST = 'opp_history_v1';
const EPS = 1e-12;

function nowTs(){ return new Date().toISOString(); }
function saveState(obj){ try{ localStorage.setItem(STORE, JSON.stringify(obj)); }catch{} }
function loadState(){ try{ return JSON.parse(localStorage.getItem(STORE)||'{}'); }catch{return {}} }
function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }
function ewma(prev, cur, rho=0.85){ if(typeof prev!=='number' || isNaN(prev)) return cur; return rho*prev + (1-rho)*cur; }
function delil(msg, type='info'){ return Delil.log(msg, type); }
function clamp(x,min,max){ return Math.max(min, Math.min(max, x)); }
function normalizeOddsArray(arr, logs){
	const out = (arr||[]).map(o=>{
		if(typeof o!=='number' || !isFinite(o)) return o;
		if(o>15){ logs.push(delil(`Aykırı oran tespit: ${o} → 15.00’a kırpıldı`,'warn')); return 15; }
		if(o<1.01){ logs.push(delil(`Aykırı oran tespit: ${o} → 1.01’e yükseltildi`,'warn')); return 1.01; }
		return o;
	});
	return out;
}

/**
 * Tutarlılık kontrolü (örnek): MS vs DC kaba sınamalar
 */
function consistencyChecks(markets, logs){
	try{
		if(markets?.ms?.found && markets?.dc?.found){
			const ms = markets.ms.odds || [];
			const dc = markets.dc.odds || [];
			if(ms.length===3 && dc.length===3){
				const ms1 = ms[0], msX = ms[1], ms2 = ms[2];
				const dc1x = dc[0];
				if(ms1 && dc1x && (1/ms1) < (1/dc1x)-0.05){
					logs.push(delil(`Tutarlılık uyarısı: MS1=${ms1} ile 1X=${dc1x} arasında olası çelişki`,'warn'));
				}
			}
		}
	}catch{}
}

/**
 * Sd.js parse + özet
 */
export function ingestFromSD(text) {
	const logs = [];
	const src = String(text || '').trim() || String(SampleData?.text || '');
	if(!src){
		logs.push(delil('Sd.js boş veya okunamadı','err'));
		return { text:'', markets:{}, logs, foundCount:0 };
	}
	const markets = core.parseAllMarkets(src, (m)=>logs.push(`[regex] ${m}`));
	consistencyChecks(markets, logs);
	let foundCount = 0;
	Object.values(markets).forEach(m=>{ if(m?.found) foundCount++; });
	logs.push(delil(`Sd.js parse edildi, ${foundCount} market bulundu`,'ok'));
	return { text: src, markets, logs, foundCount };
}

/**
 * MS pazarından fırsatlar üret
 */
export function computeMSOpportunities(text, state={}){
	const outLogs = [];
	const { markets, logs } = ingestFromSD(text);
	outLogs.push(...logs);

	if(!markets?.ms?.found){
		outLogs.push(delil('MS pazarı yok, fırsat üretilemedi','warn'));
		return { rows:[], logs: outLogs };
	}

	// Piyasa olasılıkları (vig-free) + outlier normalize
	let msOdds = markets.ms.odds || [];
	msOdds = normalizeOddsArray(msOdds, outLogs);

	const impliedMS = core.calculateImplied(msOdds, (m)=>outLogs.push(m));
	const p_mkt = core.removeVig(impliedMS.raw, (m)=>outLogs.push(m)).p_vigfree;

	// OU 2.5 → λ_total
	let pOver25 = NaN;
	if(markets?.ou?.found){
		const ouImpl = core.calculateImplied(normalizeOddsArray(markets.ou.odds, outLogs));
		pOver25 = core.removeVig(ouImpl.raw).p_vigfree[1];
	} else {
		outLogs.push(delil('OU2.5 yok → EWMA varsayılan oranlarla çalıştırıldı','warn'));
		const st = loadState();
		pOver25 = ewma(st.pOver25 ?? 0.5, 0.5, 0.9);
	}
	const mu_total = core.solveMuTotal(pOver25, (m)=>outLogs.push(m));

	// Ev TT1.5 → μ_home (yoksa EWMA)
	let pHome_ge2 = NaN;
	if(markets?.tt?.found){
		const ttImpl = core.calculateImplied(normalizeOddsArray(markets.tt.odds, outLogs));
		pHome_ge2 = core.removeVig(ttImpl.raw).p_vigfree[1];
	} else {
		outLogs.push(delil('Ev TT1.5 yok → EWMA varsayılan oranlarla çalıştırıldı','warn'));
		const st = loadState();
		pHome_ge2 = ewma(st.pHome_ge2 ?? 0.35, 0.35, 0.9);
	}
	const mu_home = core.solveMuHome(pHome_ge2, (m)=>outLogs.push(m));
	const mu_away = core.solveMuAway(mu_total, mu_home, (m)=>outLogs.push(m));

	// Model → MS olasılıkları ve fair
	const model = core.calculateMSModel(mu_home, mu_away, (m)=>outLogs.push(m));
	const modelPs = [model.P_H, model.P_X, model.P_A];
	const fair = core.calculateFairOdds(modelPs, (m)=>outLogs.push(m));

	// EV + Kelly + skor
	const labels = ['MS1','MSX','MS2'];
	const rows = labels.map((label, i)=>{
		const P = modelPs[i] || 0;
		const odd = msOdds[i] || NaN;
		const k = kellyStake(P, odd);
		const EV = P*odd - 1;
		const valuePct = EV*100;
		const signals = core.computeSignals(pOver25, mu_home, (m)=>outLogs.push(m));
		// skor 0–100 normalize
		let score = 60*clamp(valuePct/20, 0, 1) + 30*clamp(k/0.2, 0, 1) + 10*clamp((signals.S||0), 0, 1);
		score = clamp(score, 0, 100);
		return {
			market:'MS', sel:label,
			p_model:P, p_mkt:p_mkt[i] || NaN,
			fair: fair[i] || NaN, odd,
			valuePct, kelly:k, score,
			method: 'Poisson+Kelly',
			meta:{ mu_total, mu_home, mu_away, signalsS:signals.S||0 }
		};
	});

	// Filtre: pozitif EV ve Kelly>0.05
	const prelim = rows.filter(r=> r.valuePct>0 && r.kelly>0.05);
	outLogs.push(delil(`Kelly/EV filtresi: ${rows.length} → ${prelim.length}`,'ok'));

	// Smart filter uygula
	const filtered = applySmartFilter(prelim, state);
	outLogs.push(...filtered.logs);

	// State kaydet (EWMA için)
	saveState({ pOver25, pHome_ge2, ts: nowTs() });

	return { rows: filtered.rows, logs: outLogs };
}

/**
 * EffectWeights değerlendirme (genel kalite skoru)
 */
export function evaluateEffectWeights(weights=[], markets={}){
	const logs = [];
	if(!Array.isArray(weights) || weights.length===0){
		logs.push(delil('EffectWeights boş','warn'));
		return { score:0, details:[], logs };
	}
	let totalW = 0, coveredW = 0;
	const details = weights.map(w=>{
		const key = String(w.market||'').toLowerCase();
		const hit =
			key.includes('maç sonucu') ? markets?.ms?.found :
			key.includes('çifte şans') ? markets?.dc?.found :
			key.includes('handikap') ? markets?.hcap?.found :
			key.includes('ilk yarı') ? markets?.fh?.found :
			key.includes('toplam gol') ? markets?.ou?.found :
			key.includes('karşılıklı gol') ? false :
			key.includes('korner') ? false :
			false;
		totalW += Number(w.weight||0);
		if(hit) coveredW += Number(w.weight||0);
		return { market:w.market, weight:w.weight, covered: !!hit };
	});
	const coverage = totalW>0 ? coveredW/totalW : 0;
	const score = Math.round(100*(0.75*coverage + 0.25));
	logs.push(delil(`EffectWeights değerlendirme: kapsama=${(coverage*100).toFixed(1)}%, skor=${score}/100`,'ok'));
	return { score, details, logs };
}

/**
 * Geçmiş çıktıya ekle (localStorage)
 */
export function appendHistory(entry){
	try{
		const arr = JSON.parse(localStorage.getItem(HIST)||'[]');
		arr.unshift({ ts: nowTs(), ...entry });
		if(arr.length>50) arr.length = 50;
		localStorage.setItem(HIST, JSON.stringify(arr));
	}catch{}
}

/**
 * Ana çalıştırıcı — tüm akış
 */
export function runOpportunityEngine(options={}){
	const logs = [];
	const text = options?.text || SampleData?.text || '';
	const state = options?.state || { minute: 60, score:{home:0,away:0}, reds:{home:0,away:0} };
	const weights = options?.weights || [];

	// Parse ve MS fırsatları (oyun-tipi filtresi örnek: yalnız MS çalıştırılıyor)
	const parsed = ingestFromSD(text);
	logs.push(...parsed.logs);

	const ms = computeMSOpportunities(text, state);
	logs.push(...ms.logs);

	if(weights && weights.length){
		const ew = evaluateEffectWeights(weights, parsed.markets);
		logs.push(...ew.logs);
	}

	// Skorlamaya göre sırala
	const sorted = (ms.rows||[]).slice().sort((a,b)=> (b.score||0)-(a.score||0));
	const top = sorted.slice(0, 9);

	// DelilX özet
	top.forEach((r,i)=>{
		const kellyPct = (r.kelly*100).toFixed(2);
		logs.push(delil(`Top${i+1}: ${r.market} ${r.sel} EV=${r.valuePct.toFixed(2)}% Kelly=${kellyPct}% Score=${r.score.toFixed(1)} Metod=${r.method}`,'ok'));
		if(r.kelly > 0.07) logs.push(delil(`Kelly>${(0.07*100).toFixed(0)} — fırsat kaydedildi (${r.sel})`,'ok'));
	});

	return { rows: top, logs };
}

// Tarayıcı kancası
if(typeof window !== 'undefined'){
	window.__opp = {
		ingestFromSD,
		computeMSOpportunities,
		evaluateEffectWeights,
		runOpportunityEngine,
		appendHistory
	};
}

// CommonJS compatibility + CLI guard (node safe run)
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { ingestFromSD, computeMSOpportunities, evaluateEffectWeights, runOpportunityEngine }); } }catch(e){}
// debug marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\opportunity_engine.js'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__batch='iter-2025-08-31-10'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-92'; } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('opportunity_engine.js')){
	console.log('opportunity_engine ready');
}
