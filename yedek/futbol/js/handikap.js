// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: handikap.js
// Konum: C:\codes\bahis\yedek\futbol\js\handikap.js
// handikap.js
// Handikaplı Maç Sonucu (HMS1/HMSX/HMS2) — Standart model

export const metaHandicap = {
	id: 'HMS',
	name: 'Handikaplı Maç Sonucu',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\handikap.js',
	description: 'HMS için 2D Poisson, MS+FT_OU’dan μ,ν (CE min), kart/clamp, kalibrasyon ve Kelly.',
	markets_required: [],
	markets_optional: ['HMS', 'MS', 'FT_OU']
};

export function estimateHandicapModel(inputs, paramsOverride = {}) {
	// config
	const weights = { prior: 0.25, pois: 0.35, calib: 0.20, tilt: 0.20, ...(paramsOverride.weights||{}) };
	const clamps = { maxTilt: 0.20, maxLambdaShift: 0.30, ...(paramsOverride.clamps||{}) };
	const ewmaRho = paramsOverride.ewmaRho ?? 0.82;
	const alpha1H = paramsOverride.alpha1H ?? 0.45;
	const stateDefaults = { minute: 0, score: {home:0,away:0}, reds: {home:0,away:0}, stoppage_expected_min: 5 };
	const disc = { redOffense: 0.70, redOpponent: 1.20, ...(paramsOverride.discipline||{}) };

	const logs = [];
	const diag = { warnings: [], notes: [], acceptance: {} };

	// helpers
	const EPS=1e-12;
	function deVigArr(arr){ const inv=arr.map(o=>1/Math.max(o||0,EPS)); const Z=inv.reduce((a,b)=>a+b,0)||EPS; return inv.map(v=>v/Z); }
	const factMemo = {0:1,1:1};
	function fact(n){ if(factMemo[n]!=null) return factMemo[n]; let r=factMemo[Object.keys(factMemo).length-1]||1; for(let i=Object.keys(factMemo).length;i<=n;i++){ r*=i; factMemo[i]=r; } return factMemo[n]; }
	function poisPMF(k, lam){ if(lam<=0) return k===0?1:0; return Math.exp(-lam)*Math.pow(lam,k)/fact(k); }
	function poisCDF(k, lam){ let s=0; for(let i=0;i<=k;i++) s+=poisPMF(i,lam); return s; }
	function invertLambdaFromOverProb(line, pOver){ const thr=Math.ceil(line+1e-9); let lo=0.05, hi=6.5; for(let it=0; it<60; it++){ const mid=(lo+hi)/2; const p=1 - poisCDF(thr-1, mid); if(p>pOver) lo=mid; else hi=mid; } return (lo+hi)/2; }
	function outcomeSingles(mu,nu,kMax=12){ let pH=0,pD=0,pA=0; for(let h=0;h<=kMax;h++){ const pHk=poisPMF(h,mu); for(let a=0;a<=kMax;a++){ const pAk=poisPMF(a,nu); const pr=pHk*pAk; if(h>a) pH+=pr; else if(h===a) pD+=pr; else pA+=pr; }} const s=pH+pD+pA||1; return {pH:pH/s,pD:pD/s,pA:pA/s}; }
	function CE3(p,q){ return -(p.pH*Math.log(q.pH+EPS)+p.pD*Math.log(q.pD+EPS)+p.pA*Math.log(q.pA+EPS)); }
	function geom3(p,q,t){ const rH=Math.pow(p.pH+EPS,t)*Math.pow(q.pH+EPS,1-t); const rD=Math.pow(p.pD+EPS,t)*Math.pow(q.pD+EPS,1-t); const rA=Math.pow(p.pA+EPS,t)*Math.pow(q.pA+EPS,1-t); const Z=rH+rD+rA; return {pH:rH/Z,pD:rD/Z,pA:rA/Z}; }
	function clampLambda(pre, post){ if(pre<=0) return post; const r=post/pre; const rc=Math.max(1-clamps.maxLambdaShift, Math.min(1+clamps.maxLambdaShift, r)); return pre*rc; }
	function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }
	function outcomeHMS(mu,nu,hcap,kMax=12){
		// HMS1: H−A > h, HMSX: H−A == h (tam sayı h), HMS2: H−A < h
		let P1=0,PX=0,P2=0; const tieVal=Math.round(hcap);
		for(let h=0;h<=kMax;h++){ const pHk=poisPMF(h,mu);
			for(let a=0;a<=kMax;a++){ const pAk=poisPMF(a,nu); const d=h-a; const pr=pHk*pAk;
				if(d > hcap) P1+=pr; else if(Math.abs(hcap - tieVal)<1e-9 && d===tieVal) PX+=pr; else if(d < hcap) P2+=pr;
			}
		}
		const s=P1+PX+P2 || 1; return {P1:P1/s, PX:PX/s, P2:P2/s};
	}

	// state
	const providedState = inputs.state || {};
	const state = { ...stateDefaults, ...providedState };

	// 1) HMS devig (opsiyonel) → priorHMS ve line
	let hcapLine = 0; let hmsOdds = inputs.HMS || inputs.hms;
	let priorHMS = {P1:1/3, PX:1/3, P2:1/3}, oddsHMS=[NaN,NaN,NaN];
	if(hmsOdds){
		if(Array.isArray(hmsOdds)){ oddsHMS=[hmsOdds[0],hmsOdds[1],hmsOdds[2]]; if(hmsOdds.length>3) hcapLine = hmsOdds[3]; }
		else if(typeof hmsOdds==='object'){ oddsHMS=[hmsOdds['1']??hmsOdds.HMS1, hmsOdds['X']??hmsOdds.HMSX, hmsOdds['2']??hmsOdds.HMS2]; hcapLine = hmsOdds.line ?? 0; }
		const p = deVigArr(oddsHMS);
		priorHMS = {P1:p[0], PX:p[1], P2:p[2]};
		logs.push('Devig işlemi tamamlandı (HMS).');
	}
	if(typeof inputs.hcap === 'number') hcapLine = inputs.hcap;

	// 2) FT_OU → λ_total_FT
	let ftOU = inputs['FT_OU'] || inputs.totalOU;
	let lambdaTotal = 2.60, line=2.5, pOver=null;
	if(ftOU){
		if(Array.isArray(ftOU)){ line=ftOU[2]??2.5; pOver=deVigArr([ftOU[0],ftOU[1]])[0]; }
		else { line=ftOU.line??2.5; pOver=deVigArr([ftOU.over ?? ftOU.Over, ftOU.under ?? ftOU.Under])[0]; }
		lambdaTotal = invertLambdaFromOverProb(line, pOver);
		logs.push(`λ_total_FT=${lambdaTotal.toFixed(3)} (line=${line}, P_over=${(pOver??NaN).toFixed(3)}).`);
	}
	// EWMA
	if(inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_FT==='number'){
		const prev = Math.max(0, inputs.prev.lambdas.lambda_total_FT);
		lambdaTotal = ewmaRho*prev + (1-ewmaRho)*lambdaTotal;
		logs.push(`EWMA(λ_total) ρ=${ewmaRho}: prev=${prev.toFixed(3)} → ewma=${lambdaTotal.toFixed(3)}`);
	}

	// 3) MS devig → priorSingles ve μ,ν (CE min)
	let msOdds = inputs.MS || inputs.ms;
	let msArr;
	if(Array.isArray(msOdds)) msArr=msOdds;
	else if(msOdds && typeof msOdds==='object') msArr=[msOdds['1']??msOdds.home, msOdds['X']??msOdds.draw, msOdds['2']??msOdds.away];
	if(!msArr){ msArr=[2.40,3.10,2.90]; diag.warnings.push('MS yok; varsayılan kullanıldı.'); }
	const [pH_mkt, pD_mkt, pA_mkt] = deVigArr(msArr);
	const priorSingles = {pH:pH_mkt, pD:pD_mkt, pA:pA_mkt};

	let best={s:0.5, ce:Infinity, mu:lambdaTotal*0.5, nu:lambdaTotal*0.5};
	for(let s=0.05; s<=0.95; s+=0.01){
		const mu=Math.max(EPS, lambdaTotal*s), nu=Math.max(EPS, lambdaTotal*(1-s));
		const core=outcomeSingles(mu,nu,12);
		const ce=CE3(priorSingles, core);
		if(ce<best.ce) best={s,ce,mu,nu};
	}
	let mu0=best.mu, nu0=best.nu;

	// 4) Kart etkisi ve clamp
	const reds = state.reds || {home:0, away:0};
	let muAdj=mu0, nuAdj=nu0;
	if(reds.home>0){ muAdj*=disc.redOffense; nuAdj*=disc.redOpponent; logs.push('Kırmızı kart: Ev 0.70, rakip 1.20.'); }
	if(reds.away>0){ nuAdj*=disc.redOffense; muAdj*=disc.redOpponent; logs.push('Kırmızı kart: Dep 0.70, rakip 1.20.'); }
	muAdj = clampLambda(mu0, muAdj);
	nuAdj = clampLambda(nu0, nuAdj);

	// 5) Çekirdek ve kalibrasyon
	const coreHMS = outcomeHMS(muAdj, nuAdj, hcapLine, 12);
	const calibHMS = (() => {
		// priorHMS → 3-yollu harman
		const p = {pH:priorHMS.P1, pD:priorHMS.PX, pA:priorHMS.P2};
		const c = geom3({pH:coreHMS.P1,pD:coreHMS.PX,pA:coreHMS.P2}, p, 0.5);
		return {P1:c.pH, PX:c.pD, P2:c.pA};
	})();

	// 6) Tilt (dummy)
	const tiltHMS = { ...coreHMS };
	let tiltShift = 0.0;
	if(Math.abs(tiltShift)>clamps.maxTilt){ tiltShift=Math.sign(tiltShift)*clamps.maxTilt; diag.warnings.push('Tilt clamp uygulandı.'); }

	// 7) Posterior
	const post = (() => {
		const a = weights.prior*priorHMS.P1 + weights.pois*coreHMS.P1 + weights.calib*calibHMS.P1 + weights.tilt*tiltHMS.P1;
		const b = weights.prior*priorHMS.PX + weights.pois*coreHMS.PX + weights.calib*calibHMS.PX + weights.tilt*tiltHMS.PX;
		const c = weights.prior*priorHMS.P2 + weights.pois*coreHMS.P2 + weights.calib*calibHMS.P2 + weights.tilt*tiltHMS.P2;
		const Z=a+b+c; return { P1:a/Z, PX:b/Z, P2:c/Z };
	})();

	// 8) Fair/Edge/Kelly
	const fair = { HMS1:1/Math.max(post.P1,EPS), HMSX:1/Math.max(post.PX,EPS), HMS2:1/Math.max(post.P2,EPS) };
	const mkt = priorHMS;
	const edge = { HMS1:post.P1 - (mkt.P1||0), HMSX:post.PX - (mkt.PX||0), HMS2:post.P2 - (mkt.P2||0) };
	const kelly = { HMS1:kellyStake(post.P1, oddsHMS[0]), HMSX:kellyStake(post.PX, oddsHMS[1]), HMS2:kellyStake(post.P2, oddsHMS[2]) };

	// 9) Acceptance
	const sum=post.P1+post.PX+post.P2, in01=[post.P1,post.PX,post.P2].every(v=>v>=-1e-9&&v<=1+1e-9);
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs(1-sum)<1e-6,
		fair_odds_correct: Math.abs(fair.HMS1*post.P1-1)<1e-9 && Math.abs(fair.HMSX*post.PX-1)<1e-9 && Math.abs(fair.HMS2*post.P2-1)<1e-9,
		tilt_within_clamp: Math.abs(tiltShift)<=clamps.maxTilt+1e-9,
		lambda_within_clamp:
			Math.abs(muAdj-mu0)/Math.max(mu0,EPS) <= clamps.maxLambdaShift+1e-9 &&
			Math.abs(nuAdj-nu0)/Math.max(nu0,EPS) <= clamps.maxLambdaShift+1e-9
	};

	// 10) Çıktı
	const result = {
		posterior: { HMS1:post.P1, HMSX:post.PX, HMS2:post.P2, line:hcapLine },
		fair, edge, kelly,
		lambdas: { mu_home_FT:muAdj, nu_away_FT:nuAdj, lambda_total_FT:lambdaTotal, ewma_rho:ewmaRho, alpha1H },
		diag, logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateHandicap(inputs){ return estimateHandicapModel(inputs); }
export function getHandicapTable(result){
	if(!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const line = result.posterior.line ?? 0;
	return `<table class='firsat-table'><caption>Handikaplı Maç Sonucu (h=${line})</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>HMS1</td><td>${((result.posterior.HMS1||0)*100).toFixed(2)}</td><td>${(result.fair.HMS1||0).toFixed(2)}</td></tr>
	<tr><td>HMSX</td><td>${((result.posterior.HMSX||0)*100).toFixed(2)}</td><td>${(result.fair.HMSX||0).toFixed(2)}</td></tr>
	<tr><td>HMS2</td><td>${((result.posterior.HMS2||0)*100).toFixed(2)}</td><td>${(result.fair.HMS2||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance
export function acceptanceHandicap(result){
	if(!result || !result.diag || !result.diag.acceptance) return false;
	const a=result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestHandicap(){
	const sample = {
		HMS: { '1':2.20, 'X':3.40, '2':3.10, line: -0.5 },
		MS: [2.40,3.10,2.90],
		FT_OU: { over:1.95, under:1.85, line:2.5 },
		state: { minute: 15, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:5 }
	};
	const res = estimateHandicapModel(sample);
	return { ok: acceptanceHandicap(res), diag: res.diag, logs: res.logs };
}

// Handikap — Basit devig (H / 2, çizgi ile)

export const metaHandicap = {
	id: 'HCap',
	name: 'Handikap',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\handikap.js',
	description: 'Handikap pazarında oranlardan devig ile olasılık ve fair hesaplar.',
	markets_required: ['Handicap'],
	markets_optional: []
};

export function estimateHandicapModel(inputs){
	const EPS=1e-12;
	function deVigPair(h,a){ const ih=1/Math.max(h||0,EPS), ia=1/Math.max(a||0,EPS); const Z=ih+ia||EPS; return {pH:ih/Z, pA:ia/Z}; }
	let hc = inputs.Handicap || inputs.handicap;
	let line=0, hOdd, aOdd;
	if(Array.isArray(hc)){ hOdd=hc[0]; aOdd=hc[1]; line=hc[2]??0; }
	else if(hc && typeof hc==='object'){ hOdd=hc.home??hc.H; aOdd=hc.away??hc.A; line=hc.line??0; }
	else { hOdd=1.90; aOdd=1.90; }
	const p = deVigPair(hOdd,aOdd);
	const fair = { H:1/Math.max(p.pH,EPS), A:1/Math.max(p.pA,EPS) };
	return { posterior:{ H:p.pH, A:p.pA, line }, fair, edge:null, kelly:null, diag:{}, logs:[] };
}

// UI
export function calculateHandicap(inputs){ return estimateHandicapModel(inputs); }
export function getHandicapTable(result){
	if(!result||!result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Handikap (line=${result.posterior.line})</caption><thead><tr><th>Taraf</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>H</td><td>${(result.posterior.H*100).toFixed(2)}</td><td>${(result.fair.H||0).toFixed(2)}</td></tr>
	<tr><td>2</td><td>${(result.posterior.A*100).toFixed(2)}</td><td>${(result.fair.A||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}
