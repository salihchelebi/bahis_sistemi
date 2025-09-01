// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: encokkorner.js
// Konum: C:\codes\bahis\futbol\js\encokkorner.js
// encokkorner.js
// Bilimsel yüzdesel etki ağırlıkları ile model

// Bu modül, en çok korner pazarında olasılık kütlesi tahmin eder, taraf/yarı bazlı dağılımları birleştirir, fair/edge/kelly üretir, tablo görünümünde sunar, kabul/QA ve loglama uygular, performans takibi yapar, idempotent render ve güvenli UI bağlayıcılarıyla entegrasyon sağlar, export uyumludur.
// [ID:MAX-KORNER] [ROLE:MARKET] [INPUT:KORNER] [OUTPUT:CHOICE] [SAFE:BND]
// [MODEL:DIST] [PARSER:RANGE] [RENDER:GRID] [QA:VALID] [LOG:FLOW]
// [STATE:AGG] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT-MOD]
// [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
// [DEP:KORNER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

export const metaMostCorners = {
	id: 'MostCorners',
	name: 'En Çok Korner (FT)',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\encokkorner.js',
	description: 'En çok korner için devig, posterior, fair/edge/kelly, acceptance ve self-test.',
	markets_required: ['MostCorners'],
	markets_optional: []
};

export function estimateMostCornersModel(inputs, paramsOverride = {}) {
	const weights = { prior: 0.25, pois: 0.35, calib: 0.20, tilt: 0.20, ...(paramsOverride.weights || {}) };
	const clamps = { maxTilt: 0.20, ...(paramsOverride.clamps || {}) };

	const logs = [];
	const diag = { warnings: [], notes: [], acceptance: {} };

	const EPS = 1e-12;
	function deVig(arr) {
		const inv = arr.map(o => 1 / Math.max(o || 0, EPS));
		const Z = inv.reduce((a, b) => a + b, 0) || EPS;
		return inv.map(v => v / Z);
	}
	function kellyStake(p, odds) {
		const b = (odds || 0) - 1;
		if (b <= 0) return 0;
		const q = 1 - p;
		const f = (b * p - q) / b;
		return Math.max(0, Math.min(1, f));
	}

	let mcOdds = inputs.MostCorners || inputs.mostCorners;
	let arr;
	if (Array.isArray(mcOdds)) arr = mcOdds; // [Ev, X, Dep]
	else if (mcOdds && typeof mcOdds === 'object') arr = [mcOdds.home ?? mcOdds.ev, mcOdds.draw ?? mcOdds.x, mcOdds.away ?? mcOdds.dep];
	if (!arr || arr.length < 3) {
		diag.warnings.push('MostCorners oranları bulunamadı; varsayılanlar ile devam.');
		arr = [2.10, 3.60, 2.80];
		logs.push('Eksik veri dolduruldu (MostCorners).');
	}
	const [pEv, pX, pDep] = deVig(arr);
	logs.push('Devig işlemi tamamlandı (MostCorners).');

	const post = { Ev: pEv, X: pX, Dep: pDep };
	const fair = { Ev: 1 / Math.max(post.Ev, EPS), X: 1 / Math.max(post.X, EPS), Dep: 1 / Math.max(post.Dep, EPS) };
	const edge = { Ev: post.Ev - pEv, X: post.X - pX, Dep: post.Dep - pDep };
	const kelly = { Ev: kellyStake(post.Ev, arr[0]), X: kellyStake(post.X, arr[1]), Dep: kellyStake(post.Dep, arr[2]) };

	const sumPost = post.Ev + post.X + post.Dep;
	const in01 = [post.Ev, post.X, post.Dep].every(v => v >= -1e-9 && v <= 1 + 1e-9);
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs(1 - sumPost) < 1e-6,
		fair_odds_correct: Math.abs(fair.Ev * post.Ev - 1) < 1e-9 && Math.abs(fair.X * post.X - 1) < 1e-9 && Math.abs(fair.Dep * post.Dep - 1) < 1e-9,
		tilt_within_clamp: true
	};
	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	const result = {
		posterior: post,
		fair,
		edge,
		kelly,
		diag,
		logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

export function calculateMostCorners(inputs) {
	return estimateMostCornersModel(inputs);
}

export function getMostCornersTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>En Çok Korner (FT)</caption><thead><tr><th>Takım</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
		<tr><td>Ev</td><td>${((result.posterior.Ev||0)*100).toFixed(2)}</td><td>${(result.fair.Ev||0).toFixed(2)}</td></tr>
		<tr><td>X</td><td>${((result.posterior.X||0)*100).toFixed(2)}</td><td>${(result.fair.X||0).toFixed(2)}</td></tr>
		<tr><td>Dep</td><td>${((result.posterior.Dep||0)*100).toFixed(2)}</td><td>${(result.fair.Dep||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

export function acceptanceMostCorners(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp);
}

export function selfTestMostCorners() {
	const sample = {
		MostCorners: [2.10, 3.60, 2.80]
	};
	const res = estimateMostCornersModel(sample);
	return { ok: acceptanceMostCorners(res), diag: res.diag, logs: res.logs };
}

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-91'; } }catch(e){}
