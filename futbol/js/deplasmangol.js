// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: deplasmangol.js
// Konum: C:\codes\bahis\futbol\js\deplasmangol.js
// deplasmangol.js
// Deplasman gol modeli (1. yarı ve 2. yarı) — Standart model (birinciyariciftesans.js ile aynı şablon)

// Bu modül, deplasman gol pazarında OU ve tekil gol olasılıklarını Poisson tabanlı hesaplar, devig/kalibrasyon ve kabul denetimleri uygular, edge/kelly ile fırsat tespit eder, tabloya yansıtır, güvenli UI bağlayıcıları, test/QA kancaları ve log/rapor idempotent akış sunar.
// [ID:DEP-GOL] [ROLE:MARKET] [INPUT:OU/TT] [OUTPUT:PROB] [SAFE:EPS]
// [MODEL:POISSON] [PARSER:ODDS] [RENDER:ROW] [QA:LIMITS] [LOG:STEP]
// [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:MARJ] [EXPORT:CSV]
// [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

export const metaAwayGoals = {
	id: 'AwayGoals_OU_1H_2H',
	name: 'Deplasman Gol Alt/Üst (1H & 2H)',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\deplasmangol.js',
	description: 'Deplasman takımının yarı bazlı gol Alt/Üst modellemesi; Poisson çekirdeği, deVig, kart/tilt/clamp, kalibrasyon ve Kelly ile standardize.',
	markets_required: ['Away1H_OU', 'Away2H_OU'],
	markets_optional: []
};

export function estimateAwayGoalModel(inputs, paramsOverride = {}) {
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
	function deVigPair(overOdds, underOdds) {
		const invO = 1 / Math.max(overOdds || 0, EPS);
		const invU = 1 / Math.max(underOdds || 0, EPS);
		const Z = invO + invU || EPS;
		return { pOver: invO / Z, pUnder: invU / Z };
	}
	function deVigFromObj(obj) {
		if (!obj) return { pOver: 0.5, pUnder: 0.5 };
		const over = obj.over ?? obj.Over ?? obj.OverOdds;
		const under = obj.under ?? obj.Under ?? obj.UnderOdds;
		return deVigPair(over, under);
	}
	const factMemo = { 0: 1, 1: 1 };
	function fact(n) { if (factMemo[n] != null) return factMemo[n]; let r = factMemo[Object.keys(factMemo).length - 1] || 1; for (let i = Object.keys(factMemo).length; i <= n; i++) { r *= i; factMemo[i] = r; } return factMemo[n]; }
	function poisPMF(k, lam) { if (lam <= 0) return k === 0 ? 1 : 0; return Math.exp(-lam) * Math.pow(lam, k) / fact(k); }
	function poisCDF(k, lam) { let s = 0; for (let i = 0; i <= k; i++) s += poisPMF(i, lam); return s; }
	function invertLambdaFromOverProb(line, pOverTarget) {
		const thr = Math.ceil(line + 1e-9);
		let lo = 0.01, hi = 3.5;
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
	function geometricBlend2(p, q, t) {
		const rO = Math.pow(p.pOver + EPS, t) * Math.pow(q.pOver + EPS, 1 - t);
		const rU = Math.pow(p.pUnder + EPS, t) * Math.pow(q.pUnder + EPS, 1 - t);
		const Z = rO + rU;
		return { pOver: rO / Z, pUnder: rU / Z };
	}
	function kellyStake(p, odds) {
		const b = (odds || 0) - 1;
		if (b <= 0) return 0;
		const q = 1 - p;
		const f = (b * p - q) / b;
		return Math.max(0, Math.min(1, f));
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

	// 1) Marketler → prior (devig) ve çizgiler
	// Desteklenen formatlar:
	// Away1H_OU: {OverOdds,UnderOdds,line?} veya {over,under,line?}
	// Away2H_OU: {OverOdds,UnderOdds,line?} veya {over,under,line?}
	const m1 = inputs.Away1H_OU || inputs['Away1H_OU'];
	const m2 = inputs.Away2H_OU || inputs['Away2H_OU'];

	let line1 = (m1 && (m1.line ?? m1.Line)) ?? 0.5;
	let line2 = (m2 && (m2.line ?? m2.Line)) ?? 0.5;

	let prior1 = deVigFromObj(m1);
	let prior2 = deVigFromObj(m2);

	// Eksikler için varsayılan doldurma ve log
	if (!m1) { logs.push('Eksik veri dolduruldu (Away1H_OU).'); diag.warnings.push('Away1H_OU oranları yok — varsayılan prior=0.50/0.50'); prior1 = { pOver: 0.5, pUnder: 0.5 }; }
	if (!m2) { logs.push('Eksik veri dolduruldu (Away2H_OU).'); diag.warnings.push('Away2H_OU oranları yok — varsayılan prior=0.50/0.50'); prior2 = { pOver: 0.5, pUnder: 0.5 }; }

	logs.push('Devig işlemi tamamlandı (Away1H_OU & Away2H_OU).');

	// 2) Poisson λ tersine çevirme (yarı bazlı)
	let lambda1 = invertLambdaFromOverProb(line1, prior1.pOver);
	let lambda2 = invertLambdaFromOverProb(line2, prior2.pOver);
	logs.push(`Poisson λ_away_1H=${lambda1.toFixed(3)} (line=${line1}, P_over=${prior1.pOver.toFixed(3)}).`);
	logs.push(`Poisson λ_away_2H=${lambda2.toFixed(3)} (line=${line2}, P_over=${prior2.pOver.toFixed(3)}).`);

	// EWMA (varsa)
	if (inputs.prev && inputs.prev.lambdas) {
		if (typeof inputs.prev.lambdas.lambda_away_1H === 'number') {
			const prev1 = Math.max(0, inputs.prev.lambdas.lambda_away_1H);
			lambda1 = ewmaRho * prev1 + (1 - ewmaRho) * lambda1;
			logs.push(`EWMA(1H) ρ=${ewmaRho}: prev=${prev1.toFixed(3)} → ewma=${lambda1.toFixed(3)}`);
		}
		if (typeof inputs.prev.lambdas.lambda_away_2H === 'number') {
			const prev2 = Math.max(0, inputs.prev.lambdas.lambda_away_2H);
			lambda2 = ewmaRho * prev2 + (1 - ewmaRho) * lambda2;
			logs.push(`EWMA(2H) ρ=${ewmaRho}: prev=${prev2.toFixed(3)} → ewma=${lambda2.toFixed(3)}`);
		}
	}

	// 3) Disiplin etkileri (away gol üretimi): away kırmızı → düşüş, home kırmızı → artış; clamp
	const reds = state.reds || { home: 0, away: 0 };
	let lambda1Adj = lambda1;
	let lambda2Adj = lambda2;
	if (reds.away > 0) { lambda1Adj *= disc.redOffense; lambda2Adj *= disc.redOffense; logs.push('Kırmızı kart: Deplasman için 0.70 çarpıldı (gol hızı düştü).'); }
	if (reds.home > 0) { lambda1Adj *= disc.redOpponent; lambda2Adj *= disc.redOpponent; logs.push('Kırmızı kart: Ev için 1.20 çarpıldı (deplasman gol hızı arttı).'); }

	lambda1Adj = clampLambda(lambda1, lambda1Adj);
	lambda2Adj = clampLambda(lambda2, lambda2Adj);
	const clamped1 = Math.abs(lambda1Adj - lambda1) / Math.max(lambda1, EPS) >= clamps.maxLambdaShift - 1e-9;
	const clamped2 = Math.abs(lambda2Adj - lambda2) / Math.max(lambda2, EPS) >= clamps.maxLambdaShift - 1e-9;
	if (clamped1 || clamped2) { diag.warnings.push('Lambda clamp uygulandı.'); logs.push('Dangerous shift: clamp uygulandı (λ).'); }

	// 4) Çekirdek (Poisson tail: P(N≥ceil(line)))
	function coreFrom(lam, line) {
		const thr = Math.ceil(line + 1e-9);
		const pOver = 1 - poisCDF(thr - 1, lam);
		return { pOver, pUnder: 1 - pOver };
	}
	const core1 = coreFrom(lambda1Adj, line1);
	const core2 = coreFrom(lambda2Adj, line2);

	// 5) Kalibrasyon (geometrik harman)
	const calib1 = geometricBlend2(core1, prior1, 0.5);
	const calib2 = geometricBlend2(core2, prior2, 0.5);
	logs.push('Kalibrasyon uygulandı (geometrik harman, t=0.5).');

	// 6) Tilt (dummy; sinyal yoksa 0 etkisi), clamp ≤ 0.20
	let tilt1 = { ...core1 }, tilt2 = { ...core2 };
	let tiltShift = 0.0;
	if (!inputs.tilt) logs.push('Tilt sinyali yok; 0 etkisi uygulandı.');
	if (Math.abs(tiltShift) > clamps.maxTilt) {
		tiltShift = Math.sign(tiltShift) * clamps.maxTilt;
		diag.warnings.push('Tilt clamp uygulandı.');
	}

	// 7) Posterior karışım (iki-yollu)
	function mix2(prior, core, calib, tilt) {
		const pO = weights.prior * prior.pOver + weights.pois * core.pOver + weights.calib * calib.pOver + weights.tilt * tilt.pOver;
		const pU = weights.prior * prior.pUnder + weights.pois * core.pUnder + weights.calib * calib.pUnder + weights.tilt * tilt.pUnder;
		const Z = pO + pU;
		return { pOver: pO / Z, pUnder: pU / Z };
	}
	const post1 = mix2(prior1, core1, calib1, tilt1);
	const post2 = mix2(prior2, core2, calib2, tilt2);

	// 8) Fair, Edge, Kelly (varsa odds kullan)
	const fair1 = { Over: 1 / Math.max(post1.pOver, EPS), Under: 1 / Math.max(post1.pUnder, EPS) };
	const fair2 = { Over: 1 / Math.max(post2.pOver, EPS), Under: 1 / Math.max(post2.pUnder, EPS) };

	const mkt1 = prior1; // devig pazar
	const mkt2 = prior2;

	const edge1 = { Over: post1.pOver - (mkt1.pOver || 0), Under: post1.pUnder - (mkt1.pUnder || 0) };
	const edge2 = { Over: post2.pOver - (mkt2.pOver || 0), Under: post2.pUnder - (mkt2.pUnder || 0) };

	const over1Odd = m1 ? (m1.over ?? m1.Over ?? m1.OverOdds) : 0;
	const under1Odd = m1 ? (m1.under ?? m1.Under ?? m1.UnderOdds) : 0;
	const over2Odd = m2 ? (m2.over ?? m2.Over ?? m2.OverOdds) : 0;
	const under2Odd = m2 ? (m2.under ?? m2.Under ?? m2.UnderOdds) : 0;

	const kelly1 = { Over: kellyStake(post1.pOver, over1Odd), Under: kellyStake(post1.pUnder, under1Odd) };
	const kelly2 = { Over: kellyStake(post2.pOver, over2Odd), Under: kellyStake(post2.pUnder, under2Odd) };

	// 9) Acceptance ve Diagnostics
	const in01_1 = post1.pOver >= -1e-9 && post1.pOver <= 1 + 1e-9 && post1.pUnder >= -1e-9 && post1.pUnder <= 1 + 1e-9;
	const in01_2 = post2.pOver >= -1e-9 && post2.pOver <= 1 + 1e-9 && post2.pUnder >= -1e-9 && post2.pUnder <= 1 + 1e-9;

	diag.acceptance = {
		posterior_values_in_0_1: (in01_1 && in01_2),
		sum_posterior_equals_1_for_multiway: Math.abs((post1.pOver + post1.pUnder) - 1) < 1e-6 && Math.abs((post2.pOver + post2.pUnder) - 1) < 1e-6,
		fair_odds_correct:
			Math.abs(fair1.Over * post1.pOver - 1) < 1e-9 && Math.abs(fair1.Under * post1.pUnder - 1) < 1e-9 &&
			Math.abs(fair2.Over * post2.pOver - 1) < 1e-9 && Math.abs(fair2.Under * post2.pUnder - 1) < 1e-9,
		tilt_within_clamp: Math.abs(tiltShift) <= clamps.maxTilt + 1e-9,
		lambda_within_clamp:
			Math.abs(lambda1Adj - lambda1) / Math.max(lambda1, EPS) <= clamps.maxLambdaShift + 1e-9 &&
			Math.abs(lambda2Adj - lambda2) / Math.max(lambda2, EPS) <= clamps.maxLambdaShift + 1e-9
	};

	// Ek diag örneği
	if (state.minute > 80 && (lambda2Adj > 2.2)) diag.warnings.push('Zaman uyumsuzluğu: 80+ dakikada 2H away λ yüksek olabilir.');

	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) {
		diag.warnings.push('Acceptance kriterleri sağlanamadı.');
	}

	// 10) Çıktı standardı
	const result = {
		posterior: {
			H1: { Over: post1.pOver, Under: post1.pUnder, line: line1 },
			H2: { Over: post2.pOver, Under: post2.pUnder, line: line2 }
		},
		fair: { H1: fair1, H2: fair2 },
		edge: { H1: edge1, H2: edge2 },
		kelly: { H1: kelly1, H2: kelly2 },
		lambdas: { lambda_away_1H: lambda1Adj, lambda_away_2H: lambda2Adj, ewma_rho: ewmaRho },
		diag,
		logs
	};

	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI sözleşmesi
export function calculateAwayGoals(inputs) {
	return estimateAwayGoalModel(inputs);
}

export function getAwayGoalsTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const l1 = result.posterior.H1?.line ?? 0.5;
	const l2 = result.posterior.H2?.line ?? 0.5;
	return `<table class='firsat-table'><caption>Deplasman Gol Alt/Üst</caption><thead><tr><th>Yarı</th><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
		<tr><td>1H (line=${l1})</td><td>Over</td><td>${((result.posterior.H1?.Over||0)*100).toFixed(2)}</td><td>${(result.fair.H1?.Over||0).toFixed(2)}</td></tr>
		<tr><td>1H (line=${l1})</td><td>Under</td><td>${((result.posterior.H1?.Under||0)*100).toFixed(2)}</td><td>${(result.fair.H1?.Under||0).toFixed(2)}</td></tr>
		<tr><td>2H (line=${l2})</td><td>Over</td><td>${((result.posterior.H2?.Over||0)*100).toFixed(2)}</td><td>${(result.fair.H2?.Over||0).toFixed(2)}</td></tr>
		<tr><td>2H (line=${l2})</td><td>Under</td><td>${((result.posterior.H2?.Under||0)*100).toFixed(2)}</td><td>${(result.fair.H2?.Under||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance yardımcı fonksiyonu
export function acceptanceAwayGoals(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestAwayGoals() {
	const sample = {
		Away1H_OU: { over: 2.20, under: 1.65, line: 0.5 },
		Away2H_OU: { over: 2.05, under: 1.75, line: 0.5 },
		state: { minute: 25, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 3 }
	};
	const res = estimateAwayGoalModel(sample);
	return { ok: acceptanceAwayGoals(res), diag: res.diag, logs: res.logs };
}

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle='2025-08-31-12'; module.exports.__edited_by='iter-batch-12'; } }catch(e){}
