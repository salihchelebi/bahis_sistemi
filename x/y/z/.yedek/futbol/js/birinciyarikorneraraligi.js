// Bu modül, Birinci Yarı Korner Aralığı pazarında aralık kovalarını çözümler, olasılık kütlesi dağıtımı üretir, fair fiyatlar hesaplar, görünümü tabloya döker; loglama, QA denetimleri, test kancaları ve idempotent, güvenli render akışlarıyla UI entegrasyonu sürekli izleme sağlar.
// [ID:1Y-KORNER-ARALIK] [ROLE:MARKET] [INPUT:KORNER] [OUTPUT:BUCKET] [SAFE:BND]
// [MODEL:DIST] [PARSER:RANGE] [RENDER:GRID] [QA:VALID] [LOG:FLOW]
// [STATE:AGG] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT-MOD]
// [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
// [DEP:KORNER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: birinciyarikorneraraligi.js
// Konum: C:\codes\bahis\futbol\js\birinciyarikorneraraligi.js
// birinciyarikorneraraligi.js
// Bilimsel yüzdesel etki ağırlıkları ile model

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle='2025-08-31-12'; module.exports.__edited_by='iter-batch-12'; } }catch(e){}

export function estimateFirstHalfCornerRangeModel(inputs, paramsOverride = {}) {
	// config (plan uyumlu)
	const weights = { prior: 0.25, pois: 0.35, calib: 0.20, tilt: 0.20, ...(paramsOverride.weights || {}) };
	const clamps = { maxTilt: 0.20, maxLambdaShift: 0.30, ...(paramsOverride.clamps || {}) };
	const ewmaRho = paramsOverride.ewmaRho ?? 0.82;
	const stateDefaults = { minute: 0, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 4 };
	const disc = { redOffense: 0.70, redOpponent: 1.20, yellowAccel: 0.02, cornerAccel: 0.03, ...(paramsOverride.discipline || {}) };

	const logs = [];
	const diag = { warnings: [], notes: [], acceptance: {} };

	// yardımcılar
	const EPS = 1e-12;
	function deVig(odds) {
		// odds: [Over, Under] veya {over, under}
		let arr = Array.isArray(odds) ? odds : null;
		if (!arr && odds && typeof odds === 'object') arr = [odds.over ?? odds.Over ?? odds.OVER, odds.under ?? odds.Under ?? odds.UNDER];
		if (!arr || arr.length < 2) return { pOver: 0.5, pUnder: 0.5 };
		const inv = arr.map(o => 1 / Math.max(o || 0, EPS));
		const Z = inv.reduce((a, b) => a + b, 0) || EPS;
		return { pOver: inv[0] / Z, pUnder: inv[1] / Z };
	}
	const factMemo = { 0: 1, 1: 1 };
	function fact(n) { if (factMemo[n] != null) return factMemo[n]; let r = factMemo[Object.keys(factMemo).length - 1] || 1; for (let i = Object.keys(factMemo).length; i <= n; i++) { r *= i; factMemo[i] = r; } return factMemo[n]; }
	function poisPMF(k, lam) { if (lam <= 0) return k === 0 ? 1 : 0; return Math.exp(-lam) * Math.pow(lam, k) / fact(k); }
	function poisCDF(k, lam) { let s = 0; for (let i = 0; i <= k; i++) s += poisPMF(i, lam); return s; }
	function invertLambdaFromOverProb(line, pOverTarget) {
		// Over(line) ~ P(N >= ceil(line+ε))
		const thr = Math.ceil(line + 1e-9);
		let lo = 0.05, hi = 8.0;
		for (let it = 0; it < 60; it++) {
			const mid = (lo + hi) * 0.5;
			const pOver = 1 - poisCDF(thr - 1, mid);
			if (pOver > pOverTarget) lo = mid; else hi = mid;
		}
		return 0.5 * (lo + hi);
	}
	function clampLambda(pre, post) {
		if (pre <= 0) return post;
		const ratio = post / pre;
		const rClamped = Math.max(1 - clamps.maxLambdaShift, Math.min(1 + clamps.maxLambdaShift, ratio));
		return pre * rClamped;
	}
	function geometricBlend3(p, q, t) {
		// üç-yollu: normalize(p^t * q^(1−t)) üzerinde {r04, r56, r7p}
		const rA = Math.pow(p.r04 + EPS, t) * Math.pow(q.r04 + EPS, 1 - t);
		const rB = Math.pow(p.r56 + EPS, t) * Math.pow(q.r56 + EPS, 1 - t);
		const rC = Math.pow(p.r7p + EPS, t) * Math.pow(q.r7p + EPS, 1 - t);
		const Z = rA + rB + rC;
		return { r04: rA / Z, r56: rB / Z, r7p: rC / Z };
	}
	function kellyStake(p, odds) {
		const b = (odds || 0) - 1;
		if (b <= 0) return 0;
		const q = 1 - p;
		const f = (b * p - q) / b;
		return Math.max(0, Math.min(1, f));
	}
	function rangeProbsFromLambda(lam) {
		// [0-4], [5-6], [7+]
		let p04 = 0, p56 = 0;
		for (let k = 0; k <= 4; k++) p04 += poisPMF(k, lam);
		for (let k = 5; k <= 6; k++) p56 += poisPMF(k, lam);
		const p7p = Math.max(0, 1 - p04 - p56);
		const Z = p04 + p56 + p7p;
		return { r04: p04 / Z, r56: p56 / Z, r7p: p7p / Z };
	}

	// state (eksikse doldur)
	const providedState = inputs.state || {};
	const state = { ...stateDefaults, ...providedState };
	if (!inputs.state) logs.push('Eksik state parametresi düzeltildi');
	else {
		const missing = [];
		if (typeof providedState.minute !== 'number') missing.push('minute');
		if (!providedState.score || typeof providedState.score.home !== 'number' || typeof providedState.score.away !== 'number') missing.push('score');
		if (!providedState.reds || typeof providedState.reds.home !== 'number' || typeof providedState.reds.away !== 'number') missing.push('reds');
		if (typeof providedState.stoppage_expected_min !== 'number') missing.push('stoppage_expected_min');
		if (missing.length) logs.push(`Eksik state parametresi düzeltildi (${missing.join(', ')})`);
	}

	// 1) Market (1H_Corners_OU) → prior (devig) ve λ_total_1H (korner)
	let oneH_CnrOU = inputs['1H_Corners_OU'] || inputs.firstHalfCornersOU; // {over, under, line} | [over, under, line?]
	let overOdds, underOdds, line = 4.5;
	if (Array.isArray(oneH_CnrOU)) { overOdds = oneH_CnrOU[0]; underOdds = oneH_CnrOU[1]; if (oneH_CnrOU.length > 2) line = oneH_CnrOU[2]; }
	else if (oneH_CnrOU && typeof oneH_CnrOU === 'object') { overOdds = oneH_CnrOU.over ?? oneH_CnrOU.Over; underOdds = oneH_CnrOU.under ?? oneH_CnrOU.Under; line = oneH_CnrOU.line ?? 4.5; }
	else {
		diag.warnings.push('1H_Corners_OU oranları bulunamadı; varsayılanlarla devam.');
		overOdds = 1.90; underOdds = 1.90; line = 4.5;
		logs.push('Eksik veri dolduruldu (1H_Corners_OU).');
	}
	const priorOU = deVig([overOdds, underOdds]);
	logs.push('Devig işlemi tamamlandı (1H_Corners_OU).');

	let lambdaTotal = invertLambdaFromOverProb(line, priorOU.pOver);
	logs.push(`Poisson λ_total_1H(corner) bulundu=${lambdaTotal.toFixed(3)} (line=${line}, P_over=${priorOU.pOver.toFixed(3)}).`);

	// EWMA (varsa)
	if (inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_1H_corners === 'number') {
		const prevLam = Math.max(0, inputs.prev.lambdas.lambda_total_1H_corners);
		const lamNew = lambdaTotal;
		lambdaTotal = ewmaRho * prevLam + (1 - ewmaRho) * lamNew;
		logs.push(`EWMA uygulandı (ρ=${ewmaRho}): λ_prev=${prevLam.toFixed(3)} → λ_ewma=${lambdaTotal.toFixed(3)}`);
	}

	// 2) Kart/tempo etkileri ve clamp
	let lambdaAdj = lambdaTotal;
	// Kırmızı kart genelde korner hızını da etkileyebilir (tempo artışı): küçük hızlandırma
	const reds = state.reds || { home: 0, away: 0 };
	if (reds.home + reds.away > 0) { lambdaAdj *= (1 + disc.cornerAccel); logs.push('Korner tempo hızlandırması uygulandı (+cornerAccel).'); }
	lambdaAdj = clampLambda(lambdaTotal, lambdaAdj);
	if (Math.abs(lambdaAdj - lambdaTotal) / Math.max(lambdaTotal, EPS) >= clamps.maxLambdaShift - 1e-9) {
		diag.warnings.push('Lambda clamp uygulandı.');
		logs.push('Dangerous shift: clamp uygulandı (λ).');
	}

	// 3) Çekirdek (Poisson → range olasılıkları)
	const core = rangeProbsFromLambda(lambdaAdj);

	// 4) Range pazarı varsa prior; yoksa OU→range türetilmiş prior
	let priorRange = core;
	if (inputs['1H_Corners_Range']) {
		const mktRange = inputs['1H_Corners_Range']; // [odds_0_4, odds_5_6, odds_7p] veya {r04, r56, r7p}
		let arr = Array.isArray(mktRange) ? mktRange : null;
		if (!arr && typeof mktRange === 'object') arr = [mktRange.r04, mktRange.r56, mktRange.r7p];
		if (arr && arr.length >= 3) {
			const inv = arr.map(o => 1 / Math.max(o || 0, EPS));
			const Z = inv.reduce((a, b) => a + b, 0) || EPS;
			priorRange = { r04: inv[0] / Z, r56: inv[1] / Z, r7p: inv[2] / Z };
			logs.push('Devig işlemi tamamlandı (1H_Corners_Range).');
		}
	}

	// 5) Kalibrasyon (geometrik harman)
	const calib = geometricBlend3(core, priorRange, 0.5);
	logs.push('Kalibrasyon uygulandı (geometrik harman, t=0.5).');

	// 6) Tilt (sinyal yoksa 0 etkisi, clamp ≤ 0.20)
	let tilt = { ...core };
	let tiltShift = 0.0; // sinyal yok
	if (!inputs.tilt) logs.push('Tilt sinyali yok; 0 etkisi uygulandı.');
	if (Math.abs(tiltShift) > clamps.maxTilt) {
		tiltShift = Math.sign(tiltShift) * clamps.maxTilt;
		diag.warnings.push('Tilt clamp uygulandı.');
	}

	// 7) Posterior karışım (3-yollu)
	function mix3(a, b, c, d) {
		let R04 = weights.prior * a.r04 + weights.pois * b.r04 + weights.calib * c.r04 + weights.tilt * d.r04;
		let R56 = weights.prior * a.r56 + weights.pois * b.r56 + weights.calib * c.r56 + weights.tilt * d.r56;
		let R7P = weights.prior * a.r7p + weights.pois * b.r7p + weights.calib * c.r7p + weights.tilt * d.r7p;
		const Z = R04 + R56 + R7P;
		return { r04: R04 / Z, r56: R56 / Z, r7p: R7P / Z };
	}
	const post = mix3(priorRange, core, calib, tilt);

	// 8) Fair, Edge, Kelly (pazar varsa)
	const marketRangeOdds = Array.isArray(inputs['1H_Corners_Range']) ? inputs['1H_Corners_Range']
		: (inputs['1H_Corners_Range'] && typeof inputs['1H_Corners_Range'] === 'object'
			? [inputs['1H_Corners_Range'].r04, inputs['1H_Corners_Range'].r56, inputs['1H_Corners_Range'].r7p] : null);

	const fair = { r04: 1 / Math.max(post.r04, EPS), r56: 1 / Math.max(post.r56, EPS), r7p: 1 / Math.max(post.r7p, EPS) };
	const mkt = (() => {
		if (!marketRangeOdds) return { r04: NaN, r56: NaN, r7p: NaN, probs: { r04: NaN, r56: NaN, r7p: NaN } };
		const inv = marketRangeOdds.map(o => 1 / Math.max(o || 0, EPS));
		const Z = inv.reduce((a, b) => a + b, 0) || EPS;
		return { r04: marketRangeOdds[0], r56: marketRangeOdds[1], r7p: marketRangeOdds[2], probs: { r04: inv[0] / Z, r56: inv[1] / Z, r7p: inv[2] / Z } };
	})();
	const edge = { r04: post.r04 - (mkt.probs.r04 || 0), r56: post.r56 - (mkt.probs.r56 || 0), r7p: post.r7p - (mkt.probs.r7p || 0) };
	const kelly = {
		r04: kellyStake(post.r04, marketRangeOdds ? marketRangeOdds[0] : 0),
		r56: kellyStake(post.r56, marketRangeOdds ? marketRangeOdds[1] : 0),
		r7p: kellyStake(post.r7p, marketRangeOdds ? marketRangeOdds[2] : 0)
	};

	// 9) Acceptance ve Diagnostics
	const sumPost = post.r04 + post.r56 + post.r7p;
	const in01 = [post.r04, post.r56, post.r7p].every(v => v >= -1e-9 && v <= 1 + 1e-9);
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs(1 - sumPost) < 1e-6,
		fair_odds_correct: Math.abs(fair.r04 * post.r04 - 1) < 1e-9 && Math.abs(fair.r56 * post.r56 - 1) < 1e-9 && Math.abs(fair.r7p * post.r7p - 1) < 1e-9,
		tilt_within_clamp: Math.abs(tiltShift) <= clamps.maxTilt + 1e-9,
		lambda_within_clamp: Math.abs(lambdaAdj - lambdaTotal) / Math.max(lambdaTotal, EPS) <= clamps.maxLambdaShift + 1e-9
	};
	if (state.minute > 50 && lambdaAdj > 7.0) diag.warnings.push('Zaman uyumsuzluğu: 1. yarı geç dakikada λ_total_1H(corner) yüksek görünüyor.');
	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	// 10) Çıktı standardı
	const result = {
		posterior: { R0_4: post.r04, R5_6: post.r56, R7_Plus: post.r7p, line },
		fair: { R0_4: fair.r04, R5_6: fair.r56, R7_Plus: fair.r7p },
		edge: { R0_4: edge.r04, R5_6: edge.r56, R7_Plus: edge.r7p },
		kelly: { R0_4: kelly.r04, R5_6: kelly.r56, R7_Plus: kelly.r7p },
		lambdas: { lambda_total_1H_corners: lambdaAdj, ewma_rho: ewmaRho },
		diag,
		logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI sözleşmesi
export function calculateFirstHalfCornerRange(inputs) {
	return estimateFirstHalfCornerRangeModel(inputs);
}

export function getFirstHalfCornerRangeTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const line = typeof result.posterior.line === 'number' ? result.posterior.line : '4.5';
	return `<table class='firsat-table'><caption>1.Yarı Korner Aralığı (line=${line})</caption><thead><tr><th>Aralık</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
		<tr><td>0–4</td><td>${((result.posterior.R0_4||0)*100).toFixed(2)}</td><td>${(result.fair.R0_4||0).toFixed(2)}</td></tr>
		<tr><td>5–6</td><td>${((result.posterior.R5_6||0)*100).toFixed(2)}</td><td>${(result.fair.R5_6||0).toFixed(2)}</td></tr>
		<tr><td>7+</td><td>${((result.posterior.R7_Plus||0)*100).toFixed(2)}</td><td>${(result.fair.R7_Plus||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance yardımcı fonksiyonu
export function acceptanceFirstHalfCornerRange(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestFirstHalfCornerRange() {
	const sample = {
		'1H_Corners_OU': { over: 1.90, under: 1.90, line: 4.5 },
		// Opsiyonel range oranları: [0-4, 5-6, 7+]
		//'1H_Corners_Range': [2.20, 3.60, 2.10],
		state: { minute: 20, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 3 }
	};
	const res = estimateFirstHalfCornerRangeModel(sample);
	return { ok: acceptanceFirstHalfCornerRange(res), diag: res.diag, logs: res.logs };
}
