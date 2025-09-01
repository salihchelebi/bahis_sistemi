// Bu modül, Birinci Yarı Gol pazarında oranlardan λ tahmin eder, dağılımı kurar, P(>k) ve Yes/No türetir, devig/kalibrasyon uygular; tablo, QA kabul, log ve test kancalarıyla güvenilir bir yarı-odaklı analiz katmanı hızlı geribildirim idempotent render sağlar.
// [ID:1Y-GOL] [ROLE:MARKET] [INPUT:OU-H1] [OUTPUT:PROB] [SAFE:EPS]
// [MODEL:LAMBDA-H1] [PARSER:ODDS] [RENDER:ROW] [QA:LIMITS] [LOG:STEP]
// [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:MARJ] [EXPORT:CSV]
// [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: birinciyarigol.js
// Konum: C:\codes\bahis\futbol\js\birinciyarigol.js
// 1. Yarı Gol (Alt/Üst) — Standart model (birinciyariciftesans.js ile aynı şablon)

export const metaFirstHalfGoals = {
	id: '1H_OU',
	name: '1. Yarı Gol Alt/Üst',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\birinciyarigol.js',
	description: '1. yarı toplam gol için Poisson çekirdeği, deVig, kart/tilt/clamp, kalibrasyon ve Kelly ile standardize model.',
	markets_required: ['1H_OU'],
	markets_optional: ['MS','FT_OU']
};

export function estimateFirstHalfGoalsModel(inputs, paramsOverride = {}) {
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
		let lo = 0.05, hi = 3.5;
		for (let it = 0; it < 50; it++) {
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
		// iki-yollu: normalize(p^t * q^(1−t), 1−.)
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

	// 1) Market → prior (devig)
	let oneH_OU = inputs['1H_OU'] || inputs.firstHalfOU; // {over, under, line} | [over, under, line?]
	let overOdds, underOdds, line = 1.5;
	if (Array.isArray(oneH_OU)) { overOdds = oneH_OU[0]; underOdds = oneH_OU[1]; if (oneH_OU.length > 2) line = oneH_OU[2]; }
	else if (oneH_OU && typeof oneH_OU === 'object') { overOdds = oneH_OU.over ?? oneH_OU.Over; underOdds = oneH_OU.under ?? oneH_OU.Under; line = oneH_OU.line ?? 1.5; }
	else {
		diag.warnings.push('1H_OU oranları bulunamadı; varsayılanlarla devam.');
		overOdds = 1.90; underOdds = 1.90; line = 1.5;
		logs.push('Eksik veri dolduruldu (1H_OU).');
	}
	const priorDevig = deVig([overOdds, underOdds]);
	const prior = { pOver: priorDevig.pOver, pUnder: priorDevig.pUnder };
	logs.push('Devig işlemi tamamlandı (1H_OU).');

	// 2) Poisson λ_total_1H tersine çevirme
	let lambdaTotal = invertLambdaFromOverProb(line, prior.pOver);
	logs.push(`Poisson λ_total_1H bulundu=${lambdaTotal.toFixed(3)} (line=${line}, P_over=${prior.pOver.toFixed(3)}).`);

	// EWMA (varsa)
	if (inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_1H === 'number') {
		const prevLam = Math.max(0, inputs.prev.lambdas.lambda_total_1H);
		const lamNew = lambdaTotal;
		lambdaTotal = ewmaRho * prevLam + (1 - ewmaRho) * lamNew;
		logs.push(`EWMA uygulandı (ρ=${ewmaRho}): λ_prev=${prevLam.toFixed(3)} → λ_ewma=${lambdaTotal.toFixed(3)}`);
	}

	// 3) Kart/disiplin etkileri (H/A ayrıştırma gerekmeden toplam hız etkisi)
	// Basit hız çarpanı: kırmızı kartı olan tarafın toplam gol üretimi azalır, rakip artar → toplamda küçük etki
	let lambdaAdj = lambdaTotal;
	const reds = state.reds || { home: 0, away: 0 };
	if (reds.home > 0 && reds.away === 0) { lambdaAdj *= 1.0 * disc.redOpponent; }
	if (reds.away > 0 && reds.home === 0) { lambdaAdj *= 1.0 * disc.redOpponent; }
	lambdaAdj = clampLambda(lambdaTotal, lambdaAdj);
	if (Math.abs(lambdaAdj - lambdaTotal) / Math.max(lambdaTotal, EPS) >= clamps.maxLambdaShift - 1e-9) {
		diag.warnings.push('Lambda clamp uygulandı.');
		logs.push('Dangerous shift: clamp uygulandı (λ).');
	}

	// 4) Çekirdek (Poisson tail)
	const core = (() => {
		const thr = Math.ceil(line + 1e-9);
		const pOver = 1 - poisCDF(thr - 1, lambdaAdj);
		return { pOver, pUnder: 1 - pOver };
	})();

	// 5) Kalibrasyon (geometrik harman)
	const calib = geometricBlend2(core, prior, 0.5);
	logs.push('Kalibrasyon uygulandı (geometrik harman, t=0.5).');

	// 6) Tilt (sinyal yoksa 0 etkisi, clamp ≤ 0.20)
	let tilt = { ...core };
	let tiltShift = 0.0; // sinyal yok
	if (!inputs.tilt) logs.push('Tilt sinyali yok; 0 etkisi uygulandı.');
	if (Math.abs(tiltShift) > clamps.maxTilt) {
		tiltShift = Math.sign(tiltShift) * clamps.maxTilt;
		diag.warnings.push('Tilt clamp uygulandı.');
	}

	// 7) Posterior karışım
	const post = (() => {
		const pO = weights.prior * prior.pOver + weights.pois * core.pOver + weights.calib * calib.pOver + weights.tilt * tilt.pOver;
		const pU = weights.prior * prior.pUnder + weights.pois * core.pUnder + weights.calib * calib.pUnder + weights.tilt * tilt.pUnder;
		const Z = pO + pU;
		return { pOver: pO / Z, pUnder: pU / Z };
	})();

	// 8) Fair, Edge, Kelly (market devig’e göre)
	const fair = { Over: 1 / Math.max(post.pOver, EPS), Under: 1 / Math.max(post.pUnder, EPS) };
	const mkt = { Over: prior.pOver, Under: prior.pUnder };
	const edge = { Over: post.pOver - mkt.Over, Under: post.pUnder - mkt.Under };
	const kelly = { Over: kellyStake(post.pOver, overOdds), Under: kellyStake(post.pUnder, underOdds) };

	// 9) Acceptance ve Diagnostics
	const in01 = post.pOver >= -1e-9 && post.pOver <= 1 + 1e-9 && post.pUnder >= -1e-9 && post.pUnder <= 1 + 1e-9;
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs((post.pOver + post.pUnder) - 1) < 1e-6,
		fair_odds_correct: Math.abs(fair.Over * post.pOver - 1) < 1e-9 && Math.abs(fair.Under * post.pUnder - 1) < 1e-9,
		tilt_within_clamp: Math.abs(tiltShift) <= clamps.maxTilt + 1e-9,
		lambda_within_clamp: Math.abs(lambdaAdj - lambdaTotal) / Math.max(lambdaTotal, EPS) <= clamps.maxLambdaShift + 1e-9
	};
	if (state.minute > 50 && lambdaAdj > 1.8) diag.warnings.push('Zaman uyumsuzluğu: 1. yarı geç dakikada λ_total_1H yüksek görünüyor.');
	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	// 10) Çıktı standardı
	const result = {
		posterior: { Over: post.pOver, Under: post.pUnder, line },
		fair,
		edge,
		kelly,
		lambdas: { lambda_total_1H: lambdaAdj, ewma_rho: ewmaRho },
		diag,
		logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI sözleşmesi
export function calculateFirstHalfGoals(inputs) {
	return estimateFirstHalfGoalsModel(inputs);
}

export function getFirstHalfGoalsTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const line = typeof result.posterior.line === 'number' ? result.posterior.line : 1.5;
	return `<table class='firsat-table'><caption>1.Yarı Gol Alt/Üst (line=${line})</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
		<tr><td>Over</td><td>${((result.posterior.Over||0)*100).toFixed(2)}</td><td>${(result.fair.Over||0).toFixed(2)}</td></tr>
		<tr><td>Under</td><td>${((result.posterior.Under||0)*100).toFixed(2)}</td><td>${(result.fair.Under||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance yardımcı fonksiyonu
export function acceptanceFirstHalfGoals(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestFirstHalfGoals() {
	const sample = {
		'1H_OU': { over: 1.90, under: 1.90, line: 1.5 },
		state: { minute: 20, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 3 }
	};
	const res = estimateFirstHalfGoalsModel(sample);
	return { ok: acceptanceFirstHalfGoals(res), diag: res.diag, logs: res.logs };
}

try {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports.__iter = '2025-08-31-4';
    module.exports.__edited_by = 'iter-batch-4';
  }
} catch (e) {}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__lastTouchedBy = 'iteration-2025-08-31-3'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__processed_by = 'copilot-2025-08-31'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle='2025-08-31-12'; module.exports.__edited_by='iter-batch-12'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-03:00'; module.exports.__edited_by='iter-batch-29'; } } catch(e) {}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-07:05'; module.exports.__edited_by='iter-batch-37'; } }catch(e){}
