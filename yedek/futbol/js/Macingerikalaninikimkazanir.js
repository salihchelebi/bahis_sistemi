// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: Macingerikalaninikimkazanir.js
// Konum: C:\codes\bahis\yedek\futbol\js\Macingerikalaninikimkazanir.js
// Macingerikalaninikimkazanir.js
// Maçın geri kalanını kim kazanır (MS1, MSX, MS2)
// Bilimsel etki puanları ve kaynak bahisler

export function estimateRestOfMatchWinnerModel(inputs, paramsOverride = {}) {
	const logs = [];
	// Bilimsel etki puanları ve kaynak bahisler
	const EffectWeights = [
		{ name: 'Maç Sonucu', percent: 30 },
		{ name: 'Çifte Şans', percent: 10 },
		{ name: 'Handikaplı Maç Sonucu (1:0)', percent: 5 },
		{ name: 'Handikaplı Maç Sonucu (0:1)', percent: 5 },
		{ name: 'Handikaplı Maç Sonucu (0:2)', percent: 2 },
		{ name: 'İlk Yarı/Maç Sonucu', percent: 5 },
		{ name: 'Maç Sonucu ve 1,5 Alt/Üst', percent: 4 },
		{ name: 'Maç Sonucu ve 2,5 Alt/Üst', percent: 4 },
		{ name: 'Maç Sonucu ve 3,5 Alt/Üst', percent: 2 },
		{ name: 'Maç Sonucu ve 4,5 Alt/Üst', percent: 2 },
		{ name: 'Maç Sonucu ve Karşılıklı Gol', percent: 2 },
		{ name: 'Hangi Takım Kaç Farkla Kazanır?', percent: 2 },
		{ name: 'İlk Yarı / Maç Skoru', percent: 2 },
		{ name: 'Yarı Alt/Üst', percent: 2 },
		{ name: 'İki Yarı da 1,5 Alt', percent: 1 },
		{ name: 'İki Yarı da 1,5 Üst', percent: 1 },
		{ name: 'Karşılıklı Gol', percent: 2 },
		{ name: 'Yarı Karşılıklı Gol', percent: 1 },
		{ name: 'İlk Golü Hangi Takım Atar?', percent: 1 },
		{ name: 'Ev Sahibi Hangi Yarıda Daha Çok Gol Atar?', percent: 1 },
		{ name: 'Deplasman Hangi Yarıda Daha Çok Gol Atar?', percent: 1 },
		{ name: 'Korner/Kart', percent: 1 },
		{ name: 'Toplam Korner Aralığı', percent: 1 },
		{ name: 'Yarı Korner Aralığı', percent: 1 },
		{ name: 'En Çok Korner', percent: 1 },
		{ name: 'Yarı En Çok Korner', percent: 1 },
		{ name: 'İlk Korner', percent: 1 },
		{ name: 'Korner Tek/Çift', percent: 1 },
		{ name: 'Yarı Sonucu', percent: 2 },
		{ name: 'Yarı Çifte Şans', percent: 2 },
		{ name: '1.Y Sonucu ve 1.Y 1,5 Alt/Üst', percent: 1 },
		{ name: 'Yarı Sonucu ve 1. Yarı Karşılıklı Gol', percent: 1 },
		{ name: 'Ev Sahibi Her İki Yarıyı da Kazanır', percent: 1 },
		{ name: 'Deplasman Her İki Yarıyı da Kazanır', percent: 1 },
		{ name: 'Maç Sonucu Alt/Üst', percent: 2 },
		{ name: '2,5 Alt/Üst ve Karşılıklı Gol', percent: 1 },
		{ name: 'Taraf Alt/Üst', percent: 1 },
		{ name: 'Toplam Gol Aralığı', percent: 1 },
		{ name: 'En Çok Gol Olacak Yarı', percent: 1 },
		{ name: 'Tek/Çift', percent: 1 },
		{ name: 'Yarı Tek/Çift', percent: 1 }
	];

	// Basit model: MS1, MSX, MS2 için olasılıklar
	// Girdi: inputs = { Rest_MS: [MS1_Odds, MSX_Odds, MS2_Odds] }
	function deVig(odds) {
		const r = odds.map(o => 1 / o);
		const Z = r.reduce((a, b) => a + b, 0);
		return r.map(v => v / Z);
	}
	const out = {};
	if (inputs.Rest_MS) {
		const probs = deVig(inputs.Rest_MS);
		out.P_MS1 = probs[0];
		out.P_MSX = probs[1];
		out.P_MS2 = probs[2];
	}
	logs.push('Model başarıyla çalıştı.');
	return { ...out, EffectWeights, effectWeights: EffectWeights, logs };
}

// Maçın Geri Kalanını Kim Kazanır? (Rest-of-Match WDW) — Standart model

export const metaROM = {
	id: 'ROM_WDW',
	name: 'Maçın Geri Kalanını Kim Kazanır?',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\Macingerikalaninikimkazanir.js',
	description: 'Kalan süreye göre H/D/A olasılıkları; MS+FT_OU’dan μ,ν; kalan süre payı ile λ_rem; kalibrasyon ve Kelly.',
	markets_required: [],
	markets_optional: ['ROM_WDW', 'MS', 'FT_OU']
};

export function estimateROMModel(inputs, paramsOverride = {}) {
	// config
	const weights = { prior:0.25, pois:0.35, calib:0.20, tilt:0.20, ...(paramsOverride.weights||{}) };
	const clamps = { maxTilt:0.20, maxLambdaShift:0.30, ...(paramsOverride.clamps||{}) };
	const ewmaRho = paramsOverride.ewmaRho ?? 0.82;
	const stateDefaults = { minute:0, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:5 };
	const disc = { redOffense:0.70, redOpponent:1.20, ...(paramsOverride.discipline||{}) };

	const logs=[]; const diag={warnings:[], notes:[], acceptance:{}};
	const EPS=1e-12;

	// helpers
	function deVigArr(arr){ const inv=arr.map(o=>1/Math.max(o||0,EPS)); const Z=inv.reduce((a,b)=>a+b,0)||EPS; return inv.map(v=>v/Z); }
	const factMemo={0:1,1:1}; function fact(n){ if(factMemo[n]!=null) return factMemo[n]; let r=factMemo[Object.keys(factMemo).length-1]||1; for(let i=Object.keys(factMemo).length;i<=n;i++){ r*=i; factMemo[i]=r; } return factMemo[n]; }
	function poisPMF(k, lam){ if(lam<=0) return k===0?1:0; return Math.exp(-lam)*Math.pow(lam,k)/fact(k); }
	function invertLambdaFromOverProb(line, pOver){ const thr=Math.ceil(line+1e-9); let lo=0.05, hi=6.5; for(let it=0; it<60; it++){ const mid=(lo+hi)/2; const p=1-(()=>{let s=0; for(let i=0;i<=thr-1;i++) s+=poisPMF(i,mid); return s; })(); if(p>pOver) lo=mid; else hi=mid; } return (lo+hi)/2; }
	function outcomeFromLambdas(mu, nu, kMax=10){ let pH=0,pD=0,pA=0; for(let h=0;h<=kMax;h++){ const pHk=poisPMF(h,mu); for(let a=0;a<=kMax;a++){ const pAk=poisPMF(a,nu); const pr=pHk*pAk; if(h>a) pH+=pr; else if(h===a) pD+=pr; else pA+=pr; }} const s=pH+pD+pA||1; return {pH:pH/s, pD:pD/s, pA:pA/s}; }
	function crossEntropy(p,q){ return -(p.pH*Math.log(q.pH+EPS)+p.pD*Math.log(q.pD+EPS)+p.pA*Math.log(q.pA+EPS)); }
	function geometricBlend(p,q,t){ const rH=Math.pow(p.pH+EPS,t)*Math.pow(q.pH+EPS,1-t); const rD=Math.pow(p.pD+EPS,t)*Math.pow(q.pD+EPS,1-t); const rA=Math.pow(p.pA+EPS,t)*Math.pow(q.pA+EPS,1-t); const Z=rH+rD+rA; return {pH:rH/Z, pD:rD/Z, pA:rA/Z}; }
	function clampLambda(pre, post){ if(pre<=0) return post; const ratio=post/pre; const rClamped=Math.max(1-clamps.maxLambdaShift, Math.min(1+clamps.maxLambdaShift, ratio)); return pre*rClamped; }
	function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }

	// state
	const providedState=inputs.state||{};
	const state={...stateDefaults, ...providedState};
	const minute = Math.max(0, Math.min(120, state.minute||0));
	const tTotal = 90 + (state.stoppage_expected_min||5);
	const tRemain = Math.max(0, tTotal - minute);
	const share = Math.max(0, Math.min(1, tRemain / 90));
	logs.push(`Kalan süre ~ ${tRemain.toFixed(1)} dk (pay=${share.toFixed(3)}).`);

	// 1) Prior (opsiyonel) — ROM_WDW
	let romOdds = inputs.ROM_WDW || inputs.rom || inputs.RemainingWDW || inputs.Macingerikalaninikimkazanir;
	let priorSingles = {pH:1/3,pD:1/3,pA:1/3}, odds=[NaN,NaN,NaN];
	if(romOdds){
		let arr = Array.isArray(romOdds) ? romOdds : (typeof romOdds==='object'? [romOdds.home ?? romOdds['1'], romOdds.draw ?? romOdds['X'], romOdds.away ?? romOdds['2']] : null);
		if(arr && arr.length>=3){ const p=deVigArr(arr); priorSingles={pH:p[0], pD:p[1], pA:p[2]}; odds=arr; logs.push('Devig işlemi tamamlandı (ROM_WDW).'); }
	}

	// 2) FT_OU → λ_total_FT
	let ftOU = inputs['FT_OU'] || inputs.totalOU;
	let lambdaTotal = 2.60, line=2.5, overProb=null;
	if(ftOU){
		if(Array.isArray(ftOU)){ line=ftOU[2]??2.5; overProb=deVigArr([ftOU[0],ftOU[1]])[0]; }
		else { line=ftOU.line??2.5; overProb=deVigArr([ftOU.over ?? ftOU.Over, ftOU.under ?? ftOU.Under])[0]; }
		lambdaTotal = invertLambdaFromOverProb(line, overProb);
		logs.push(`λ_total_FT=${lambdaTotal.toFixed(3)} (line=${line}, P_over=${(overProb??NaN).toFixed(3)}).`);
	}
	if(inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_FT==='number'){
		const prev = Math.max(0, inputs.prev.lambdas.lambda_total_FT);
		lambdaTotal = ewmaRho*prev + (1-ewmaRho)*lambdaTotal;
		logs.push(`EWMA(λ_total_FT) ρ=${ewmaRho}: prev=${prev.toFixed(3)} → ewma=${lambdaTotal.toFixed(3)}`);
	}

	// 3) MS devig → priorMS, ardından μ,ν (CE min)
	let msOdds = inputs.MS || inputs.ms;
	let msArr;
	if(Array.isArray(msOdds)) msArr = msOdds;
	else if(msOdds && typeof msOdds==='object') msArr = [msOdds['1'] ?? msOdds.home, msOdds['X'] ?? msOdds.draw, msOdds['2'] ?? msOdds.away];
	if(!msArr){ msArr=[2.40,3.10,2.90]; diag.warnings.push('MS yok; varsayılan kullanıldı.'); }
	const [pH_mkt, pD_mkt, pA_mkt] = deVigArr(msArr);
	const priorMS = { pH:pH_mkt, pD:pD_mkt, pA:pA_mkt };
	// CE min ile λ bölüşümü
	let best = {s:0.5, ce:Infinity, mu:lambdaTotal*0.5, nu:lambdaTotal*0.5};
	for(let s=0.05; s<=0.95; s+=0.01){
		const mu = Math.max(EPS, lambdaTotal*s), nu = Math.max(EPS, lambdaTotal*(1-s));
		const coreFT = outcomeFromLambdas(mu,nu,12);
		const ce = crossEntropy(priorMS, coreFT);
		if(ce<best.ce) best={s,ce,mu,nu};
	}
	let muFT = best.mu, nuFT = best.nu;

	// 4) Kalan süre λ’ları ve kart etkileri + clamp
	let muRem = muFT * share, nuRem = nuFT * share;
	const reds = state.reds || {home:0, away:0};
	if(reds.home>0){ muRem *= disc.redOffense; nuRem *= disc.redOpponent; }
	if(reds.away>0){ nuRem *= disc.redOffense; muRem *= disc.redOpponent; }
	muRem = clampLambda(muFT*share, muRem);
	nuRem = clampLambda(nuFT*share, nuRem);

	// 5) Çekirdek (kalan maç) ve kalibrasyon
	const coreRem = outcomeFromLambdas(muRem, nuRem, 10);
	const calibRem = geometricBlend(coreRem, priorSingles, 0.5);

	// 6) Tilt (dummy)
	const tiltRem = { ...coreRem }; let tiltShift=0.0;
	if(Math.abs(tiltShift)>clamps.maxTilt){ tiltShift=Math.sign(tiltShift)*clamps.maxTilt; diag.warnings.push('Tilt clamp uygulandı.'); }

	// 7) Posterior
	function mix(a,b,c,d){ const H=weights.prior*a.pH+weights.pois*b.pH+weights.calib*c.pH+weights.tilt*d.pH;
		const D=weights.prior*a.pD+weights.pois*b.pD+weights.calib*c.pD+weights.tilt*d.pD;
		const A=weights.prior*a.pA+weights.pois*b.pA+weights.calib*c.pA+weights.tilt*d.pA; const s=H+D+A; return {pH:H/s,pD:D/s,pA:A/s}; }
	const post = mix(priorSingles, coreRem, calibRem, tiltRem);

	// 8) Fair/Edge/Kelly
	const fair = { H:1/Math.max(post.pH,EPS), D:1/Math.max(post.pD,EPS), A:1/Math.max(post.pA,EPS) };
	const edge = { H:post.pH-(priorSingles.pH||0), D:post.pD-(priorSingles.pD||0), A:post.pA-(priorSingles.pA||0) };
	const kelly = { H:kellyStake(post.pH, odds[0]), D:kellyStake(post.pD, odds[1]), A:kellyStake(post.pA, odds[2]) };

	// 9) Acceptance
	const sum=post.pH+post.pD+post.pA, in01=[post.pH,post.pD,post.pA].every(v=>v>=-1e-9&&v<=1+1e-9);
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs(1-sum)<1e-6,
		fair_odds_correct: Math.abs(fair.H*post.pH-1)<1e-9 && Math.abs(fair.D*post.pD-1)<1e-9 && Math.abs(fair.A*post.pA-1)<1e-9,
		tilt_within_clamp: Math.abs(tiltShift)<=clamps.maxTilt+1e-9,
		lambda_within_clamp: true
	};
	if(!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	// 10) Çıktı
	const result = {
		posterior: { H_Rem: post.pH, D_Rem: post.pD, A_Rem: post.pA, share },
		fair, edge, kelly,
		lambdas: { mu_home_FT: muFT, nu_away_FT: nuFT, mu_home_rem: muRem, nu_away_rem: nuRem, ewma_rho: ewmaRho },
		diag, logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// Maçın Geri Kalanını Kim Kazanır — Basit kalan-zaman modeli

export const metaRemainingWinner = {
	id: 'RemainingWinner',
	name: 'Maçın Geri Kalanı',
	version: '1.0.0'
};

export function estimateRemainingWinnerModel(inputs, paramsOverride = {}) {
	const EPS=1e-12;
	function deVig3(arr){const inv=arr.map(o=>1/Math.max(o||0,EPS)),Z=inv.reduce((a,b)=>a+b,0)||EPS;return inv.map(v=>v/Z);}
	const fact={0:1,1:1};const F=n=>fact[n]??(fact[n]=n*F(n-1));const pmf=(k,l)=>l<=0?(k===0?1:0):Math.exp(-l)*Math.pow(l,k)/F(k);
	function invLam(line,pO){const t=Math.ceil(line+1e-9);let lo=0.05,hi=6.5;for(let i=0;i<60;i++){const m=(lo+hi)/2;let c=0;for(let k=0;k<=t-1;k++)c+=pmf(k,m);const p=1-c;(p>pO)?lo=m:hi=m;}return(lo+hi)/2;}
	function singles(mu,nu,K=10){let h=0,d=0,a=0;for(let i=0;i<=K;i++){const pH=pmf(i,mu);for(let j=0;j<=K;j++){const pA=pmf(j,nu),p=pH*pA;(i>j)?h+=p:(i===j)?d+=p:a+=p;}}const S=h+d+a||1;return{pH:h/S,pD:d/S,pA:a/S};}

	const minute=Math.max(0,Math.min(90,inputs?.state?.minute??0)), remainFrac=Math.max(0,(90-minute)/90);
	let lamFT=2.6, ft=inputs.FT_OU||inputs.totalOU, line=2.5,pOver=null;
	if(ft){ if(Array.isArray(ft)){line=ft[2]??2.5; pOver=deVig3([ft[0],ft[1],1])[0];} else {line=ft.line??2.5; pOver=deVig3([ft.over??ft.Over,ft.under??ft.Under,1])[0];} lamFT=invLam(line,pOver); }
	let ms=inputs.MS||inputs.ms, arr; if(Array.isArray(ms))arr=ms; else if(ms&&typeof ms==='object') arr=[ms['1']??ms.home,ms['X']??ms.draw,ms['2']??ms.away];
	const [pH,pD,pA]=arr?deVig3(arr):[1/3,1/3,1/3], share=Math.min(0.9,Math.max(0.1,pH/(pH+pA||1)));
	const lamRem=Math.max(EPS,lamFT*remainFrac), mu=Math.max(EPS,lamRem*share), nu=Math.max(EPS,lamRem-mu);
	const s=singles(mu,nu);
	const fair={'1':1/Math.max(s.pH,EPS),'X':1/Math.max(s.pD,EPS),'2':1/Math.max(s.pA,EPS)};
	return {posterior:{H:s.pH,D:s.pD,A:s.pA,remainFrac},fair,edge:null,kelly:null,lambdas:{mu_rem:mu,nu_rem:nu,lambda_rem:lamRem},diag:{acceptance:{posterior_values_in_0_1:[s.pH,s.pD,s.pA].every(v=>v>=0&&v<=1)}}};
}

export const calculateRemainingWinner=estimateRemainingWinnerModel;
export function getRemainingWinnerTable(r){ if(!r||!r.posterior) return '<b>Veri yok</b>'; return `<table class='firsat-table'><caption>Geri Kalanı Kim Kazanır</caption><thead><tr><th>Seçenek</th><th>%</th><th>Fair</th></tr></thead><tbody><tr><td>1</td><td>${(r.posterior.H*100).toFixed(2)}</td><td>${r.fair['1'].toFixed(2)}</td></tr><tr><td>X</td><td>${(r.posterior.D*100).toFixed(2)}</td><td>${r.fair['X'].toFixed(2)}</td></tr><tr><td>2</td><td>${(r.posterior.A*100).toFixed(2)}</td><td>${r.fair['2'].toFixed(2)}</td></tr></tbody></table>`; }

// UI
export function calculateROM(inputs){ return estimateROMModel(inputs); }
export function getROMTable(result){
	if(!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Maçın Geri Kalanı — Kim Kazanır?</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>Ev (kalan)</td><td>${((result.posterior.H_Rem||0)*100).toFixed(2)}</td><td>${(result.fair.H||0).toFixed(2)}</td></tr>
	<tr><td>Berabere (kalan)</td><td>${((result.posterior.D_Rem||0)*100).toFixed(2)}</td><td>${(result.fair.D||0).toFixed(2)}</td></tr>
	<tr><td>Dep (kalan)</td><td>${((result.posterior.A_Rem||0)*100).toFixed(2)}</td><td>${(result.fair.A||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}
export function calculateRemainingWinner(inputs){ return estimateRemainingWinnerModel(inputs); }
export function getRemainingWinnerTable(result){
	if(!result||!result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Maçın Geri Kalanını Kim Kazanır</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>1</td><td>${(result.posterior.H*100).toFixed(2)}</td><td>${(result.fair['1']||0).toFixed(2)}</td></tr>
	<tr><td>X</td><td>${(result.posterior.D*100).toFixed(2)}</td><td>${(result.fair['X']||0).toFixed(2)}</td></tr>
	<tr><td>2</td><td>${(result.posterior.A*100).toFixed(2)}</td><td>${(result.fair['2']||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance
export function acceptanceROM(result){
	if(!result || !result.diag || !result.diag.acceptance) return false;
	const a=result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp);
}

// Self-test
export function selfTestROM(){
	const sample = {
		MS: [2.40, 3.10, 2.90],
		FT_OU: { over: 1.95, under: 1.85, line: 2.5 },
		ROM_WDW: [2.40, 2.80, 2.90],
		state: { minute: 60, score:{home:0, away:0}, reds:{home:0, away:0}, stoppage_expected_min: 5 }
	};
	const res = estimateROMModel(sample);
	return { ok: acceptanceROM(res), diag: res.diag, logs: res.logs };
}
	<tr><td>2</td><td>${(result.posterior.A*100).toFixed(2)}</td><td>${(result.fair['2']||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance
export function acceptanceROM(result){
	if(!result || !result.diag || !result.diag.acceptance) return false;
	const a=result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp);
}

// Self-test
export function selfTestROM(){
	const sample = {
		MS: [2.40, 3.10, 2.90],
		FT_OU: { over: 1.95, under: 1.85, line: 2.5 },
		ROM_WDW: [2.40, 2.80, 2.90],
		state: { minute: 60, score:{home:0, away:0}, reds:{home:0, away:0}, stoppage_expected_min: 5 }
	};
	const res = estimateROMModel(sample);
	return { ok: acceptanceROM(res), diag: res.diag, logs: res.logs };
}
