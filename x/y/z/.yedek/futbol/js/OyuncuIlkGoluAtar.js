// Oyuncu İlk Golü Atar — Parser (ESM) + ROM füzyonu

// Pazara özgü varsayılan EffectWeights
export const EffectWeights = [
	{ name: 'Maç Sonucu', percent: 12 },
	{ name: 'FT OU (2,5)', percent: 24 },
	{ name: 'Karşılıklı Gol', percent: 12 },
	{ name: 'İlk Yarı Sonucu', percent: 10 },
	{ name: 'Oyuncu İlk Golü Atar', percent: 20 },
	{ name: 'Diğer', percent: 22 }
];

const HDR_RX = /^Oyuncu\s*İlk\s*Gol[üu]\s*Atar$/i;

export function isHeader(line){ return HDR_RX.test(String(line||'').trim()); }

// Helpers
function normalizeLine(s){ return String(s??'').replace(/\u00A0/g,' ').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/[ ]{2,}/g,' ').trim(); }
function splitTokens(line){ const t=normalizeLine(line); const tab=t.split('\t').filter(Boolean); if(tab.length>1) return tab; return t.split(/\s{2,}|\s+/).filter(Boolean); }
function toOddOrNull(tok){ if(!tok||tok==='-'||tok==='—') return null; const v=parseFloat(String(tok).replace(',', '.')); return Number.isFinite(v)?v:null; }
function isOddsRow(line){ const toks=splitTokens(line); if(!toks.length) return false; return toks.every(x=>x==='-'||/^\d+(?:[.,]\d+)?$/.test(x)); }
function isNamesRow(line){ const toks=splitTokens(line); return toks.length===2 && toks.some(t=>isNaN(Number(t.replace(',','.')))); }

// Parser — iki satır bir grup
export function parse(text, log=()=>{}){
	const lines=String(text??'').split(/\r?\n/).map(normalizeLine).filter(Boolean);
	const out=[];
	for(let i=0;i<lines.length;i++){
		if(!isHeader(lines[i])) continue;
		let cursor=i+1; const selections=[]; let groupId=0;
		while(cursor+1<lines.length){
			const namesLine=lines[cursor], oddsLine=lines[cursor+1];
			if(!isNamesRow(namesLine) || !isOddsRow(oddsLine)) break;
			const [nameL, nameR]=splitTokens(namesLine);
			const [oddL, oddR]=splitTokens(oddsLine).map(toOddOrNull);
			selections.push({ code:'PL_FST_L', label:nameL, odd:oddL, extra:{ col:'L', groupId } });
			selections.push({ code:'PL_FST_R', label:nameR, odd:oddR, extra:{ col:'R', groupId } });
			groupId++; cursor+=2;
		}
		if(selections.length){
			out.push({ key:'PLY_FST', name:'Oyuncu İlk Golü Atar', selections, extra:{ effectWeights:EffectWeights, lineStart:i+1, lineEnd:cursor-1 } });
		}
	}
	if(!out.length) log('no-player-first');
	return out;
}

// ====== Ek: EffectWeights normalize ======
function normalizeEffectWeights(weights){
	const tot=(weights||[]).reduce((s,w)=>s+(w?.percent||0),0)||1;
	return (weights||[]).map(w=>({ name:w.name, w:(w.percent||0)/tot }));
}

// ====== ROM Füzyonu ======
function devig2(a,b){ const x=a>0?1/a:0, y=b>0?1/b:0; const Z=x+y; if(!Z) return [0.5,0.5]; return [x/Z, y/Z]; }

export function fusePlayerFirstWithROM(market, romPosterior, options={}){
	if(!market||!Array.isArray(market.selections)) return market;
	const alpha=Math.max(0,Math.min(1, typeof options.alpha==='number'?options.alpha:0.65));
	const beta=Math.max(0,Math.min(1, typeof options.beta==='number'?options.beta:0.6)); // ilk golde odd sinyali nispeten güçlü
	const leftSide = options.leftSide || 'H';
	const rightSide = leftSide==='H' ? 'A' : 'H';
	const pH=romPosterior?.H_Rem ?? romPosterior?.H ?? 0.5;
	const pA=romPosterior?.A_Rem ?? romPosterior?.A ?? 0.5;
	const teamShare = { H:pH/(pH+pA||1), A:pA/(pH+pA||1) };

	const effNorm = normalizeEffectWeights(options.weights||EffectWeights);
	const base = ((options.weights||EffectWeights).find(w=>/Oyuncu İlk Golü Atar/i.test(w.name))?.percent||20)/100;
	const n=market.selections.length; const pW=Array(n).fill(base/Math.max(1,n));

	// Gruplar hazır
	const groups = new Map();
	for(const sel of market.selections){ const gid=sel?.extra?.groupId ?? -1; if(!groups.has(gid)) groups.set(gid, []); groups.get(gid).push(sel); }

	let sumFused=0;
	market.selections = market.selections.map(sel=>{
		const gid=sel?.extra?.groupId ?? -1;
		const group = groups.get(gid) || [];
		let pOdd=null;
		if(group.length===2){
			const [s1,s2]=group;
			const [p1,p2]=devig2(s1.odd||0, s2.odd||0);
			pOdd = (sel===s1)?p1:p2;
		}
		const side = (sel?.extra?.col==='L')?leftSide:rightSide;
		const pTeam = teamShare[side]??0.5;

		// İç karışım (odd vs takım payı)
		const gamma = ((pOdd!=null)?beta*pOdd:0) + (1-beta)*(0.5 + 0.5*pTeam);
		const idx=0; // pW[0] sabit dağıtım
		const fused = alpha*gamma + (1-alpha)*pW[idx];
		const fairSuggested = fused>1e-12 ? 1/fused : null;
		sumFused+=fused;
		return { ...sel, extra:{ ...(sel.extra||{}), side, fusedProb:fused, fairSuggested } };
	});
	market.extra={ ...(market.extra||{}), effectWeights:EffectWeights, effectWeightsNorm:effNorm, alpha, beta, leftSide, diag:{ sumFused } };
	return market;
}

export function enrichPlayerFirstMarketWithROM(parsed, rom, options={}){
    const parsedMarkets = parsed?.PLY_FST || []; // Extract own markets
	const rp=rom?.posterior||rom||{};
	return (parsedMarkets||[]).map(m=> m?.key==='PLY_FST' ? fusePlayerFirstWithROM({...m}, rp, options) : m);
}

export function acceptanceFusedPlayerFirst(market){
	try{
		const sel = market?.selections||[];
		if(!sel.length) return false;
		const allOk = sel.every(s => (s?.extra?.fusedProb??0) >= 0 && (s?.extra?.fusedProb??0) <= 1);
		return !!allOk;
	}catch{ return false; }
}

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-92'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_round = (module.exports.__iter_round||0) + 1; module.exports.__roundStamp='2025-08-31-13'; } }catch(e){}