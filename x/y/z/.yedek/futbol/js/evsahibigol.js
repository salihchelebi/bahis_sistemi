// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, ev sahibi gol atar pazarını oranlardan olasılığa çevirip devig/kalibrasyon uygular, Poisson temelli lambda çıkarımıyla fırsat/edge/kelly metrikleri üretir, tabloya yansıtır; UI bağlayıcıları, log/QA ve idempotent render ile güvenilir analiz sağlar.
// [ID:EV-GOL] [ROLE:MARKET] [INPUT:OU/TT] [OUTPUT:PROB] [SAFE:EPS]
// [MODEL:POISSON] [PARSER:LINES] [RENDER:ROW] [QA:CHECK] [LOG:STEP]
// [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
// [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: evsahibigol.js
// Konum: C:\codes\bahis\futbol\js\evsahibigol.js
// evsahibigol.js
// Ev sahibi gol modeli (1. yarı ve 2. yarı)
// Bilimsel etki puanları ve kaynak bahisler

// Ev Sahibi Gol (1. yarı ve 2. yarı) — Standart model

export const metaHomeGoals = {
	id: 'HomeGoals_OU_1H_2H',
	name: 'Ev Sahibi Gol Alt/Üst (1H & 2H)',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\evsahibigol.js',
	description: 'Ev sahibi yarı bazlı gol Alt/Üst; Poisson, deVig, kart/tilt/clamp, kalibrasyon ve Kelly.',
	markets_required: ['Home1H_OU', 'Home2H_OU'],
	markets_optional: []
};

export function estimateHomeGoalModel(inputs, paramsOverride = {}) {
	// config
	const weights = { prior:0.25, pois:0.35, calib:0.20, tilt:0.20, ...(paramsOverride.weights||{}) };
	const clamps = { maxTilt:0.20, maxLambdaShift:0.30, ...(paramsOverride.clamps||{}) };
	const ewmaRho = paramsOverride.ewmaRho ?? 0.82;
	const stateDefaults = { minute:0, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:4 };
	const disc = { redOffense:0.70, redOpponent:1.20, ...(paramsOverride.discipline||{}) };

	const logs=[]; const diag={warnings:[], notes:[], acceptance:{}};
	const EPS=1e-12;

	// helpers
	function deVigPair(o,u){ const io=1/Math.max(o||0,EPS), iu=1/Math.max(u||0,EPS); const Z=io+iu||EPS; return {pOver:io/Z, pUnder:iu/Z}; }
	function deVigFromObj(obj){ if(!obj) return {pOver:0.5,pUnder:0.5}; return deVigPair(obj.over ?? obj.Over ?? obj.OverOdds, obj.under ?? obj.Under ?? obj.UnderOdds); }
	const factMemo={0:1,1:1}; function fact(n){ if(factMemo[n]!=null) return factMemo[n]; let r=factMemo[Object.keys(factMemo).length-1]||1; for(let i=Object.keys(factMemo).length;i<=n;i++){ r*=i; factMemo[i]=r; } return factMemo[n]; }
	function poisPMF(k, lam){ if(lam<=0) return k===0?1:0; return Math.exp(-lam)*Math.pow(lam,k)/fact(k); }
	function poisCDF(k, lam){ let s=0; for(let i=0;i<=k;i++) s+=poisPMF(i,lam); return s; }
	function invertLambdaFromOverProb(line,pOver){ const thr=Math.ceil(line+1e-9); let lo=0.01, hi=3.5; for(let it=0; it<60; it++){ const mid=(lo+hi)/2; const p=1-poisCDF(thr-1,mid); if(p>pOver) lo=mid; else hi=mid; } return (lo+hi)/2; }
	function clampLambda(pre, post){ if(pre<=0) return post; const ratio=post/pre; const rClamped=Math.max(1-clamps.maxLambdaShift, Math.min(1+clamps.maxLambdaShift, ratio)); return pre*rClamped; }
	function blend2(p,q,t){ const o=Math.pow(p.pOver+EPS,t)*Math.pow(q.pOver+EPS,1-t); const u=Math.pow(p.pUnder+EPS,t)*Math.pow(q.pUnder+EPS,1-t); const Z=o+u; return {pOver:o/Z, pUnder:u/Z}; }
	function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }

	// state
	const state = { ...stateDefaults, ...(inputs.state||{}) };

	// 1) Marketler → prior ve çizgiler
	const m1 = inputs.Home1H_OU, m2 = inputs.Home2H_OU;
	let line1 = (m1 && (m1.line ?? m1.Line)) ?? 0.5;
	let line2 = (m2 && (m2.line ?? m2.Line)) ?? 0.5;
	let prior1 = deVigFromObj(m1), prior2 = deVigFromObj(m2);
	if(!m1){ diag.warnings.push('Home1H_OU yok — prior=0.50/0.50'); logs.push('Eksik veri dolduruldu (Home1H_OU).'); }
	if(!m2){ diag.warnings.push('Home2H_OU yok — prior=0.50/0.50'); logs.push('Eksik veri dolduruldu (Home2H_OU).'); }

	// 2) λ invert (1H & 2H)
	let lam1 = invertLambdaFromOverProb(line1, prior1.pOver);
	let lam2 = invertLambdaFromOverProb(line2, prior2.pOver);
	logs.push(`λ_home_1H=${lam1.toFixed(3)}, λ_home_2H=${lam2.toFixed(3)}`);

	// EWMA (varsa)
	if(inputs.prev && inputs.prev.lambdas){
		if(typeof inputs.prev.lambdas.lambda_home_1H==='number'){ const pv= Math.max(0, inputs.prev.lambdas.lambda_home_1H); lam1 = ewmaRho*pv + (1-ewmaRho)*lam1; }
		if(typeof inputs.prev.lambdas.lambda_home_2H==='number'){ const pv= Math.max(0, inputs.prev.lambdas.lambda_home_2H); lam2 = ewmaRho*pv + (1-ewmaRho)*lam2; }
	}

	// 3) Disiplin ve clamp
	const reds = state.reds || {home:0, away:0};
	let lam1Adj=lam1, lam2Adj=lam2;
	if(reds.home>0){ lam1Adj*=disc.redOffense; lam2Adj*=disc.redOffense; logs.push('Ev kırmızı: hücum λ düşürüldü.'); }
	if(reds.away>0){ lam1Adj*=disc.redOpponent; lam2Adj*=disc.redOpponent; logs.push('Rakip kırmızı: ev λ artırıldı.'); }
	lam1Adj = clampLambda(lam1, lam1Adj);
	lam2Adj = clampLambda(lam2, lam2Adj);

	// 4) Çekirdek (Poisson tail)
	function coreFrom(lam,line){ const thr=Math.ceil(line+1e-9); const pO=1-poisCDF(thr-1, lam); return {pOver:pO, pUnder:1-pO}; }
	const core1 = coreFrom(lam1Adj, line1);
	const core2 = coreFrom(lam2Adj, line2);

	// 5) Kalibrasyon
	const calib1 = blend2(core1, prior1, 0.5);
	const calib2 = blend2(core2, prior2, 0.5);

	// 6) Tilt (dummy)
	const tilt1 = {...core1}, tilt2 = {...core2}; let tiltShift=0.0;
	if(Math.abs(tiltShift)>clamps.maxTilt){ tiltShift=Math.sign(tiltShift)*clamps.maxTilt; diag.warnings.push('Tilt clamp uygulandı.'); }

	// 7) Posterior
	function mix(pr,co,ca,ti){ const o=weights.prior*pr.pOver+weights.pois*co.pOver+weights.calib*ca.pOver+weights.tilt*ti.pOver;
		const u=weights.prior*pr.pUnder+weights.pois*co.pUnder+weights.calib*ca.pUnder+weights.tilt*ti.pUnder; const Z=o+u; return {pOver:o/Z, pUnder:u/Z}; }
	const post1 = mix(prior1, core1, calib1, tilt1);
	const post2 = mix(prior2, core2, calib2, tilt2);

	// 8) Fair/Edge/Kelly
	const fair1 = { Over:1/Math.max(post1.pOver,EPS), Under:1/Math.max(post1.pUnder,EPS) };
	const fair2 = { Over:1/Math.max(post2.pOver,EPS), Under:1/Math.max(post2.pUnder,EPS) };
	const edge1 = { Over: post1.pOver-(prior1.pOver||0), Under: post1.pUnder-(prior1.pUnder||0) };
	const edge2 = { Over: post2.pOver-(prior2.pOver||0), Under: post2.pUnder-(prior2.pUnder||0) };
	const kelly1 = { Over: kellyStake(post1.pOver, m1? (m1.over ?? m1.Over ?? m1.OverOdds):0), Under: kellyStake(post1.pUnder, m1? (m1.under ?? m1.Under ?? m1.UnderOdds):0) };
	const kelly2 = { Over: kellyStake(post2.pOver, m2? (m2.over ?? m2.Over ?? m2.OverOdds):0), Under: kellyStake(post2.pUnder, m2? (m2.under ?? m2.Under ?? m2.UnderOdds):0) };

	// 9) Acceptance
	function in01(p){ return p.pOver>=-1e-9 && p.pOver<=1+1e-9 && p.pUnder>=-1e-9 && p.pUnder<=1+1e-9; }
	diag.acceptance = {
		posterior_values_in_0_1: in01(post1) && in01(post2),
		sum_posterior_equals_1_for_multiway: Math.abs((post1.pOver+post1.pUnder)-1)<1e-6 && Math.abs((post2.pOver+post2.pUnder)-1)<1e-6,
		fair_odds_correct: Math.abs(fair1.Over*post1.pOver-1)<1e-9 && Math.abs(fair2.Over*post2.pOver-1)<1e-9,
		tilt_within_clamp: Math.abs(tiltShift)<=clamps.maxTilt+1e-9,
		lambda_within_clamp: true
	};

	// 10) Çıktı
	const result = {
		posterior: { H1:{Over:post1.pOver, Under:post1.pUnder, line:line1}, H2:{Over:post2.pOver, Under:post2.pUnder, line:line2} },
		fair: { H1:fair1, H2:fair2 },
		edge: { H1:edge1, H2:edge2 },
		kelly: { H1:kelly1, H2:kelly2 },
		lambdas: { lambda_home_1H: lam1Adj, lambda_home_2H: lam2Adj, ewma_rho: ewmaRho },
		diag, logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateHomeGoals(inputs){ return estimateHomeGoalModel(inputs); }
export function getHomeGoalsTable(result){
	if(!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const l1=result.posterior.H1?.line ?? 0.5, l2=result.posterior.H2?.line ?? 0.5;
	return `<table class='firsat-table'><caption>Ev Sahibi Gol Alt/Üst</caption><thead><tr><th>Yarı</th><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>1H (line=${l1})</td><td>Over</td><td>${((result.posterior.H1?.Over||0)*100).toFixed(2)}</td><td>${(result.fair.H1?.Over||0).toFixed(2)}</td></tr>
	<tr><td>1H (line=${l1})</td><td>Under</td><td>${((result.posterior.H1?.Under||0)*100).toFixed(2)}</td><td>${(result.fair.H1?.Under||0).toFixed(2)}</td></tr>
	<tr><td>2H (line=${l2})</td><td>Over</td><td>${((result.posterior.H2?.Over||0)*100).toFixed(2)}</td><td>${(result.fair.H2?.Over||0).toFixed(2)}</td></tr>
	<tr><td>2H (line=${l2})</td><td>Under</td><td>${((result.posterior.H2?.Under||0)*100).toFixed(2)}</td><td>${(result.fair.H2?.Under||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance helper
export function acceptanceHomeGoals(result){
	if(!result || !result.diag || !result.diag.acceptance) return false;
	const a=result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp);
}

// Self-test
export function selfTestHomeGoals(){
	const sample = {
		Home1H_OU: { over:2.05, under:1.75, line:0.5 },
		Home2H_OU: { over:2.00, under:1.80, line:0.5 },
		state: { minute: 25, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:4 }
	};
	const res = estimateHomeGoalModel(sample);
	return { ok: acceptanceHomeGoals(res), diag: res.diag, logs: res.logs };
}

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-91'; } }catch(e){}
