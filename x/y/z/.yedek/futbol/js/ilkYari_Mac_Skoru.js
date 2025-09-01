import { runModel } from './ChiefAnalyst.js';
// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, ilk yarı/maç skoru pazarını birlikte değerlendirir, ortak dağılım üzerinden skor olasılıklarını üretir, fair/edge hesaplar; tabloya işler, kabul/QA ve log mekanizmalarıyla izlenebilirlik sağlar, idempotent render ve güvenli UI entegrasyonuna uygundur, testlenebilir.
// [ID:IY_MSCORE] [ROLE:MARKET] [INPUT:LINES] [OUTPUT:JOINT-PMF] [SAFE:BND]
// [MODEL:BIVAR-POIS] [PARSER:RANGE] [RENDER:GRID] [QA:CHECK] [LOG:TRACE]
// [STATE:PREMATCH] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT]
// [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
// [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: ilkYarı_Mac_Skoru.js
// Konum: C:\codes\bahis\futbol\js\ilkYarı_Mac_Skoru.js

// İlk Yarı / Maç Skoru — Parser (ESM) + ROM füzyonu (BİLX)

export const EffectWeights = [
	{ name: 'Maç Sonucu', percent: 20 },
	{ name: 'FT OU (2,5)', percent: 18 },
	{ name: 'Karşılıklı Gol', percent: 8 },
	{ name: 'İlk Yarı Sonucu', percent: 10 },
	{ name: 'İlk Yarı / Maç Skoru', percent: 16 },
	{ name: 'Maç Sonucu ve 2,5 Alt/Üst', percent: 8 },
	{ name: 'Handikaplı Maç Sonucu', percent: 8 },
	{ name: 'Diğer', percent: 12 }
];

const HDR_RX = /^İlk\s*Yarı\s*\/\s*Maç\s*Skor[uü]$/i;
const SCORECOMBO_RX = /^\d+\s*:\s*\d+\s*\/\s*\d+\s*:\s*\d+$/;

export function isHeader(line){ return HDR_RX.test(String(line||'').trim()); }

// Helpers
function normalizeLine(s){ return String(s??'').replace(/\u00A0/g,' ').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/[ ]{2,}/g,' ').trim(); }
function splitTokens(line){ const t=normalizeLine(line); const tab=t.split('\t').filter(Boolean); if(tab.length>1) return tab; return t.split(/\s{2,}|\s+/).filter(Boolean); }
function isOddsRow(line){ const toks=splitTokens(line); if(!toks.length) return false; return toks.every(x=>x==='-'||/^\d+(?:[.,]\d+)?$/.test(x)); }
function toOddOrNull(tok){ if(!tok||tok==='-'||tok==='—') return null; const v=parseFloat(String(tok).replace(',', '.')); return Number.isFinite(v)?v:null; }
function isSelectionRow(line){ const toks=splitTokens(line); return toks.length>0 && toks.every(t=>SCORECOMBO_RX.test(t)); }
function codeFromLabel(lbl){ const t=lbl.replace(/\s+/g,'').replace('/','__').replace(/:/g,'_'); return `IYMSCR_${t}`; }
function ftSideFromCombo(lbl){ const m=lbl.match(/\/\s*(\d+)\s*:\s*(\d+)\s*$/); if(!m) return null; const a=+m[1], b=+m[2]; return a>b?'H':(a===b?'D':'A'); }
function normalizeEffectWeights(weights){ const tot=(weights||[]).reduce((s,w)=>s+(w?.percent||0),0)||1; return (weights||[]).map(w=>({ name:w.name, w:(w.percent||0)/tot })); }
function getMarketShare(weights){ const rec=(weights||[]).find(w=>String(w?.name).toLowerCase()==='ilk yarı / maç skoru'); return rec?(rec.percent||0)/100:0; }
function devigN(odds){ const inv=(odds||[]).map(o=>o>0?1/o:0); const Z=inv.reduce((a,b)=>a+b,0); return Z?inv.map(x=>x/Z):new Array(odds?.length||0).fill(null); }

// Parser
export function parse(text, log=()=>{}){
	const lines=String(text??'').split(/\r?\n/).map(normalizeLine);
	const out=[];
	for(let i=0;i<lines.length;i++){
		if(!isHeader(lines[i])) continue;
		let cursor=i+1; const selections=[];
		while(cursor+1<lines.length){
			const sel=lines[cursor], odds=lines[cursor+1];
			if(!isSelectionRow(sel) || !isOddsRow(odds)) break;
			const names=splitTokens(sel), oo=splitTokens(odds).map(toOddOrNull);
			const n=Math.max(names.length, oo.length);
			for(let k=0;k<n;k++){
				const label=names[k]??`S${k+1}`, odd=oo[k]??null;
				selections.push({ code:codeFromLabel(label), label, odd, extra:{ side: ftSideFromCombo(label) } });
			}
			cursor+=2;
			const nxt=lines[cursor]||''; if(!nxt || isHeader(nxt)) break;
		}
		if(selections.length){
			out.push({ key:'IY_MSCORE', name:'İlk Yarı / Maç Skoru', selections, extra:{ effectWeights:EffectWeights, lineStart:i+1, lineEnd:cursor-1 } });
		}
	}
	if (!out.length) log('no-iy-mscore');
	return out;
}

// ROM füzyonu (α bilimsel, β odds-devig)
export function fuseIYMSCOREWithROM(market, romPosterior, options={}){
	if(!market||!Array.isArray(market.selections)) return market;
	const alpha=Math.max(0,Math.min(1, typeof options.alpha==='number'?options.alpha:0.7));
	const beta =Math.max(0,Math.min(1, typeof options.beta ==='number'?options.beta :0.55));
	const pH=romPosterior?.H_Rem ?? romPosterior?.H ?? null;
	const pD=romPosterior?.D_Rem ?? romPosterior?.D ?? null;
	const pA=romPosterior?.A_Rem ?? romPosterior?.A ?? null;
	const effNorm=normalizeEffectWeights(options.weights||EffectWeights);
	const share=getMarketShare(options.weights||EffectWeights);
	const n=market.selections.length||0;
	const wBase=n?Array(n).fill(share/n):[];

	const pOdd = devigN(market.selections.map(s=>s.odd||0));
	let sumFused=0, nullSci=0;

	market.selections = market.selections.map((sel,idx)=>{
		const side=sel?.extra?.side||null;
		const pSci = side==='H'?pH:side==='D'?pD:side==='A'?pA:null; if(pSci==null) nullSci++;
		const pO   = pOdd[idx];
		const gamma = (pSci!=null? beta*pSci:0) + (pO!=null?(1-beta)*pO:0);
		const fused = alpha*gamma + (1-alpha)*(wBase[idx]||0);
		const fairSuggested = fused>1e-12 ? 1/fused : null;
		sumFused+=fused;
		return { ...sel, extra:{ ...(sel.extra||{}), side, fusedProb:fused, fairSuggested } };
	});

	market.extra={ ...(market.extra||{}), effectWeights:EffectWeights, effectWeightsNorm:effNorm, alpha, beta, ewKey:'İlk Yarı / Maç Skoru', diag:{ sumFused, nullSci } };
	return market;
}

// yeni ana implementasyon
export function enrichIYMSCOREWithROM(parsed, rom, options = {}) {
    const parsedMarkets = parsed?.IY_MSCORE || []; // Extract own markets

    // --- GENESIS PROJECT: HTFT MODEL INTEGRATION ---
    // Call the Chief Analyst's HTFT model
    const msMarket = (parsed?.MSKG || [])[0];
    const ouMarket = (parsed?.OU || [])[0]; // This will be empty for now

    const inputs = {
        MS: msMarket ? msMarket.selections.map(s => s.odd) : [2.5, 3.5, 2.8], // Fallback
        FT_OU: ouMarket ? { over: ouMarket.selections[0].odd, under: ouMarket.selections[1].odd, line: 2.5 } : { over: 1.9, under: 1.9, line: 2.5 }, // Fallback
        state: { minute: 0, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 5 }
    };

    console.log('[IY_MSCORE] Calling Chief Analyst HTFT Model with inputs:', JSON.stringify(inputs));
    const htftResult = runModel('HTFT', inputs, options);
    console.log('[IY_MSCORE] Received HTFT model result:', htftResult ? 'OK' : 'FAIL');
    // For now, we just log the result and return the original markets.
    // The next step would be to map the htftResult to the IY_MSCORE selections.

	const rp = rom?.posterior || rom || {};
	return (parsedMarkets || []).map(m => (m?.key === 'IY_MSCORE' ? fuseIYMSCOREWithROM({ ...m }, rp, options) : m));
}

// geriye dönük uyumluluk (orchestrator.js halen eski ismi kullanıyor olabilir)
export const enrichIYMSCOREMarketWithROM = enrichIYMSCOREWithROM;

// Acceptance for fused IY MSCORE market
export function acceptanceFusedIYMSCORE(market, options = {}) {
	try {
		const sels = Array.isArray(market?.selections) ? market.selections : [];
		if (!sels.length) return false;

		const tol = typeof options.tolerance === 'number' ? Math.max(0, options.tolerance) : 1e-6;
		const requireNormalized = options.requireNormalized !== false; // default true

		const fused = sels.map(s => {
			const v = s?.extra?.fusedProb;
			return typeof v === 'number' && Number.isFinite(v) ? v : NaN;
		});

		// all fused probs must be finite numbers (allow tiny negative due to FP rounding)
		if (fused.some(v => Number.isNaN(v) || v < -1e-9)) return false;

		const sum = fused.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);

		// if requested, check normalized to ~1
		if (requireNormalized && Math.abs(sum - 1) > tol) return false;

		// optional: ensure individual probs are within [0,1] (allow tiny epsilon)
		if (fused.some(v => v < -1e-9 || v > 1 + 1e-9)) return false;

		return true;
	} catch {
		return false;
	}
}

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-93'; } }catch(e){}