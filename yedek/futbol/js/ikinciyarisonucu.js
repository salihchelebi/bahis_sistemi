// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: ikinciyarisonucu.js
// Konum: C:\codes\bahis\yedek\futbol\js\ikinciyarisonucu.js
// ikinciyarisonucu.js
// 2. Yarı Sonucu — Standart model

export const metaSecondHalfResult = {
	id: '2H_MS',
	name: '2. Yarı Sonucu',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\ikinciyarisonucu.js',
	description: 'FT_OU λ ve α ile 2H μ/ν; 2D Poisson → (1/X/2).',
	markets_required: [],
	markets_optional: ['MS','FT_OU']
};

export function estimateSecondHalfResultModel(inputs, paramsOverride = {}) {
	const EPS=1e-12;
	const alpha1H = paramsOverride.alpha1H ?? 0.45;

	function deVigArr(arr){ const inv=arr.map(o=>1/Math.max(o||0,EPS)); const Z=inv.reduce((a,b)=>a+b,0)||EPS; return inv.map(v=>v/Z); }
	const factMemo={0:1,1:1}; function fact(n){ if(factMemo[n]!=null) return factMemo[n]; let r=factMemo[Object.keys(factMemo).length-1]||1; for(let i=Object.keys(factMemo).length;i<=n;i++){ r*=i; factMemo[i]=r; } return factMemo[n]; }
	function poisPMF(k, lam){ if(lam<=0) return k===0?1:0; return Math.exp(-lam)*Math.pow(lam,k)/fact(k); }
	function outcomeSingles(mu,nu,kMax=10){ let pH=0,pD=0,pA=0; for(let h=0;h<=kMax;h++){ const pHk=poisPMF(h,mu); for(let a=0;a<=kMax;a++){ const pAk=poisPMF(a,nu); const pr=pHk*pAk; if(h>a) pH+=pr; else if(h===a) pD+=pr; else pA+=pr; }} const s=pH+pD+pA||1; return {pH:pH/s,pD:pD/s,pA:pA/s}; }
	function invertLambdaFromOverProb(line, pOver){ const thr=Math.ceil(line+1e-9); let lo=0.05, hi=6.5; for(let it=0; it<60; it++){ const mid=(lo+hi)/2; let c=0; for(let i=0;i<=thr-1;i++) c+=poisPMF(i,mid); const p=1-c; if(p>pOver) lo=mid; else hi=mid; } return (lo+hi)/2; }

	// FT λ ve MS payı
	let lambdaFT=2.60, line=2.5, pOver=null;
	const ft = inputs['FT_OU']||inputs.totalOU;
	if(ft){ if(Array.isArray(ft)){ line=ft[2]??2.5; const [pO]=deVigArr([ft[0],ft[1]]); pOver=pO; } else { line=ft.line??2.5; const [pO]=deVigArr([ft.over??ft.Over, ft.under??ft.Under]); pOver=pO; } lambdaFT=invertLambdaFromOverProb(line,pOver); }
	let s=0.5;
	const ms=inputs.MS||inputs.ms;
	if(ms){ const [pH,pD,pA]=Array.isArray(ms)?deVigArr(ms):deVigArr([ms['1']??ms.home, ms['X']??ms.draw, ms['2']??ms.away]); s=Math.min(0.9, Math.max(0.1, pH/(pH+pA||1))); }

	// 2H μ/ν
	const muFT = lambdaFT*s, nuFT=lambdaFT-muFT;
	const mu2 = Math.max(EPS, muFT*(1-alpha1H));
	const nu2 = Math.max(EPS, nuFT*(1-alpha1H));

	const singles = outcomeSingles(mu2, nu2, 10);
	const fair = { '1':1/Math.max(singles.pH,EPS), 'X':1/Math.max(singles.pD,EPS), '2':1/Math.max(singles.pA,EPS) };

	return {
		posterior: { H:singles.pH, D:singles.pD, A:singles.pA, line2H:1.5 },
		fair, edge:null, kelly:null,
		lambdas:{ mu_2H:mu2, nu_2H:nu2, alpha1H, lambda_total_FT:lambdaFT },
		diag:{ acceptance:{ posterior_values_in_0_1:[singles.pH,singles.pD,singles.pA].every(v=>v>=0&&v<=1) } },
		logs:[]
	};
}

// UI
export function calculateSecondHalfResult(inputs){ return estimateSecondHalfResultModel(inputs); }
export function getSecondHalfResultTable(result){
	if(!result||!result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>2. Yarı Sonucu</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>1</td><td>${(result.posterior.H*100).toFixed(2)}</td><td>${(result.fair['1']||0).toFixed(2)}</td></tr>
	<tr><td>X</td><td>${(result.posterior.D*100).toFixed(2)}</td><td>${(result.fair['X']||0).toFixed(2)}</td></tr>
	<tr><td>2</td><td>${(result.posterior.A*100).toFixed(2)}</td><td>${(result.fair['2']||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance
export function acceptanceSecondHalfResult(result){
	if(!result || !result.diag || !result.diag.acceptance) return false;
	const a=result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestSecondHalfResult(){
	const sample = {
		'2H_MS': [2.90, 2.10, 3.40],
		'2H_OU': { over: 1.95, under: 1.85, line: 1.5 },
		FT_OU: { over: 1.95, under: 1.85, line: 2.5 },
		state: { minute: 46, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:5 }
	};
	const res = estimateSecondHalfResultModel(sample);
	return { ok: acceptanceSecondHalfResult(res), diag: res.diag, logs: res.logs };
}
		// prior yoksa eşit etkide davranır
		const ce = -(priorSingles.pH*Math.log(core.pH+EPS)+priorSingles.pD*Math.log(core.pD+EPS)+priorSingles.pA*Math.log(core.pA+EPS));
		if(ce<best.ce) best={s,ce,mu,nu};
	}
	let mu2=best.mu, nu2=best.nu;

	// 4) Kart etkisi ve clamp (2. yarı üretimine etkiler)
	const reds = state.reds || {home:0, away:0};
	let muAdj=mu2, nuAdj=nu2;
	if(reds.home>0){ muAdj*=disc.redOffense; nuAdj*=disc.redOpponent; }
	if(reds.away>0){ nuAdj*=disc.redOffense; muAdj*=disc.redOpponent; }
	muAdj = clampLambda(mu2, muAdj);
	nuAdj = clampLambda(nu2, nuAdj);

	// 5) Çekirdek ve kalibrasyon
	const core2H = outcome(muAdj, nuAdj, 12);
	const calib2H = geom3(core2H, priorSingles, 0.5);

	// 6) Tilt (dummy)
	const tilt2H = { ...core2H }; let tiltShift=0.0;
	if(Math.abs(tiltShift)>clamps.maxTilt){ tiltShift=Math.sign(tiltShift)*clamps.maxTilt; diag.warnings.push('Tilt clamp uygulandı.'); }

	// 7) Posterior
	function mix(a,b,c,d){ const H=weights.prior*a.pH+weights.pois*b.pH+weights.calib*c.pH+weights.tilt*d.pH;
		const D=weights.prior*a.pD+weights.pois*b.pD+weights.calib*c.pD+weights.tilt*d.pD;
		const A=weights.prior*a.pA+weights.pois*b.pA+weights.calib*c.pA+weights.tilt*d.pA;
		const s=H+D+A; return {pH:H/s,pD:D/s,pA:A/s}; }
	const post = mix(priorSingles, core2H, calib2H, tilt2H);

	// 8) Fair/Edge/Kelly
	const fair = { '2Y1':1/Math.max(post.pH,EPS), '2YX':1/Math.max(post.pD,EPS), '2Y2':1/Math.max(post.pA,EPS) };
	const mkt = priorSingles;
	const edge = { '2Y1':post.pH-(mkt.pH||0), '2YX':post.pD-(mkt.pD||0), '2Y2':post.pA-(mkt.pA||0) };
	const kelly = { '2Y1':kellyStake(post.pH, odds[0]), '2YX':kellyStake(post.pD, odds[1]), '2Y2':kellyStake(post.pA, odds[2]) };

	// 9) Acceptance
	const sum=post.pH+post.pD+post.pA, in01=[post.pH,post.pD,post.pA].every(v=>v>=-1e-9&&v<=1+1e-9);
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs(1-sum)<1e-6,
		fair_odds_correct: Math.abs(fair['2Y1']*post.pH-1)<1e-9 && Math.abs(fair['2YX']*post.pD-1)<1e-9 && Math.abs(fair['2Y2']*post.pA-1)<1e-9,
		tilt_within_clamp: Math.abs(tiltShift)<=clamps.maxTilt+1e-9,
		lambda_within_clamp:
			Math.abs(muAdj-mu2)/Math.max(mu2,EPS) <= clamps.maxLambdaShift+1e-9 &&
			Math.abs(nuAdj-nu2)/Math.max(nu2,EPS) <= clamps.maxLambdaShift+1e-9
	};

	// 10) Çıktı
	const result = {
		posterior: { H:post.pH, D:post.pD, A:post.pA },
		fair, edge, kelly,
		lambdas: { mu_home_2H:muAdj, nu_away_2H:nuAdj, lambda_total_2H:muAdj+nuAdj, ewma_rho:ewmaRho, alpha1H },
		diag, logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateSecondHalfResult(inputs){ return estimateSecondHalfResultModel(inputs); }
export function getSecondHalfResultTable(result){
	if(!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>2. Yarı Sonucu</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>2Y 1</td><td>${((result.posterior.H||0)*100).toFixed(2)}</td><td>${(result.fair['2Y1']||0).toFixed(2)}</td></tr>
	<tr><td>2Y X</td><td>${((result.posterior.D||0)*100).toFixed(2)}</td><td>${(result.fair['2YX']||0).toFixed(2)}</td></tr>
	<tr><td>2Y 2</td><td>${((result.posterior.A||0)*100).toFixed(2)}</td><td>${(result.fair['2Y2']||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance
export function acceptanceSecondHalfResult(result){
	if(!result || !result.diag || !result.diag.acceptance) return false;
	const a=result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestSecondHalfResult(){
	const sample = {
		'2H_MS': [2.90, 2.10, 3.40],
		'2H_OU': { over: 1.95, under: 1.85, line: 1.5 },
		FT_OU: { over: 1.95, under: 1.85, line: 2.5 },
		state: { minute: 46, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:5 }
	};
	const res = estimateSecondHalfResultModel(sample);
	return { ok: acceptanceSecondHalfResult(res), diag: res.diag, logs: res.logs };
}
