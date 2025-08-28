// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: smart_filter.js
// Konum: C:\codes\bahis\yedek\futbol\js\smart_filter.js
// smart_filter.js — Akıllı filtre (RevX/DelilX uyumlu, saf fonksiyonlar)

const EPS = 1e-12;

function clamp01(x){ return Math.max(0, Math.min(1, x)); }
function delil(msg, type='info'){
	const tag = type==='ok'?'DELİL ✅':type==='warn'?'DELİL ⚠️':type==='err'?'DELİL ❌':'DELİL ℹ️';
	return `${tag}: ${msg}`;
}

/**
 * applySmartFilter
 * @param {Array} opportunities  // [{market:'MS', sel:'MS1', p_model, odd, valuePct, kelly, score}, ...]
 * @param {Object} state         // { minute, score:{home,away}, reds:{home,away}, momentum:{xg5,shots5,corners5} }
 * @param {Object} cfgOverride   // { minuteSoft, maxScoreDiffClose, redWeights, momentumWeights, decayBase }
 * @returns {{rows:Array, logs:Array}}
 */
export function applySmartFilter(opportunities=[], state={}, cfgOverride={}){
	const logs = [];
	const cfg = {
		minuteSoft: 80,
		maxScoreDiffClose: 3,
		decayBase: 0.985,
		redWeights: { homeAttack: 0.70, awayAttack: 0.70, homeOpp: 1.20, awayOpp: 1.20 },
		momentumWeights: { xg5: 0.8, shots5: 0.3, corners5: 0.2, cap: 2.5 },
		...cfgOverride
	};

	const minute = Number(state?.minute || 0);
	const scoreH = Number(state?.score?.home || 0);
	const scoreA = Number(state?.score?.away || 0);
	const redsH = Number(state?.reds?.home || 0);
	const redsA = Number(state?.reds?.away || 0);
	const mom = state?.momentum || {};
	const scoreDiff = Math.abs(scoreH - scoreA);

	// 1) Dakika filtresi — zaman bazlı decay
	const timeFactor = Math.pow(cfg.decayBase, Math.max(0, minute - 60) / 5);
	if(minute >= cfg.minuteSoft) logs.push(delil(`Dakika filtresi aktif (≥${cfg.minuteSoft}). decay=${timeFactor.toFixed(3)}`,'warn'));

	// 2) Skor farkı filtresi
	const closeBlock = scoreDiff >= cfg.maxScoreDiffClose;
	if(closeBlock) logs.push(delil(`Skor farkı filtresi: fark=${scoreDiff} → bazı pazarlar kapatıldı`,'warn'));

	// 3) Kırmızı kart durumu
	let redMsg = [];
	if(redsH>0) redMsg.push('Ev kırmızı');
	if(redsA>0) redMsg.push('Dep kırmızı');
	if(redMsg.length) logs.push(delil(`Kırmızı kart durumu: ${redMsg.join(', ')}`,'warn'));

	// 4) Momentum katkısı
	const momBoostRaw =
		(Number(mom.xg5||0) * (cfg.momentumWeights.xg5)) +
		(Number(mom.shots5||0) * (cfg.momentumWeights.shots5)) +
		(Number(mom.corners5||0) * (cfg.momentumWeights.corners5));
	const momBoost = Math.min(cfg.momentumWeights.cap, momBoostRaw);
	if(momBoost>0) logs.push(delil(`Momentum +${momBoost.toFixed(2)} (xG5=${mom.xg5||0}, shots5=${mom.shots5||0}, corners5=${mom.corners5||0})`,'ok'));

	// 5) Satır bazlı uygulama
	const rows = (opportunities||[]).map(r=>{
		let keep = true;
		let adj = { ...r };
		let reasons = [];

		// Zaman yumuşatma (sonuç pazarları)
		if(minute >= cfg.minuteSoft && /^(MS|DC|2H_MS|RemainingWinner)/i.test(String(r.market||''))){
			adj.score = (adj.score ?? 0) * timeFactor;
			reasons.push('time-decay');
		}

		// Geri dönüş gerektiren seçenekleri ele
		if(closeBlock){
			const isUnderdogComeback =
				/^(MS)/i.test(String(r.market||'')) &&
				((scoreH - scoreA >= cfg.maxScoreDiffClose && /MS2|X2/i.test(String(r.sel||''))) ||
				 (scoreA - scoreH >= cfg.maxScoreDiffClose && /MS1|1X/i.test(String(r.sel||''))));
			if(isUnderdogComeback){
				keep = false;
				reasons.push('score-diff-block');
				logs.push(delil(`Dakika=${minute} skor=${scoreH}-${scoreA} → geri dönüş seçeneği elendi (${r.market} ${r.sel})`,'warn'));
			}
		}

		// Kırmızı kart etkisi
		if(redsH>0 || redsA>0){
			let redAdj = 1.0;
			if(redsH>0 && /MS1|1X|H\b|Home/i.test(String(r.sel||''))) redAdj *= cfg.redWeights.homeAttack;
			if(redsA>0 && /MS2|X2|A\b|Away/i.test(String(r.sel||''))) redAdj *= cfg.redWeights.awayAttack;
			if(redsA>0 && /MS1|1X|H\b|Home/i.test(String(r.sel||''))) redAdj *= cfg.redWeights.homeOpp;
			if(redsH>0 && /MS2|X2|A\b|Away/i.test(String(r.sel||''))) redAdj *= cfg.redWeights.awayOpp;

			if(redAdj !== 1.0){
				if(typeof adj.valuePct==='number') adj.valuePct *= redAdj;
				if(typeof adj.score==='number') adj.score *= redAdj;
				reasons.push('red-adjust');
			}
		}

		// Momentum katkısı
		if(momBoost>0 && typeof adj.valuePct==='number' && adj.valuePct > -5){
			adj.valuePct += momBoost;
			reasons.push('momentum');
		}

		// Kelly ve EV negatif ise yumuşak düşür
		if((adj.kelly ?? 0) < 0.01 && (adj.valuePct ?? -999) < 0){
			adj.score = (adj.score ?? 0) * 0.8;
			reasons.push('kelly-ev-softdrop');
		}

		adj._reasons = reasons;
		return keep ? adj : null;
	}).filter(Boolean);

	logs.push(delil(`Smart filter tamamlandı. Girdi=${(opportunities||[]).length}, Kalan=${rows.length}`,'ok'));
	return { rows, logs };
}

/**
 * basicDecay — tek olasılığı dakika bazlı yumuşatır (saf yardımcı).
 */
export function basicDecay(p, minute, base=0.99){
	if(typeof p!=='number' || !isFinite(p)) return p;
	const f = Math.pow(base, Math.max(0, minute-60)/5);
	return clamp01(p * f);
}

// DelilX logger export
export const Delil = { log: delil };
		return keep ? adj : null;
	}).filter(Boolean);

	logs.push(delil(`Smart filter tamamlandı. Girdi=${(opportunities||[]).length}, Kalan=${rows.length}`,'ok'));
	return { rows, logs };
}

/**
 * basicDecay
 * Tek bir olasılığı dakika bazlı yumuşatır (saf yardımcı).
 */
export function basicDecay(p, minute, base=0.99){
	if(typeof p!=='number' || !isFinite(p)) return p;
	const f = Math.pow(base, Math.max(0, minute-60)/5);
	return clamp01(p * f);
}

// DelilX logger export
export const Delil = { log: delil };
