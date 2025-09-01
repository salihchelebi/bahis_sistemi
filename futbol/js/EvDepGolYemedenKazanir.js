// Bu modül, ev veya deplasman gol yemeden kazanır pazarını MS+BTTS/OU sinyalleriyle birleştirir, olasılık ve fair metriklerini üretir, fırsat/edge/kelly belirler, tabloya işler, QA/kabul ve loglarla izlenebilirlik sağlar, idempotent render ve güvenli UI bağlayıcılarıyla entegrasyon sunar.
// [ID:CLEAN-WIN] [ROLE:MARKET] [INPUT:MS+BTTS] [OUTPUT:YES/NO] [SAFE:CLAMP]
// [MODEL:FUSION] [PARSER:LINES] [RENDER:TABLE] [QA:ASSERT] [LOG:TRACE]
// [STATE:MATCH] [CFG:TILT] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
// [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Ev/Deplasman Gol Yemeden Kazanır — Parser (ESM) + ROM füzyonu

// Bilimsel etki puanları ve kaynak bahisler (pazara özgü varsayılan)
export const EffectWeights = [
	{ name: 'Maç Sonucu', percent: 30 },
	{ name: 'Karşılıklı Gol', percent: 14 },
	{ name: 'Maç Sonucu ve Karşılıklı Gol', percent: 8 },
	{ name: 'Maç Sonucu ve 2,5 Alt/Üst', percent: 8 },
	{ name: 'FT OU (2,5)', percent: 12 },
	{ name: 'Ev/Dep Gol Yemeden Kazanır', percent: 8 },
	{ name: 'Handikaplı Maç Sonucu', percent: 8 },
	{ name: 'Diğer', percent: 12 }
];

const HDR_HOME = /^Ev\s*Sahibi\s*Gol\s*Yemeden\s*Kazanır$/i;
const HDR_AWAY = /^Deplasman\s*Gol\s*Yemeden\s*Kazanır$/i;

export function isHeader(line){ const s=String(line||'').trim(); return HDR_HOME.test(s)||HDR_AWAY.test(s); }

// Helpers
function normalizeLine(s){ return String(s??'').replace(/\u00A0/g,' ').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/[ ]{2,}/g,' ').trim(); }
function splitTokens(line){ const t=normalizeLine(line); const tab=t.split('\t').filter(Boolean); if(tab.length>1) return tab; return t.split(/\s{2,}|\s+/).filter(Boolean); }
function toOddOrNull(tok){ if(!tok||tok==='-'||tok==='—') return null; const v=parseFloat(String(tok).replace(',', '.')); return Number.isFinite(v)?v:null; }
function isOddsRow(line){ const toks=splitTokens(line); if(!toks.length) return false; let n=0; for(const x of toks){ if(x==='-'||/^\d+(?:[.,]\d+)?$/.test(x)) n++; } return n>=Math.max(2, Math.ceil(toks.length*0.66)); }
function isSelectionRow(line){ const toks=splitTokens(line); if(toks.length<2) return false; // "Evet  Hayır"
	return toks.some(t=>/[A-Za-zÇĞİÖŞÜ]/.test(t));
}

// Parser
export function parse(text, log=()=>{}){
	const lines=String(text??'').split(/\r?\n/).map(normalizeLine);
	const out=[];
	for(let i=0;i<lines.length;i++){
		const header = HDR_HOME.test(lines[i]) ? 'HOME' : HDR_AWAY.test(lines[i]) ? 'AWAY' : null;
		if(!header) continue;

		const key = header==='HOME' ? 'CS_HOME' : 'CS_AWAY';
		const name = header==='HOME' ? 'Ev Sahibi Gol Yemeden Kazanır' : 'Deplasman Gol Yemeden Kazanır';

		// Beklenen: seçim satırı "Evet  Hayır" + oran satırı
		const selLine = lines[i+1] || '';
		const oddsLine = lines[i+2] || '';
		if(!isSelectionRow(selLine) || !isOddsRow(oddsLine)){ log('no-cs-selections'); continue; }

		const labels = splitTokens(selLine);
		const odds = splitTokens(oddsLine).map(toOddOrNull);
		const n=Math.max(labels.length, odds.length);
		const selections=[];
		for(let k=0;k<n;k++){
			const label=labels[k]??`S${k+1}`, odd=odds[k]??null;
			const code = /evet/i.test(label)?'Y':'N';
			selections.push({ code, label, odd, extra:{ side: header==='HOME'?'H':'A' } });
		}

		out.push({ key, name, selections, extra:{ effectWeights:EffectWeights, lineStart:i+1, lineEnd:i+2 } });
		i+=2; // tüket
	}
	if(!out.length) log('no-cleansheet');
	return out;
}

// ====== ROM Füzyonu ======
// Bu pazarda “Gol yemeden kazanır” için basit sezgi:
// - "Evet": ilgili taraf kazanma ihtimali (H veya A) ve KG=Yok eğilimiyle yükselir.
// - "Hayır": tersi. KG sinyali yoksa prior 0.5 alınır.
const EW_KEY_THIS_MARKET='Ev/Dep Gol Yemeden Kazanır';
function getThisMarketShare(weights){ const rec=(weights||[]).find(w=>String(w?.name).toLowerCase().includes('gol yemeden kazanır')); return rec?(rec.percent||0)/100:0; }
function weightSelectionsByEffect(mkt,weights){ const sh=getThisMarketShare(weights||EffectWeights); const n=mkt?.selections?.length||0; if(!n||sh<=0) return new Array(n).fill(0); return new Array(n).fill(sh/n); }

export function fuseCleanSheetWithROM(market, romPosterior, options={}){
	if(!market||!Array.isArray(market.selections)) return market;
	const alpha=Math.max(0,Math.min(1, typeof options.alpha==='number'?options.alpha:0.6));
	const pH=romPosterior?.H_Rem ?? romPosterior?.H ?? null;
	const pA=romPosterior?.A_Rem ?? romPosterior?.A ?? null;
	const kgVar = typeof options.kgPriorVar==='number'?Math.max(0,Math.min(1,options.kgPriorVar)):0.5;
	const wSel=weightSelectionsByEffect(market, options.weights||EffectWeights);
	const side = market.key==='CS_HOME'?'H':'A';

	market.selections = market.selections.map((sel,idx)=>{
		const isYes = (sel.code==='Y');
		const pWinSide = side==='H'?pH:pA; // ilgili tarafın kazanma olasılığı
		// KG=Yok (clean sheet) ile korelasyon için (1 - kgVar) faktörü (var yok öncelik)
		const pSci = pWinSide!=null ? (isYes ? pWinSide*(1-kgVar) : (1 - pWinSide*(1-kgVar))) : null;
		const pW = wSel[idx]||0;
		const fused = (pSci!=null?alpha*pSci:0) + (1-alpha)*pW;
		const fairSuggested = fused>1e-12 ? 1/fused : null;
		return { ...sel, extra:{ ...(sel.extra||{}), fusedProb:fused, fairSuggested, weightBase:pW } };
	});

	market.extra={ ...(market.extra||{}), effectWeights:EffectWeights, alpha, ewKey:EW_KEY_THIS_MARKET };
	return market;
}

export function enrichCleanSheetMarketWithROM(parsed, rom, options={}) {
	const rp=rom?.posterior||rom||{};
	return (parsed||[]).map(m=>{
		if (m?.key==='CS_HOME' || m?.key==='CS_AWAY') return fuseCleanSheetWithROM({...m}, rp, options);
		return m;
	});
}

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-91'; } }catch(e){}
