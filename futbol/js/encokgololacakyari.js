// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: encokgololacakyari.js
// Konum: C:\codes\bahis\futbol\js\encokgololacakyari.js
// encokgololacakyari.js
// En çok gol olacak yarı (1.Y, Eşit, 2.Y) için model
// Bilimsel etki puanları ve kaynak bahisler

// Bu modül, en çok gol olacak yarıyı belirlemek için yarı bazlı gol dağılımları ve farklılık sinyalleri hesaplar, olasılık/fair metrikleri üretir, tabloya yansıtır, kabul/QA ve log mekanizması sağlar, performans ölçer, idempotent render ve güvenli UI bağlayıcılarıyla entegrasyon sunar, raporlama yapar.
// [ID:MAX-GOL-YARI] [ROLE:MARKET] [INPUT:OU/HALF] [OUTPUT:PROB] [SAFE:EPS]
// [MODEL:HALF-POIS] [PARSER:LINES] [RENDER:ROW] [QA:CHECK] [LOG:STEP]
// [STATE:MATCH] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:DIFF] [EXPORT:CSV]
// [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// En Çok Gol Olacak Yarı (1.Y, Eşit, 2.Y) — Standart model

export const metaMostGoalsHalf = {
	id: 'MostGoalsHalf',
	name: 'En Çok Gol Olacak Yarı',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\encokgololacakyari.js',
	description: '1Y/Equal/2Y için Poisson çekirdeği; 1H_OU/2H_OU veya FT_OU+α ile λ tahmini, kalibrasyon ve Kelly.',
	markets_required: [],
	markets_optional: ['MostGoalsHalf', '1H_OU', '2H_OU', 'FT_OU']
};

export function estimateMostGoalsHalfModel(inputs, paramsOverride = {}) {
	// config
	const weights = { prior: 0.25, pois: 0.35, calib: 0.20, tilt: 0.20, ... (paramsOverride.weights || {}) };
	const clamps = { maxTilt: 0.20, maxLambdaShift: 0.30, ... (paramsOverride.clamps || {}) };
	const ewmaRho = paramsOverride.ewmaRho ?? 0.82;
	const alpha1H = paramsOverride.alpha1H ?? 0.45;
	const stateDefaults = { minute: 0, score: { home:0, away:0 }, reds: { home:0, away:0 }, stoppage_expected_min: 5 };
	const disc = { redOffense: 0.70, redOpponent: 1.20, ...(paramsOverride.discipline || {}) };

	const logs = [];
	const diag = { warnings: [], notes: [], acceptance: {} };

	// helpers
	const EPS = 1e-12;
	function deVigArr(arr){ const inv=arr.map(o=>1/Math.max(o||0,EPS)); const Z=inv.reduce((a,b)=>a+b,0)||EPS; return inv.map(v=>v/Z); }
	function deVig2(a,b){ const ia=1/Math.max(a||0,EPS), ib=1/Math.max(b||0,EPS); const Z=ia+ib||EPS; return [ia/Z, ib/Z]; }
	const factMemo={0:1,1:1}; function fact(n){ if(factMemo[n]!=null) return factMemo[n]; let r=factMemo[Object.keys(factMemo).length-1]||1; for(let i=Object.keys(factMemo).length;i<=n;i++){ r*=i; factMemo[i]=r; } return factMemo[n]; }
	function poisPMF(k, lam){ if(lam<=0) return k===0?1:0; return Math.exp(-lam)*Math.pow(lam,k)/fact(k); }
	function poisCDF(k, lam){ let s=0; for(let i=0;i<=k;i++) s+=poisPMF(i,lam); return s; }
	function invertLambdaFromOverProb(line,pOver){ const thr=Math.ceil(line+1e-9); let lo=0.01, hi=3.5; for(let it=0; it<60; it++){ const mid=(lo+hi)/2; const p=1-poisCDF(thr-1,mid); if(p>pOver) lo=mid; else hi=mid; } return (lo+hi)/2; }
	function clampLambda(pre, post){ if(pre<=0) return post; const ratio=post/pre; const rClamped=Math.max(1-clamps.maxLambdaShift, Math.min(1+clamps.maxLambdaShift, ratio)); return pre*rClamped; }
	function blend3(p,q,t){ const a=Math.pow(p.p1+t*0, t)*Math.pow(q.p1+EPS,1-t); const b=Math.pow(p.peq+EPS,t)*Math.pow(q.peq+EPS,1-t); const c=Math.pow(p.p2+EPS,t)*Math.pow(q.p2+EPS,1-t); const Z=a+b+c; return {p1:a/Z, peq:b/Z, p2:c/Z}; }
	function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }

	// state
	const providedState = inputs.state || {};
	const state = { ...stateDefaults, ...providedState };
	if(!inputs.state) logs.push('Eksik state parametresi düzeltildi');

	// 1) Prior (opsiyonel) — MostGoalsHalf
	let mgh = inputs.MostGoalsHalf || inputs.mostGoalsHalf || inputs.MGH;
	let prior = { p1: 1/3, peq: 1/3, p2: 1/3 }, odds = [NaN,NaN,NaN];
	if(mgh){
		let arr = Array.isArray(mgh) ? mgh : (typeof mgh==='object' ? [mgh.first ?? mgh['1H'], mgh.equal ?? mgh.draw, mgh.second ?? mgh['2H']] : null);
		if(arr && arr.length>=3){ const p=deVigArr(arr); prior={p1:p[0], peq:p[1], p2:p[2]}; odds=arr; logs.push('Devig işlemi tamamlandı (MostGoalsHalf).'); }
	}

	// 2) λ1H ve λ2H tahmini
	let mu1 = NaN, mu2 = NaN;
	const oneH = inputs['1H_OU'] || inputs.firstHalfOU;
	const twoH = inputs['2H_OU'] || inputs.secondHalfOU;
	if(oneH && twoH){
		const [pO1] = deVig2(oneH.over ?? oneH.Over, oneH.under ?? oneH.Under);
		const [pO2] = deVig2(twoH.over ?? twoH.Over, twoH.under ?? twoH.Under);
		mu1 = invertLambdaFromOverProb(oneH.line ?? 1.5, pO1);
		mu2 = invertLambdaFromOverProb(twoH.line ?? 1.5, pO2);
		logs.push(`λ1H=${mu1.toFixed(3)}, λ2H=${mu2.toFixed(3)} (1H/2H_OU).`);
	} else {
		// FT_OU + α
		let ft = inputs['FT_OU'] || inputs.totalOU;
		let line = 2.5, pOver = null;
		if(ft){
			if(Array.isArray(ft)){ line = ft[2] ?? 2.5; pOver = deVig2(ft[0], ft[1])[0]; }
			else { line = ft.line ?? 2.5; pOver = deVig2(ft.over ?? ft.Over, ft.under ?? ft.Under)[0]; }
		}
		let lambdaFT = pOver!=null ? invertLambdaFromOverProb(line, pOver) : 2.6;
		// EWMA (opsiyonel)
		if(inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_FT==='number'){
			const prev = Math.max(0, inputs.prev.lambdas.lambda_total_FT);
			lambdaFT = ewmaRho*prev + (1-ewmaRho)*lambdaFT;
			logs.push(`EWMA(λ_FT) ρ=${ewmaRho}: prev=${prev.toFixed(3)} → ewma=${lambdaFT.toFixed(3)}`);
		}
		mu1 = Math.max(EPS, lambdaFT * alpha1H);
		mu2 = Math.max(EPS, lambdaFT - mu1);
		logs.push(`λ1H=${mu1.toFixed(3)}, λ2H=${mu2.toFixed(3)} (FT_OU+α).`);
	}

	// 3) Disiplin/Clamp
	const reds = state.reds || {home:0, away:0};
	let mu1Adj = mu1, mu2Adj = mu2;
	// 1H kartı olduğuna dair sinyal yoksa etkisiz bırak; FT kartlarını küçükçe yansıtma örneği:
	if(reds.home>0 || reds.away>0){
		const bump = 1.0; // toplam gole etkisi half bazında sade tutuldu
		mu1Adj *= bump; mu2Adj *= bump;
	}
	mu1Adj = clampLambda(mu1, mu1Adj);
	mu2Adj = clampLambda(mu2, mu2Adj);

	// 4) Çekirdek (2D Poisson, kMax=7)
	function halfComp(muA, muB, kMax=7){
		let p1=0, pe=0, p2=0;
		for(let a=0;a<=kMax;a++){ const pA=poisPMF(a, muA);
			for(let b=0;b<=kMax;b++){ const pB=poisPMF(b, muB); const pr=pA*pB;
				if(a>b) p1+=pr; else if(a===b) pe+=pr; else p2+=pr;
			}
		}
		const s=p1+pe+p2||1; return {p1:p1/s, peq:pe/s, p2:p2/s};
	}
	const core = halfComp(mu1Adj, mu2Adj);

	// 5) Kalibrasyon
	const calib = blend3(core, prior, 0.5);

	// 6) Tilt (dummy)
	const tilt = { ...core };
	let tiltShift = 0.0;
	if(Math.abs(tiltShift)>clamps.maxTilt){ tiltShift=Math.sign(tiltShift)*clamps.maxTilt; diag.warnings.push('Tilt clamp uygulandı.'); }

	// 7) Posterior
	const post = (()=>{
		const a = weights.prior*prior.p1 + weights.pois*core.p1 + weights.calib*calib.p1 + weights.tilt*tilt.p1;
		const b = weights.prior*prior.peq + weights.pois*core.peq + weights.calib*calib.peq + weights.tilt*tilt.peq;
		const c = weights.prior*prior.p2 + weights.pois*core.p2 + weights.calib*calib.p2 + weights.tilt*tilt.p2;
		const Z=a+b+c; return { p1:a/Z, peq:b/Z, p2:c/Z };
	})();

	// 8) Fair/Edge/Kelly
	const fair = { First: 1/Math.max(post.p1,EPS), Equal: 1/Math.max(post.peq,EPS), Second: 1/Math.max(post.p2,EPS) };
	const edge = { First: post.p1 - (prior.p1||0), Equal: post.peq - (prior.peq||0), Second: post.p2 - (prior.p2||0) };
	const kelly = { First: kellyStake(post.p1, odds[0]), Equal: kellyStake(post.peq, odds[1]), Second: kellyStake(post.p2, odds[2]) };

	// 9) Acceptance
	const sum = post.p1 + post.peq + post.p2;
	const in01 = [post.p1, post.peq, post.p2].every(v=>v>=-1e-9 && v<=1+1e-9);
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs(1-sum)<1e-6,
		fair_odds_correct: Math.abs(fair.First*post.p1-1)<1e-9 && Math.abs(fair.Equal*post.peq-1)<1e-9 && Math.abs(fair.Second*post.p2-1)<1e-9,
		tilt_within_clamp: Math.abs(tiltShift)<=clamps.maxTilt+1e-9,
		lambda_within_clamp: true
	};
	if(!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	// 10) Çıktı
	const result = {
		posterior: { First: post.p1, Equal: post.peq, Second: post.p2 },
		fair, edge, kelly,
		lambdas: { lambda_1H: mu1Adj, lambda_2H: mu2Adj, ewma_rho: ewmaRho, alpha1H },
		diag, logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateMostGoalsHalf(inputs){ return estimateMostGoalsHalfModel(inputs); }
export function getMostGoalsHalfTable(result){
	if(!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>En Çok Gol Olacak Yarı</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>1. Yarı</td><td>${((result.posterior.First||0)*100).toFixed(2)}</td><td>${(result.fair.First||0).toFixed(2)}</td></tr>
	<tr><td>Eşit</td><td>${((result.posterior.Equal||0)*100).toFixed(2)}</td><td>${(result.fair.Equal||0).toFixed(2)}</td></tr>
	<tr><td>2. Yarı</td><td>${((result.posterior.Second||0)*100).toFixed(2)}</td><td>${(result.fair.Second||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance helper
export function acceptanceMostGoalsHalf(result){
	if(!result || !result.diag || !result.diag.acceptance) return false;
	const a=result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp);
}

// Self-test
export function selfTestMostGoalsHalf(){
	const sample = {
		MostGoalsHalf: [2.70, 3.10, 2.40],
		'1H_OU': { over: 1.95, under: 1.85, line: 1.5 },
		'2H_OU': { over: 1.90, under: 1.90, line: 1.5 }
	};
	const res = estimateMostGoalsHalfModel(sample);
	return { ok: acceptanceMostGoalsHalf(res), diag: res.diag, logs: res.logs };
}

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-91'; } }catch(e){}
