// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: macsonucu.js
// Konum: C:\codes\bahis\yedek\futbol\js\macsonucu.js
// macsonucu.js
// Maç Sonucu (FT) — Standart model (MS + FT_OU ile μ/ν çözümü)

export const metaMatchResult={id:'MS',name:'Maç Sonucu',version:'1.0.0'};

export function estimateMatchResultModel(inputs,paramsOverride={}){
	const EPS=1e-12,weights={prior:0.35,pois:0.45,calib:0.10,tilt:0.10,...(paramsOverride.weights||{})};
	function deVig3(arr){const inv=arr.map(o=>1/Math.max(o||0,EPS)),Z=inv.reduce((a,b)=>a+b,0)||EPS;return inv.map(v=>v/Z);}
	const fact={0:1,1:1};const F=n=>fact[n]??(fact[n]=n*F(n-1));const pmf=(k,l)=>l<=0?(k===0?1:0):Math.exp(-l)*Math.pow(l,k)/F(k);
	function singles(mu,nu,K=12){let h=0,d=0,a=0;for(let i=0;i<=K;i++){const pH=pmf(i,mu);for(let j=0;j<=K;j++){const pA=pmf(j,nu),p=pH*pA;(i>j)?h+=p:(i===j)?d+=p:a+=p;}}const S=h+d+a||1;return{pH:h/S,pD:d/S,pA:a/S};}
	function invLam(line,pO){const t=Math.ceil(line+1e-9);let lo=0.05,hi=6.5;for(let k=0;k<60;k++){const m=(lo+hi)/2;let c=0;for(let i=0;i<=t-1;i++)c+=pmf(i,m);const p=1-c;(p>pO)?lo=m:hi=m;}return (lo+hi)/2;}
	function CE(p,q){return -(p.pH*Math.log(q.pH+EPS)+p.pD*Math.log(q.pD+EPS)+p.pA*Math.log(q.pA+EPS));}

	let ms=inputs.MS||inputs.ms, arr;
	if(Array.isArray(ms))arr=ms; else if(ms&&typeof ms==='object') arr=[ms['1']??ms.home, ms['X']??ms.draw, ms['2']??ms.away];
	if(!arr){arr=[2.40,3.10,2.90];}
	const [pH,pD,pA]=deVig3(arr); const prior={pH,pD,pA};

	let ft=inputs.FT_OU||inputs.totalOU, line=2.5,pOver=null;
	if(ft){ if(Array.isArray(ft)){line=ft[2]??2.5; pOver=deVig3([ft[0],ft[1],1])[0];} else {line=ft.line??2.5; pOver=deVig3([ft.over??ft.Over,ft.under??ft.Under,1])[0];}}
	const lam=pOver!=null?invLam(line,pOver):2.6;

	let best={ce:Infinity,mu:lam*0.5,nu:lam*0.5};
	for(let s=0.05;s<=0.95;s+=0.01){const mu=Math.max(EPS,lam*s),nu=Math.max(EPS,lam*(1-s)); const core=singles(mu,nu); const ce=CE(prior,core); if(ce<best.ce) best={ce,mu,nu};}
	const core=singles(best.mu,best.nu), calib={...core};
	const H=weights.prior*prior.pH+weights.pois*core.pH+weights.calib*calib.pH;
	const D=weights.prior*prior.pD+weights.pois*core.pD+weights.calib*calib.pD;
	const A=weights.prior*prior.pA+weights.pois*core.pA+weights.calib*calib.pA;
	const S=H+D+A; const post={pH:H/S,pD:D/S,pA:A/S};
	const fair={'1':1/Math.max(post.pH,EPS),'X':1/Math.max(post.pD,EPS),'2':1/Math.max(post.pA,EPS)};
	return {posterior:{H:post.pH,D:post.pD,A:post.pA},fair,edge:{'1':post.pH-prior.pH,'X':post.pD-prior.pD,'2':post.pA-prior.pA},kelly:{'1':0,'X':0,'2':0},lambdas:{mu_home_FT:best.mu,nu_away_FT:best.nu,lambda_total_FT:lam},diag:{acceptance:{posterior_values_in_0_1:[post.pH,post.pD,post.pA].every(v=>v>=0&&v<=1),sum_posterior_equals_1_for_multiway:Math.abs(1-(post.pH+post.pD+post.pA))<1e-6,fair_odds_correct:Math.abs(fair['1']*post.pH-1)<1e-9&&Math.abs(fair['X']*post.pD-1)<1e-9&&Math.abs(fair['2']*post.pA-1)<1e-9}}};
}

export const calculateMatchResult=estimateMatchResultModel;
export function getMatchResultTable(r){ if(!r||!r.posterior) return '<b>Veri yok</b>'; return `<table class='firsat-table'><caption>Maç Sonucu</caption><thead><tr><th>Seçenek</th><th>%</th><th>Fair</th></tr></thead><tbody><tr><td>MS1</td><td>${(r.posterior.H*100).toFixed(2)}</td><td>${r.fair['1'].toFixed(2)}</td></tr><tr><td>MSX</td><td>${(r.posterior.D*100).toFixed(2)}</td><td>${r.fair['X'].toFixed(2)}</td></tr><tr><td>MS2</td><td>${(r.posterior.A*100).toFixed(2)}</td><td>${r.fair['2'].toFixed(2)}</td></tr></tbody></table>`; }
	const [pH_mkt,pD_mkt,pA_mkt] = deVigArr(arr);
	const priorSingles = {pH:pH_mkt,pD:pD_mkt,pA:pA_mkt};

	// 2) FT_OU → λ_total
	let ft = inputs['FT_OU'] || inputs.totalOU;
	let line=2.5, pOver=null;
	if(ft){ if(Array.isArray(ft)){ line=ft[2]??2.5; const [pO]=deVigArr([ft[0],ft[1]]); pOver=pO; } else { line=ft.line??2.5; const [pO]=deVigArr([ft.over??ft.Over, ft.under??ft.Under]); pOver=pO; } }
	let lambdaTotal = pOver!=null ? invertLambdaFromOverProb(line, pOver) : 2.60;

	// 3) μ/ν CE-min bölüşümü
	let best={s:0.5, ce:Infinity, mu:lambdaTotal*0.5, nu:lambdaTotal*0.5};
	for(let s=0.05; s<=0.95; s+=0.01){
		const mu=Math.max(EPS, lambdaTotal*s), nu=Math.max(EPS, lambdaTotal*(1-s));
		const core=outcomeSingles(mu,nu,12);
		const ce=CE3(priorSingles, core);
		if(ce<best.ce) best={s,ce,mu,nu};
	}
	let mu=best.mu, nu=best.nu;

	// 4) Çekirdek/kalibrasyon/posterior
	const core = outcomeSingles(mu,nu,12);
	const calib = { ...core }; // basit
	const post = (()=>{ const h=weights.prior*priorSingles.pH+weights.pois*core.pH+weights.calib*calib.pH;
		const d=weights.prior*priorSingles.pD+weights.pois*core.pD+weights.calib*calib.pD;
		const a=weights.prior*priorSingles.pA+weights.pois*core.pA+weights.calib*calib.pA;
		const Z=h+d+a; return {pH:h/Z,pD:d/Z,pA:a/Z}; })();

	// 5) Fair/Edge/Kelly
	const fair = { '1':1/Math.max(post.pH,EPS), 'X':1/Math.max(post.pD,EPS), '2':1/Math.max(post.pA,EPS) };
	const edge = { '1':post.pH-priorSingles.pH, 'X':post.pD-priorSingles.pD, '2':post.pA-priorSingles.pA };
	const kelly = { '1':kellyStake(post.pH, arr[0]), 'X':kellyStake(post.pD, arr[1]), '2':kellyStake(post.pA, arr[2]) };

	// 6) Acceptance
	diag.acceptance = {
		posterior_values_in_0_1: [post.pH,post.pD,post.pA].every(v=>v>=0&&v<=1),
		sum_posterior_equals_1_for_multiway: Math.abs((post.pH+post.pD+post.pA)-1)<1e-6,
		fair_odds_correct: Math.abs(fair['1']*post.pH-1)<1e-9 && Math.abs(fair['X']*post.pD-1)<1e-9 && Math.abs(fair['2']*post.pA-1)<1e-9
	};

	return {
		posterior: { H:post.pH, D:post.pD, A:post.pA },
		fair, edge, kelly,
		lambdas: { mu_home_FT:mu, nu_away_FT:nu, lambda_total_FT:lambdaTotal },
		diag, logs
	};
}

// UI
export function calculateMatchResult(inputs){ return estimateMatchResultModel(inputs); }
export function getMatchResultTable(result){
	if(!result||!result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Maç Sonucu (FT)</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>MS1</td><td>${((result.posterior.H||0)*100).toFixed(2)}</td><td>${(result.fair['1']||0).toFixed(2)}</td></tr>
	<tr><td>MSX</td><td>${((result.posterior.D||0)*100).toFixed(2)}</td><td>${(result.fair['X']||0).toFixed(2)}</td></tr>
	<tr><td>MS2</td><td>${((result.posterior.A||0)*100).toFixed(2)}</td><td>${(result.fair['2']||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance yardımcı
export function acceptanceMatchResult(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestMatchResult() {
	const sample = {
		MS: [2.40, 3.10, 2.90],
		FT_OU: { over: 1.95, under: 1.85, line: 2.5 },
		state: { minute: 12, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 5 }
	};
	const res = estimateMatchResultModel(sample);
	return { ok: acceptanceMatchResult(res), diag: res.diag, logs: res.logs };
}
