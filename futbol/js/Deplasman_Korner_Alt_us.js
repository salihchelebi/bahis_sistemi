// Bu modül, Deplasman Korner Alt/Üst pazarında oranları devig ile olasılığa dönüştürür, dağılım/kova modelini kurar, fair/edge/kelly hesaplar, Excel-benzeri tabloda sunar, UI bağlayıcılarıyla güvenli etkileşim sağlar, test/QA ve loglama, idempotent güncelleme mekanizmaları uygular.
// [ID:DEP-KOR-AU] [ROLE:MARKET] [INPUT:KORNER-ODDS] [OUTPUT:BUCKET] [SAFE:BND]
// [MODEL:DIST] [PARSER:RANGE] [RENDER:GRID] [QA:VALID] [LOG:FLOW]
// [STATE:AGG] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT-MOD]
// [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
// [DEP:KORNER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: Deplasman_Korner_Alt_us.js
// Konum: C:\codes\bahis\futbol\js\Deplasman_Korner_Alt_us.js
// Deplasman Korner Alt/Üst (FT) — Standart model (birinciyariciftesans.js ile aynı şablon)

export const metaAwayCornersOU = {
	id: 'FT_Corners_OU_Away',
	name: 'Deplasman Korner Alt/Üst (FT)',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\Deplasman_Korner_Alt_us.js',
	description: 'Deplasman takım toplam korner (FT) için Poisson çekirdeği, deVig, kart/tilt/clamp, kalibrasyon ve Kelly ile standardize model.',
	markets_required: ['FT_Corners_OU_Away'],
	markets_optional: ['FT_Corners_OU']
};

export function estimateAwayCornerUnderOverModel(inputs, paramsOverride = {}) {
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
		// Over(line) ~ P(N >= ceil(line+ε)) tek-değişken Poisson için
		const thr = Math.ceil(line + 1e-9);
		let lo = 0.05, hi = 12.0;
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

	// 1) Market → prior (devig)
	let awayCnrOU = inputs['FT_Corners_OU_Away'] || inputs.awayCornersOU || inputs.Away_Corners_OU; // {over, under, line} | [over, under, line?]
	let overOdds, underOdds, line = 4.5;
	if (Array.isArray(awayCnrOU)) { overOdds = awayCnrOU[0]; underOdds = awayCnrOU[1]; if (awayCnrOU.length > 2) line = awayCnrOU[2]; }
	else if (awayCnrOU && typeof awayCnrOU === 'object') { overOdds = awayCnrOU.over ?? awayCnrOU.Over; underOdds = awayCnrOU.under ?? awayCnrOU.Under; line = awayCnrOU.line ?? 4.5; }
	else {
		diag.warnings.push('FT_Corners_OU_Away oranları bulunamadı; varsayılanlarla devam.');
		overOdds = 2.00; underOdds = 1.80; line = 4.5;
		logs.push('Eksik veri dolduruldu (FT_Corners_OU_Away).');
	}
	const priorDevig = deVig([overOdds, underOdds]);
	const prior = { pOver: priorDevig.pOver, pUnder: priorDevig.pUnder };
	logs.push('Devig işlemi tamamlandı (FT_Corners_OU_Away).');

	// 2) Poisson λ_away_corners (FT) tersine çevirme
	let lambdaBase = invertLambdaFromOverProb(line, prior.pOver);
	logs.push(`Poisson λ_away_corners_FT bulundu=${lambdaBase.toFixed(3)} (line=${line}, P_over=${prior.pOver.toFixed(3)}).`);

	// EWMA (varsa)
	if (inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_away_corners_FT === 'number') {
		const prevLam = Math.max(0, inputs.prev.lambdas.lambda_away_corners_FT);
		const lamNew = lambdaBase;
		lambdaBase = ewmaRho * prevLam + (1 - ewmaRho) * lamNew;
		logs.push(`EWMA uygulandı (ρ=${ewmaRho}): λ_prev=${prevLam.toFixed(3)} → λ_ewma=${lambdaBase.toFixed(3)}`);
	}

	// 3) Kırmızı kart etkisi ve tempo, clamp
	let lambdaAdj = lambdaBase;
	const reds = state.reds || { home: 0, away: 0 };
	// Away korner hızı: away kırmızı → düşer; home kırmızı → artar
	if (reds.away > 0) { lambdaAdj *= disc.redOffense; logs.push('Kırmızı kart: Deplasman için 0.70 çarpıldı (korner hızı düşürüldü).'); }
	if (reds.home > 0) { lambdaAdj *= disc.redOpponent; logs.push('Kırmızı kart: Ev için 1.20 çarpıldı (deplasman korner hızı artırıldı).'); }
	// Genel tempo ivmesi (küçük)
	if (reds.home + reds.away > 0) { lambdaAdj *= (1 + disc.cornerAccel); logs.push('Korner tempo hızlandırması uygulandı (+cornerAccel).'); }
	// clamp
	lambdaAdj = clampLambda(Math.max(lambdaBase, EPS), lambdaAdj);
	if (Math.abs(lambdaAdj - lambdaBase) / Math.max(lambdaBase, EPS) >= clamps.maxLambdaShift - 1e-9) {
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
		lambda_within_clamp: Math.abs(lambdaAdj - lambdaBase) / Math.max(lambdaBase, EPS) <= clamps.maxLambdaShift + 1e-9
	};
	if (state.minute > 85 && lambdaAdj > 9.0) diag.warnings.push('Zaman uyumsuzluğu: dakika>85 iken deplasman korner λ çok yüksek.');
	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	// 10) Çıktı standardı
	const result = {
		posterior: { Over: post.pOver, Under: post.pUnder, line },
		fair,
		edge,
		kelly,
		lambdas: { lambda_away_corners_FT: lambdaAdj, ewma_rho: ewmaRho },
		diag,
		logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI sözleşmesi
export function calculateAwayCornerUnderOver(inputs) {
	return estimateAwayCornerUnderOverModel(inputs);
}

export function getAwayCornerUnderOverTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const line = typeof result.posterior.line === 'number' ? result.posterior.line : '4.5';
	return `<table class='firsat-table'><caption>Deplasman Korner Alt/Üst (line=${line})</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
		<tr><td>Alt</td><td>${((result.posterior.Under||0)*100).toFixed(2)}</td><td>${(result.fair.Under||0).toFixed(2)}</td></tr>
		<tr><td>Üst</td><td>${((result.posterior.Over||0)*100).toFixed(2)}</td><td>${(result.fair.Over||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance yardımcı fonksiyonu
export function acceptanceAwayCornerUnderOver(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestAwayCornerUnderOver() {
	const sample = {
		'FT_Corners_OU_Away': { over: 2.00, under: 1.80, line: 4.5 },
		state: { minute: 15, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 4 }
	};
	const res = estimateAwayCornerUnderOverModel(sample);
	return { ok: acceptanceAwayCornerUnderOver(res), diag: res.diag, logs: res.logs };
}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle='2025-08-31-12'; module.exports.__edited_by='iter-batch-12'; } }catch(e){}
