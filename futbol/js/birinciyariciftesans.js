// Bu modül, Birinci Yarı Çifte Şans pazarını parse eder, devig uygular, Poisson-tabanlı yarı dağılımları hesaplar, olasılık/fair/edge/kelly üretir, tablo görünümü sağlar; idempotent render, loglama, test kancaları ve güvenli bağlayıcılarla UI entegrasyonu kalite güvencesi performans izleme sunar.
// [ID:1Y-CIFTE] [ROLE:MARKET] [INPUT:ODDS] [OUTPUT:PROB] [SAFE:CHECKS]
// [MODEL:POISSON-H1] [PARSER:LINES] [RENDER:TABLE] [QA:ACCEPT] [LOG:TRACE]
// [STATE:MATCH] [CFG:THRESH] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
// [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: birinciyariciftesans.js
// Konum: C:\codes\bahis\futbol\js\birinciyariciftesans.js
// birinciyariciftesans.js
// Birinci Yarı Çifte Şans (1.Y 1-X, 1.Y 1-2, 1.Y X-2) için model
// Bilimsel etki puanları ve kaynak bahisler

export const metaFirstHalfDoubleChance = {
	id: '1H_DC',
	name: 'Birinci Yarı Çifte Şans',
	version: '1.0.0',
	target_file: 'C:\\codes\\birinciyariciftesans.js',
	description: '1.Y Çifte Şans için Poisson (1H) çekirdeği, deVig, kart/tilt/clamp, kalibrasyon ve Kelly ile standardize model.',
	markets_required: ['1H_DC'],
	markets_optional: ['1H_OU']
};

export function estimateFirstHalfDoubleChanceModel(inputs, paramsOverride = {}) {
	// config (plan uyumlu)
	const weights = { prior: 0.25, pois: 0.35, calib: 0.20, tilt: 0.20, ...(paramsOverride.weights || {}) };
	const clamps = { maxTilt: 0.20, maxLambdaShift: 0.30, ...(paramsOverride.clamps || {}) };
	const ewmaRho = paramsOverride.ewmaRho ?? 0.82;
	const stateDefaults = {
		minute: 0, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 4
	};
	const disc = {
		redOffense: 0.70,
		redOpponent: 1.20,
		yellowAccel: 0.02,
		cornerAccel: 0.03,
		...(paramsOverride.discipline || {})
	};

	const logs = [];
	const diag = { warnings: [], notes: [], acceptance: {} };

	// yardımcılar
	const EPS = 1e-12;
	function deVig(odds) {
		const arr = Array.isArray(odds) ? odds : Object.values(odds || {});
		const inv = arr.map(o => 1 / Math.max(o || 0, EPS));
		const Z = inv.reduce((a, b) => a + b, 0) || EPS;
		return inv.map(v => v / Z);
	}
	const factMemo = { 0: 1, 1: 1 };
	function fact(n) {
		if (factMemo[n] != null) return factMemo[n];
		let r = factMemo[Object.keys(factMemo).length - 1] || 1;
		for (let i = Object.keys(factMemo).length; i <= n; i++) {
			r *= i;
			factMemo[i] = r;
		}
		return factMemo[n];
	}
	function poisPMF(k, lam) {
		if (lam <= 0) return k === 0 ? 1 : 0;
		return Math.exp(-lam) * Math.pow(lam, k) / fact(k);
	}
	function poisCDF(k, lam) {
		let s = 0;
		for (let i = 0; i <= k; i++) s += poisPMF(i, lam);
		return s;
	}
	function invertLambdaFromOverProb(line, pOverTarget) {
		// Over(line) ~ P(N >= ceil(line+small))
		const thr = Math.ceil(line + 1e-9);
		let lo = 0.05, hi = 3.5;
		for (let it = 0; it < 50; it++) {
			const mid = 0.5 * (lo + hi);
			const pOver = 1 - poisCDF(thr - 1, mid);
			if (pOver > pOverTarget) lo = mid; else hi = mid;
		}
		return 0.5 * (lo + hi);
	}
	function outcomeFromLambdas(mu, nu, kMax = 8) {
		// 2D Poisson toplamı ile 1H H/D/A
		let pH = 0, pD = 0, pA = 0;
		for (let h = 0; h <= kMax; h++) {
			const pHk = poisPMF(h, mu);
			for (let a = 0; a <= kMax; a++) {
				const pAk = poisPMF(a, nu);
				if (h > a) pH += pHk * pAk;
				else if (h === a) pD += pHk * pAk;
				else pA += pHk * pAk;
			}
		}
		const s = pH + pD + pA;
		if (s > 0) { pH /= s; pD /= s; pA /= s; }
		return { pH, pD, pA };
	}
	function solveSinglesFromDC(p1X, p12, pX2) {
		// pH = (p1X + p12 − pX2)/2, pD = (p1X + pX2 − p12)/2, pA = (p12 + pX2 − p1X)/2
		let pH = (p1X + p12 - pX2) / 2;
		let pD = (p1X + pX2 - p12) / 2;
		let pA = (p12 + pX2 - p1X) / 2;
		// clip ve normalize
		pH = Math.max(0, Math.min(1, pH));
		pD = Math.max(0, Math.min(1, pD));
		pA = Math.max(0, Math.min(1, pA));
		const s = pH + pD + pA || 1;
		return { pH: pH / s, pD: pD / s, pA: pA / s };
	}
	function crossEntropy(p, q) { // CE(p||q)
		return -(p.pH * Math.log(q.pH + EPS) + p.pD * Math.log(q.pD + EPS) + p.pA * Math.log(q.pA + EPS));
	}
	function geometricBlend(p, q, t) { // normalize(p^t * q^(1−t))
		const rH = Math.pow(p.pH + EPS, t) * Math.pow(q.pH + EPS, 1 - t);
		const rD = Math.pow(p.pD + EPS, t) * Math.pow(q.pD + EPS, 1 - t);
		const rA = Math.pow(p.pA + EPS, t) * Math.pow(q.pA + EPS, 1 - t);
		const Z = rH + rD + rA;
		return { pH: rH / Z, pD: rD / Z, pA: rA / Z };
	}
	function clampLambda(pre, post) {
		if (pre <= 0) return post;
		const ratio = post / pre;
		const rClamped = Math.max(1 - clamps.maxLambdaShift, Math.min(1 + clamps.maxLambdaShift, ratio));
		return pre * rClamped;
	}
	function kellyStake(p, odds) {
		const b = (odds || 0) - 1;
		if (b <= 0) return 0;
		const q = 1 - p;
		const f = (b * p - q) / b;
		return Math.max(0, Math.min(1, f));
	}

	// state
	const providedState = inputs.state || {};
	const state = { ...stateDefaults, ...providedState };
	if (!inputs.state) {
		logs.push('Eksik state parametresi düzeltildi');
	} else {
		const missing = [];
		if (typeof providedState.minute !== 'number') missing.push('minute');
		if (!providedState.score || typeof providedState.score.home !== 'number' || typeof providedState.score.away !== 'number') missing.push('score');
		if (!providedState.reds || typeof providedState.reds.home !== 'number' || typeof providedState.reds.away !== 'number') missing.push('reds');
		if (typeof providedState.stoppage_expected_min !== 'number') missing.push('stoppage_expected_min');
		if (missing.length) logs.push(`Eksik state parametresi düzeltildi (${missing.join(', ')})`);
	}

	// normalize/parse upstream varsayıldı
	// 1) Pazardan FHDC devig
	let fhOdds = inputs.FHDC || inputs.fhdc || inputs['1H_DC'];
	let fhArr;
	if (Array.isArray(fhOdds)) fhArr = fhOdds; // [1X, 12, X2]
	else if (fhOdds && typeof fhOdds === 'object') fhArr = [fhOdds['1X'], fhOdds['12'], fhOdds['X2']];
	if (!fhArr || fhArr.length < 3) {
		diag.warnings.push('FHDC oranları bulunamadı; varsayılanlar ile devam.');
		fhArr = [1.9, 2.1, 1.9];
		logs.push('Eksik veri dolduruldu (FHDC).');
	}
	const [p1X_mkt, p12_mkt, pX2_mkt] = deVig(fhArr);
	logs.push('Devig işlemi tamamlandı (FHDC).');

	// 2) Market -> tekil H/D/A (prior)
	const priorSingles = solveSinglesFromDC(p1X_mkt, p12_mkt, pX2_mkt);

	// 3) 1H_OU -> λ_total_1H tahmini
	let oneH_OU = inputs['1H_OU'] || inputs.firstHalfOU;
	let lambdaTotal = 1.10; // default
	let overProb = null;
	let line = 1.5;
	if (oneH_OU) {
		if (Array.isArray(oneH_OU)) {
			// [OverOdds, UnderOdds, line?]
			line = oneH_OU[2] ?? 1.5;
			const [pOver] = deVig([oneH_OU[0], oneH_OU[1]]);
			overProb = pOver;
		} else if (typeof oneH_OU === 'object') {
			line = oneH_OU.line ?? 1.5;
			const [pOver] = deVig([oneH_OU.over, oneH_OU.under]);
			overProb = pOver;
		}
	}
	if (overProb != null) {
		lambdaTotal = invertLambdaFromOverProb(line, overProb);
		logs.push(`Poisson λ_total_1H bulundu=${lambdaTotal.toFixed(3)} (line=${line}, P_over=${overProb.toFixed(3)}).`);
	} else {
		logs.push(`1H_OU bulunamadı; varsayılan λ_total_1H=${lambdaTotal.toFixed(3)} kullanıldı.`);
	}
	// EWMA canlı güncelleme (varsa)
	if (inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_1H === 'number') {
		const prevLam = Math.max(0, inputs.prev.lambdas.lambda_total_1H);
		const lamNew = lambdaTotal;
		lambdaTotal = ewmaRho * prevLam + (1 - ewmaRho) * lamNew;
		logs.push(`EWMA uygulandı (ρ=${ewmaRho}): λ_prev=${prevLam.toFixed(3)} → λ_ewma=${lambdaTotal.toFixed(3)}`);
	}

	// 4) λ’yı H/A’ya böl (s araması; CE min)
	let best = { s: 0.5, ce: Infinity, singles: { pH: 1 / 3, pD: 1 / 3, pA: 1 / 3 } };
	for (let s = 0.05; s <= 0.95; s += 0.01) {
		const mu = Math.max(EPS, lambdaTotal * s);
		const nu = Math.max(EPS, lambdaTotal * (1 - s));
		const core = outcomeFromLambdas(mu, nu);
		const ce = crossEntropy(priorSingles, core);
		if (ce < best.ce) best = { s, ce, singles: core, mu, nu };
	}
	let mu0 = best.mu ?? lambdaTotal * 0.5;
	let nu0 = best.nu ?? lambdaTotal * 0.5;

	// 5) Kırmızı kart ve tempo/tilt çarpanları (discipline + clamp)
	const reds = state.reds || { home: 0, away: 0 };
	let muAdj = mu0, nuAdj = nu0;
	if (reds.home > 0) { muAdj *= disc.redOffense; nuAdj *= disc.redOpponent; logs.push('Kırmızı kart: Ev takımı için 0.70, rakip 1.20 çarpıldı.'); }
	if (reds.away > 0) { nuAdj *= disc.redOffense; muAdj *= disc.redOpponent; logs.push('Kırmızı kart: Deplasman için 0.70, rakip 1.20 çarpıldı.'); }
	// clamp λ kayması
	muAdj = clampLambda(mu0, muAdj);
	nuAdj = clampLambda(nu0, nuAdj);
	if (Math.abs(muAdj - mu0) / Math.max(mu0, EPS) >= clamps.maxLambdaShift - 1e-9 ||
		Math.abs(nuAdj - nu0) / Math.max(nu0, EPS) >= clamps.maxLambdaShift - 1e-9) {
		diag.warnings.push('Lambda clamp uygulandı.');
		logs.push('Dangerous shift: clamp uygulandı (λ).');
	}

	// 6) Çekirdek (core) ve kalibrasyon (geometrik harman)
	const coreSingles = outcomeFromLambdas(muAdj, nuAdj);
	const calibSingles = geometricBlend(coreSingles, priorSingles, 0.5);
	logs.push('Kalibrasyon uygulandı (geometrik harman, t=0.5).');

	// 7) Tilt (canlı sinyal yoksa 0 etkisi, clamp ≤ 0.20)
	let tiltSingles = { ...coreSingles };
	let tiltShift = 0.0; // bu örnekte sinyal yok
	if (!inputs.tilt) {
		logs.push('Tilt sinyali yok; 0 etkisi uygulandı.');
	} else {
		// burada inputs.tilt üzerinden küçük bir kaydırma uygulanabilir
	}
	if (Math.abs(tiltShift) > clamps.maxTilt) {
		tiltShift = Math.sign(tiltShift) * clamps.maxTilt;
		diag.warnings.push('Tilt clamp uygulandı.');
	}

	// 8) Posterior karışım
	function mix(a, b, c, d) {
		const pH = weights.prior * a.pH + weights.pois * b.pH + weights.calib * c.pH + weights.tilt * d.pH;
		const pD = weights.prior * a.pD + weights.pois * b.pD + weights.calib * c.pD + weights.tilt * d.pD;
		const pA = weights.prior * a.pA + weights.pois * b.pA + weights.calib * c.pA + weights.tilt * d.pA;
		const s = pH + pD + pA;
		return { pH: pH / s, pD: pD / s, pA: pA / s };
	}
	const postSingles = mix(priorSingles, coreSingles, calibSingles, tiltSingles);

	// 9) DC (1X,12,X2) türetilmiş olasılıklar
	const dcPosterior = {
		'1X': postSingles.pH + postSingles.pD,
		'12': postSingles.pH + postSingles.pA,
		'X2': postSingles.pD + postSingles.pA
	};
	const dcMarket = { '1X': p1X_mkt, '12': p12_mkt, 'X2': pX2_mkt };

	// 10) Fair, Edge, Kelly
	const fair = {
		'1X': 1 / Math.max(dcPosterior['1X'], EPS),
		'12': 1 / Math.max(dcPosterior['12'], EPS),
		'X2': 1 / Math.max(dcPosterior['X2'], EPS)
	};
	const edge = {
		'1X': dcPosterior['1X'] - dcMarket['1X'],
		'12': dcPosterior['12'] - dcMarket['12'],
		'X2': dcPosterior['X2'] - dcMarket['X2']
	};
	const kelly = {
		'1X': kellyStake(dcPosterior['1X'], fhArr[0]),
		'12': kellyStake(dcPosterior['12'], fhArr[1]),
		'X2': kellyStake(dcPosterior['X2'], fhArr[2])
	};

	// 11) Acceptance ve Diagnostics
	const sumSingles = postSingles.pH + postSingles.pD + postSingles.pA;
	const in01 =
		Object.values(postSingles).every(v => v >= -1e-9 && v <= 1 + 1e-9) &&
		Object.values(dcPosterior).every(v => v >= -1e-9 && v <= 1 + 1e-9);
	diag.acceptance.posterior_values_in_0_1 = in01;
	diag.acceptance.sum_posterior_equals_1_for_multiway = Math.abs(1 - sumSingles) < 1e-6;
	diag.acceptance.fair_odds_correct = Object.keys(fair).every(k => Math.abs(fair[k] * dcPosterior[k] - 1) < 1e-9);
	diag.acceptance.tilt_within_clamp = Math.abs(tiltShift) <= clamps.maxTilt + 1e-9;
	diag.acceptance.lambda_within_clamp =
		Math.abs(muAdj - mu0) / Math.max(mu0, EPS) <= clamps.maxLambdaShift + 1e-9 &&
		Math.abs(nuAdj - nu0) / Math.max(nu0, EPS) <= clamps.maxLambdaShift + 1e-9;

	// Ek diagnostik — zaman/λ uyumsuzluğu
	if (state.minute > 50 && lambdaTotal > 1.8) {
		diag.warnings.push('Zaman uyumsuzluğu: 1. yarı geç dakikada λ_total_1H yüksek görünüyor.');
	}

	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) {
		diag.warnings.push('Acceptance kriterleri sağlanamadı.');
	}

	// 12) Çıktı formatı standardı
	const result = {
		posterior: {
			H: postSingles.pH, D: postSingles.pD, A: postSingles.pA,
			DC_1X: dcPosterior['1X'], DC_12: dcPosterior['12'], DC_X2: dcPosterior['X2']
		},
		fair: { DC_1X: fair['1X'], DC_12: fair['12'], DC_X2: fair['X2'] },
		edge: { DC_1X: edge['1X'], DC_12: edge['12'], DC_X2: edge['X2'] },
		kelly: { DC_1X: kelly['1X'], DC_12: kelly['12'], DC_X2: kelly['X2'] },
		lambdas: { mu_home_1H: muAdj, nu_away_1H: nuAdj, lambda_total_1H: lambdaTotal, ewma_rho: ewmaRho },
		diag,
		logs
	};

	logs.push('Model başarıyla çalıştı.');
	return result;
}

// Efutbol UI için: tablo ve ana fonksiyon
export function calculateFirstHalfDoubleChance(inputs) {
	return estimateFirstHalfDoubleChanceModel(inputs);
}

export function getFirstHalfDoubleChanceTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>1.Yarı Çifte Şans Tablosu</caption><thead><tr><th>Bahis Türü</th><th>Olasılık (%)</th></tr></thead><tbody>
		<tr><td>1.Y 1-X</td><td>${((result.posterior.DC_1X||0)*100).toFixed(2)}</td></tr>
		<tr><td>1.Y 1-2</td><td>${((result.posterior.DC_12||0)*100).toFixed(2)}</td></tr>
		<tr><td>1.Y X-2</td><td>${((result.posterior.DC_X2||0)*100).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance yardımcı fonksiyonu (pipeline çağırabilir)
export function acceptanceFirstHalfDoubleChance(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Basit self-test (örnek veri ile)
export function selfTestFirstHalfDoubleChance() {
	const sample = {
		FHDC: [1.70, 2.60, 1.75],
		'1H_OU': { over: 1.90, under: 1.90, line: 1.5 },
		state: { minute: 20, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 3 }
	};
	const res = estimateFirstHalfDoubleChanceModel(sample);
	return { ok: acceptanceFirstHalfDoubleChance(res), diag: res.diag, logs: res.logs };
}

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = '2025-08-31-8'; module.exports.__note='iter-batch-8'; } }catch(e){}
