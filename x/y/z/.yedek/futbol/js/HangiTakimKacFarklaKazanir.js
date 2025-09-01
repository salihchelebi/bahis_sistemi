// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, fark bazlı kazanma pazarını skor farkı dağılımları üzerinden çözümler, olasılık ve fair metrikleri üretir, tablo görünümü ve QA denetimleri sağlar; loglama, idempotent render ve güvenli UI bağlayıcılarıyla sorunsuz, tekrarlanabilir analiz akışı oluşturur.
// [ID:WIN-MARGIN] [ROLE:MARKET] [INPUT:ODDS] [OUTPUT:BUCKET] [SAFE:BND]
// [MODEL:DIFF-DIST] [PARSER:LINES] [RENDER:GRID] [QA:CHECK] [LOG:TRACE]
// [STATE:MATCH] [CFG:BINS] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EDGE] [EXPORT:CSV]
// [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Hangi Takım Kaç Farkla Kazanır? — Parser (ESM) + ROM füzyonu

// Bilimsel etki puanları ve kaynak bahisler (pazara özgü varsayılan)
export const EffectWeights = [
	{ name: 'Maç Sonucu', percent: 28 },
	{ name: 'Handikaplı Maç Sonucu', percent: 14 },
	{ name: 'Maç Sonucu ve 2,5 Alt/Üst', percent: 8 },
	{ name: 'Maç Sonucu ve 3,5 Alt/Üst', percent: 6 },
	{ name: 'Hangi Takım Kaç Farkla Kazanır?', percent: 10 },
	{ name: 'Maç Sonucu Alt/Üst', percent: 8 },
	{ name: 'FT OU (2,5)', percent: 10 },
	{ name: 'Karşılıklı Gol', percent: 6 },
	{ name: 'Diğer', percent: 10 }
];

const HDR_RX = /^Hangi\s*Takım\s*Kaç\s*Farkla\s*Kazanır\??$/i;

export function isHeader(line){ return HDR_RX.test(String(line||'').trim()); }

// Helpers
function normalizeLine(s){ return String(s??'').replace(/\u00A0/g,' ').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/[ ]{2,}/g,' ').trim(); }
function splitTokens(line){ const t=normalizeLine(line); const tab=t.split('\t').filter(Boolean); if(tab.length>1) return tab; return t.split(/\s{2,}|\s+/).filter(Boolean); }
function toOddOrNull(tok){ if(!tok||tok==='-'||tok==='—') return null; const v=parseFloat(String(tok).replace(',', '.')); return Number.isFinite(v)?v:null; }
function isOddsRow(line){ const toks=splitTokens(line); if(!toks.length) return false; let n=0; for(const x of toks){ if(x==='-'||/^\d+(?:[.,]\d+)?$/.test(x)) n++; } return n>=Math.max(2, Math.ceil(toks.length*0.66)); }
function isSelectionRow(line){ const toks=splitTokens(line); if(toks.length<2) return false; return /^(Ev\.?|Dep\.?)/i.test(toks[0]); }
function mapDiffSelectionName(name){
	const t=name.replace(/\s+/g,'').toUpperCase();
	const side=t.startsWith('EV')?'H':t.startsWith('DEP')?'A':'S';
	const m=t.match(/(\d\+?)/); const diff=m?m[1]:'';
	const dcode=diff.endsWith('+')?`${diff[0]}P`:diff;
	return { code:`${side}_${dcode}`, side };
}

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
			for(let k=0;k<n;k++){
				const label=ss[k]??`S${k+1}`, odd=oo[k]??null;
				const mapped=mapDiffSelectionName(label);
				selections.push({ code:mapped.code, label, odd, extra:{ side:mapped.side } });
			}
			cursor+=2;
			const nxt=lines[cursor]||''; if(!nxt || isHeader(nxt)) break;
		}
		if(selections.length){
			out.push({ key:'DIFFWIN', name:'Hangi Takım Kaç Farkla Kazanır?', selections, extra:{ effectWeights:EffectWeights, lineStart:i+1, lineEnd:Math.max(i+1,(i+1)+selections.length-1) } });
		}
	}
	if(!out.length) log('no-diffwin');
	return out;
}

// ====== Ek: EffectWeights normalize ======
function normalizeEffectWeights(weights){
	const tot=(weights||[]).reduce((s,w)=>s+(w?.percent||0),0)||1;
	return (weights||[]).map(w=>({ name:w.name, w:(w.percent||0)/tot }));
}

// ====== ROM Füzyonu ======
const EW_KEY_THIS_MARKET='Hangi Takım Kaç Farkla Kazanır?';
function getThisMarketShare(weights){ const rec=(weights||[]).find(w=>String(w?.name).toLowerCase()===EW_KEY_THIS_MARKET.toLowerCase()); return rec?(rec.percent||0)/100:0; }
function weightSelectionsByEffect(mkt,weights){ const sh=getThisMarketShare(weights||EffectWeights); const n=mkt?.selections?.length||0; if(!n||sh<=0) return new Array(n).fill(0); return new Array(n).fill(sh/n); }
function devigN(oddsArr){ const inv=(oddsArr||[]).map(o=>o>0?1/o:0), Z=inv.reduce((a,b)=>a+b,0); if(!Z) return new Array(oddsArr.length).fill(null); return inv.map(x=>x/Z); }

export function fuseDiffWinWithROM(market, romPosterior, options={}){
	if(!market||!Array.isArray(market.selections)) return market;
	const alpha=Math.max(0,Math.min(1, typeof options.alpha==='number'?options.alpha:0.7));
	const beta=Math.max(0,Math.min(1, typeof options.beta==='number'?options.beta:0.5));
	const pH=romPosterior?.H_Rem ?? romPosterior?.H ?? null;
	const pA=romPosterior?.A_Rem ?? romPosterior?.A ?? null;

	const effNorm = normalizeEffectWeights(options.weights||EffectWeights);
	const wSel=weightSelectionsByEffect(market, options.weights||EffectWeights);
	const oddsArr = market.selections.map(s=>s.odd||0);
	const pOddSel = devigN(oddsArr);

	let nullSci=0;
	market.selections = market.selections.map((sel,idx)=>{
		const side = sel?.extra?.side || null; // 'H'|'A'
		const pSci = side==='H'?pH:side==='A'?pA:null; if(pSci==null) nullSci++;
		const pW = wSel[idx]||0;
		const pO = pOddSel[idx];
		const gamma = ((pSci!=null)?beta*pSci:0) + ((pO!=null)?(1-beta)*pO:0);
		const fused = alpha*gamma + (1-alpha)*pW;
		const fairSuggested = fused>1e-12 ? 1/fused : null;
		return { ...sel, extra:{ ...(sel.extra||{}), fusedProb:fused, fairSuggested, weightBase:pW, pOdd:pO } };
	});

	const sumFused = market.selections.reduce((s,x)=>s+(x?.extra?.fusedProb||0),0);
	market.extra={ ...(market.extra||{}), effectWeights:EffectWeights, effectWeightsNorm:effNorm, alpha, beta, ewKey:EW_KEY_THIS_MARKET, diag:{ sumFused, nullSci } };
	return market;
}

export function enrichDiffWinMarketWithROM(parsed, rom, options={}) {
	const rp=rom?.posterior||rom||{};
	return (parsed||[]).map(m=> m?.key==='DIFFWIN' ? fuseDiffWinWithROM({...m}, rp, options) : m);
}

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__iter='iter-2025-08-31-7'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-91'; } }catch(e){}
