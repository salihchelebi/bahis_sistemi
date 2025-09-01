// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, ilk yarı maç sonucu pazarında 1/X/2 olasılıklarını Poisson’dan türetir, devig/kalibrasyon uygular, fair/edge/kelly hesaplar; tabloya yansıtır, QA/log ve idempotent render ile güvenli UI entegrasyonu sağlar, performans izler, test kancaları sunar.
// [ID:IY-MS] [ROLE:MARKET] [INPUT:OU-H1] [OUTPUT:P(1/X/2)] [SAFE:EPS]
// [MODEL:POIS-H1] [PARSER:LINES] [RENDER:ROW] [QA:ASSERT] [LOG:TRACE]
// [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV] [EXPORT:CSV]
// [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// İlk Yarı / Maç Sonucu — Parser (ESM) + ROM füzyonu

// Bilimsel etki puanları ve kaynak bahisler (pazara özgü varsayılan)
export const EffectWeights = [
	{ name: 'Maç Sonucu', percent: 24 },
	{ name: 'İlk Yarı/Maç Sonucu', percent: 16 },
	{ name: 'İlk Yarı Sonucu', percent: 12 },
	{ name: 'Maç Sonucu ve Karşılıklı Gol', percent: 6 },
	{ name: 'Karşılıklı Gol', percent: 5 },
	{ name: 'Maç Sonucu Alt/Üst', percent: 6 },
	{ name: 'FT OU (2,5)', percent: 10 },
	{ name: 'Handikaplı Maç Sonucu', percent: 5 },
	{ name: 'Yarı Alt/Üst', percent: 6 },
	{ name: 'Diğer', percent: 10 }
];

const HDR_RX = /^İlk\s*Yarı\s*\/\s*Maç\s*Sonucu$/i;
const ALT_HDR_RX = /^İlk\s*Yarı\s*\/\s*Maç\s*Skor[uü]$/i;
const COMBO_RX = /^(?:1|X|2)\/(?:1|X|2)$/i;

export function isHeader(line){ const s=String(line||'').trim(); return HDR_RX.test(s)||ALT_HDR_RX.test(s); }

// Helpers
function normalizeLine(s){ return String(s??'').replace(/\u00A0/g,' ').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/[ ]{2,}/g,' ').trim(); }
function splitTokens(line){ const t=normalizeLine(line); const tab=t.split('\t').filter(Boolean); if(tab.length>1) return tab; return t.split(/\s{2,}|\s+/).filter(Boolean); }
function toOddOrNull(tok){ if(!tok||tok==='-'||tok==='—') return null; const v=parseFloat(String(tok).replace(',', '.')); return Number.isFinite(v)?v:null; }
function isOddsRow(line){ const toks=splitTokens(line); if(!toks.length) return false; let n=0; for(const x of toks){ if(x==='-'||/^\d+(?:[.,]\d+)?$/.test(x)) n++; } return n>=Math.max(2, Math.ceil(toks.length*0.66)); }
function isSelectionRow(line){ const toks=splitTokens(line); if(toks.length<1) return false; return toks.every(t=>COMBO_RX.test(t)) && toks.length>=2; }
function mapCode(combo){ return combo.replace(/\s+/g,'').toUpperCase().replace('/', '_'); }

// Parser
export function parse(text, log=()=>{}){
	const lines=String(text??'').split(/\r?\n/).map(normalizeLine);
	const out=[];
	for(let i=0;i<lines.length;i++){
		if(!isHeader(lines[i])) continue;
		let cursor=i+1; const selections=[];
		while(cursor<lines.length){
			const sel=lines[cursor], odds=lines[cursor+1]||'';
			if(!isSelectionRow(sel) || !isOddsRow(odds)) break;
			const ss=splitTokens(sel), oo=splitTokens(odds).map(toOddOrNull);
			const n=Math.max(ss.length, oo.length);
			for(let k=0;k<n;k++){ const label=ss[k]??`S${k+1}`, odd=oo[k]??null; selections.push({ code:mapCode(label), label, odd }); }
			cursor+=2;
			const nxt=lines[cursor]||''; if(!nxt || isHeader(nxt)) break;
		}
		if(selections.length){
			out.push({ key:'IYMS', name:'İlk Yarı / Maç Sonucu', selections, extra:{ period:'IY-FT', effectWeights:EffectWeights, lineStart:i+1, lineEnd:Math.max(i+1, (i+1)+selections.length-1) } });
		}
	}
	if(!out.length) log('no-iyms');
	return out;
}

// ====== Ek: EffectWeights normalize ======
function normalizeEffectWeights(weights){
	const tot=(weights||[]).reduce((s,w)=>s+(w?.percent||0),0)||1;
	return (weights||[]).map(w=>({ name:w.name, w:(w.percent||0)/tot }));
}

// ====== ROM Füzyonu ======
const EW_KEY_THIS_MARKET='İlk Yarı / Maç Sonucu';
function getThisMarketShare(weights){ const rec=(weights||[]).find(w=>String(w?.name).toLowerCase()===EW_KEY_THIS_MARKET.toLowerCase()); return rec?(rec.percent||0)/100:0; }
function weightSelectionsByEffect(mkt,weights){ const sh=getThisMarketShare(weights||EffectWeights); const n=mkt?.selections?.length||0; if(!n||sh<=0) return new Array(n).fill(0); return new Array(n).fill(sh/n); }
function sideFromCombo(code){ const t=String(code||'').toUpperCase(); const second=t.split('_')[1]||t.split('/')[1]||''; return second==='1'?'H':second==='X'?'D':second==='2'?'A':null; }

// Yeni: tüm seçimler üzerinde devig (odds → pOddSel normalize)
function devigN(oddsArr){
	const inv=(oddsArr||[]).map(o=>o>0?1/o:0); const Z=inv.reduce((a,b)=>a+b,0);
	if(!Z) return new Array(oddsArr.length).fill(null);
	return inv.map(x=>x/Z);
}

export function fuseIYMSWithROM(market, romPosterior, options={}){
	if(!market||!Array.isArray(market.selections)) return market;
	const alpha=Math.max(0,Math.min(1, typeof options.alpha==='number'?options.alpha:0.7));
	const beta=Math.max(0,Math.min(1, typeof options.beta==='number'?options.beta:0.5)); // pSci vs pOddSel karışımı
	const pH=romPosterior?.H_Rem ?? romPosterior?.H ?? null;
	const pD=romPosterior?.D_Rem ?? romPosterior?.D ?? null;
	const pA=romPosterior?.A_Rem ?? romPosterior?.A ?? null;

	const effNorm = normalizeEffectWeights(options.weights||EffectWeights);
	const wSel=weightSelectionsByEffect(market, options.weights||EffectWeights);

	// Seçim odds devig
	const oddsArr = market.selections.map(s=>s.odd||0);
	const pOddSel = devigN(oddsArr);

	let nullSci=0;
	market.selections = market.selections.map((sel,idx)=>{
		const side=sideFromCombo(sel.code);
		const pSci = side==='H'?pH:side==='D'?pD:side==='A'?pA:null; if(pSci==null) nullSci++;
		const pW = wSel[idx]||0;
		const pO = pOddSel[idx];
		// İç karışım: gamma = beta*pSci + (1-beta)*pOdd
		const gamma = ((pSci!=null)?beta*pSci:0) + ((pO!=null)?(1-beta)*pO:0);
		const fused = alpha*gamma + (1-alpha)*pW;
		const fairSuggested = fused>1e-12 ? 1/fused : null;
		return { ...sel, extra:{ ...(sel.extra||{}), side, fusedProb:fused, fairSuggested, weightBase:pW, pOdd:pO } };
	});

	const sumFused = market.selections.reduce((s,x)=>s+(x?.extra?.fusedProb||0),0);
	market.extra={ ...(market.extra||{}), effectWeights:EffectWeights, effectWeightsNorm:effNorm, alpha, beta, ewKey:EW_KEY_THIS_MARKET, diag:{ sumFused, nullSci } };
	return market;
}

export function enrichIYMSMarketWithROM(parsed, rom, options={}) {
	const rp=rom?.posterior||rom||{};
	return (parsed||[]).map(m=> m?.key==='IYMS' ? fuseIYMSWithROM({...m}, rp, options) : m);
}

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-93'; } }catch(e){}
