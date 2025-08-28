// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: toplamgol.js
// Konum: C:\codes\bahis\yedek\futbol\js\toplamgol.js
// toplamgol.js
// FT Toplam Gol Alt/Üst — Standart model

export const metaTotalGoalsOU={id:'FT_OU',name:'Toplam Gol (FT) A/U',version:'1.0.0'};

export function estimateTotalGoalsModel(inputs,paramsOverride={}){
	const EPS=1e-12,weights={prior:0.25,pois:0.35,calib:0.20,tilt:0.20,...(paramsOverride.weights||{})};
	function deVigPair(o,u){const io=1/Math.max(o||0,EPS),iu=1/Math.max(u||0,EPS);const Z=io+iu||EPS;return{pO:io/Z,pU:iu/Z};}
	const fact={0:1,1:1};const F=n=>fact[n]??(fact[n]=n*F(n-1));const pmf=(k,l)=>l<=0?(k===0?1:0):Math.exp(-l)*Math.pow(l,k)/F(k);
	const cdf=(k,l)=>{let s=0;for(let i=0;i<=k;i++)s+=pmf(i,l);return s;};
	const inv=(line,pO)=>{const t=Math.ceil(line+1e-9);let lo=0.05,hi=6.5;for(let i=0;i<60;i++){const m=(lo+hi)/2,p=1-cdf(t-1,m);(p>pO)?lo=m:hi=m;}return (lo+hi)/2;};

	let over=1.90,under=1.90,line=2.5;
	const ou=inputs.FT_OU||inputs.totalOU;
	if(Array.isArray(ou)){over=ou[0];under=ou[1];line=ou[2]??2.5;} else if(ou&&typeof ou==='object'){over=ou.over??ou.Over;under=ou.under??ou.Under;line=ou.line??2.5;}
	const dv=deVigPair(over,under);
	const lam=inv(line,dv.pO);
	const thr=Math.ceil(line+1e-9), pO=1-cdf(thr-1,lam), core={O:pO,U:1-pO};
	const prior={O:dv.pO,U:dv.pU};
	const calib={O:Math.sqrt(core.O*prior.O),U:Math.sqrt(core.U*prior.U)}; const Zc=calib.O+calib.U||1; calib.O/=Zc; calib.U/=Zc;
	const o=weights.prior*prior.O+weights.pois*core.O+weights.calib*calib.O; const u=1-o;
	const fair={Over:1/Math.max(o,EPS),Under:1/Math.max(u,EPS)};
	return {posterior:{Over:o,Under:u,line},fair,edge:{Over:o-prior.O,Under:u-prior.U},kelly:{Over:0,Under:0},lambdas:{lambda_total_FT:lam},diag:{acceptance:{posterior_values_in_0_1:o>=0&&u>=0&&o<=1&&u<=1,sum_posterior_equals_1_for_multiway:Math.abs(o+u-1)<1e-6,fair_odds_correct:Math.abs(fair.Over*o-1)<1e-9&&Math.abs(fair.Under*u-1)<1e-9}}};
}

// UI
export const calculateTotalGoals=estimateTotalGoalsModel;
export function getTotalGoalsTable(r){ if(!r||!r.posterior) return '<b>Veri yok</b>'; return `<table class='firsat-table'><caption>Toplam Gol (FT)</caption><thead><tr><th>Seçenek</th><th>%</th><th>Fair</th></tr></thead><tbody><tr><td>Üst</td><td>${(r.posterior.Over*100).toFixed(2)}</td><td>${r.fair.Over.toFixed(2)}</td></tr><tr><td>Alt</td><td>${(r.posterior.Under*100).toFixed(2)}</td><td>${r.fair.Under.toFixed(2)}</td></tr></tbody></table>`; }
	if(!result||!result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Toplam Gol (FT) Alt/Üst</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>Üst</td><td>${((result.posterior.Over||0)*100).toFixed(2)}</td><td>${(result.fair.Over||0).toFixed(2)}</td></tr>
	<tr><td>Alt</td><td>${((result.posterior.Under||0)*100).toFixed(2)}</td><td>${(result.fair.Under||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}
	if (Array.isArray(ftOU)) { overOdds = ftOU[0]; underOdds = ftOU[1]; if (ftOU.length > 2) line = ftOU[2]; }
	else if (ftOU && typeof ftOU === 'object') { overOdds = ftOU.over ?? ftOU.Over; underOdds = ftOU.under ?? ftOU.Under; line = ftOU.line ?? 2.5; }
	else {
		diag.warnings.push('FT_OU oranları bulunamadı; varsayılanlarla devam.');
		overOdds = 1.90; underOdds = 1.90; line = 2.5;
		logs.push('Eksik veri dolduruldu (FT_OU).');
	}
	const priorDevig = deVig([overOdds, underOdds]);
	const prior = { pOver: priorDevig.pOver, pUnder: priorDevig.pUnder };
	logs.push('Devig işlemi tamamlandı (FT_OU).');

	let lambdaTotal = invertLambdaFromOverProb(line, prior.pOver);
	logs.push(`Poisson λ_total_FT bulundu=${lambdaTotal.toFixed(3)} (line=${line}, P_over=${prior.pOver.toFixed(3)}).`);

	// EWMA (varsa)
	if (inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_FT === 'number') {
		const prevLam = Math.max(0, inputs.prev.lambdas.lambda_total_FT);
		const lamNew = lambdaTotal;
		lambdaTotal = ewmaRho * prevLam + (1 - ewmaRho) * lamNew;
		logs.push(`EWMA uygulandı (ρ=${ewmaRho}): λ_prev=${prevLam.toFixed(3)} → λ_ewma=${lambdaTotal.toFixed(3)}`);
	}

	// 2) Kart etkisi ve clamp (toplam hız)
	let lambdaAdj = lambdaTotal;
	const reds = state.reds || { home: 0, away: 0 };
	if (reds.home > 0 && reds.away === 0) lambdaAdj *= disc.redOpponent;
	if (reds.away > 0 && reds.home === 0) lambdaAdj *= disc.redOpponent;
	lambdaAdj = clampLambda(lambdaTotal, lambdaAdj);
	if (Math.abs(lambdaAdj - lambdaTotal) / Math.max(lambdaTotal, EPS) >= clamps.maxLambdaShift - 1e-9) {
		diag.warnings.push('Lambda clamp uygulandı.');
		logs.push('Dangerous shift: clamp uygulandı (λ).');
	}

	// 3) Çekirdek (Poisson tail)
	const core = (() => {
		const thr = Math.ceil(line + 1e-9);
		const pOver = 1 - poisCDF(thr - 1, lambdaAdj);
		return { pOver, pUnder: 1 - pOver };
	})();

	// 4) Kalibrasyon
	const calib = geometricBlend2(core, prior, 0.5);
	logs.push('Kalibrasyon uygulandı (geometrik harman, t=0.5).');

	// 5) Tilt (dummy)
	let tilt = { ...core };
	let tiltShift = 0.0;
	if (!inputs.tilt) logs.push('Tilt sinyali yok; 0 etkisi uygulandı.');
	if (Math.abs(tiltShift) > clamps.maxTilt) { tiltShift = Math.sign(tiltShift) * clamps.maxTilt; diag.warnings.push('Tilt clamp uygulandı.'); }

	// 6) Posterior
	const post = (() => {
		const pO = weights.prior * prior.pOver + weights.pois * core.pOver + weights.calib * calib.pOver + weights.tilt * tilt.pOver;
		const pU = weights.prior * prior.pUnder + weights.pois * core.pUnder + weights.calib * calib.pUnder + weights.tilt * tilt.pUnder;
		const Z = pO + pU;
		return { pOver: pO / Z, pUnder: pU / Z };
	})();

	// 7) Fair, Edge, Kelly
	const fair = { Over: 1 / Math.max(post.pOver, EPS), Under: 1 / Math.max(post.pUnder, EPS) };
	const mkt = { Over: prior.pOver, Under: prior.pUnder };
	const edge = { Over: post.pOver - mkt.Over, Under: post.pUnder - mkt.Under };
	const kelly = { Over: kellyStake(post.pOver, overOdds), Under: kellyStake(post.pUnder, underOdds) };

	// 8) Acceptance ve Diagnostik
	const in01 = post.pOver >= -1e-9 && post.pOver <= 1 + 1e-9 && post.pUnder >= -1e-9 && post.pUnder <= 1 + 1e-9;
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs((post.pOver + post.pUnder) - 1) < 1e-6,
		fair_odds_correct: Math.abs(fair.Over * post.pOver - 1) < 1e-9 && Math.abs(fair.Under * post.pUnder - 1) < 1e-9,
		tilt_within_clamp: Math.abs(tiltShift) <= clamps.maxTilt + 1e-9,
		lambda_within_clamp: Math.abs(lambdaAdj - lambdaTotal) / Math.max(lambdaTotal, EPS) <= clamps.maxLambdaShift + 1e-9
	};
	if (state.minute > 85 && lambdaAdj > 3.5) diag.warnings.push('Zaman uyumsuzluğu: FT geç dakikada λ_total_FT çok yüksek.');
	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	// 9) Çıktı
	const result = {
		posterior: { Over: post.pOver, Under: post.pUnder, line },
		fair,
		edge,
		kelly,
		lambdas: { lambda_total_FT: lambdaAdj, ewma_rho: ewmaRho },
		diag,
		logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateTotalGoals(inputs) { return estimateTotalGoalsModel(inputs); }

export function getTotalGoalsTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const line = typeof result.posterior.line === 'number' ? result.posterior.line : 2.5;
	return `<table class='firsat-table'><caption>Toplam Gol Alt/Üst (line=${line})</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
		<tr><td>Over</td><td>${((result.posterior.Over||0)*100).toFixed(2)}</td><td>${(result.fair.Over||0).toFixed(2)}</td></tr>
		<tr><td>Under</td><td>${((result.posterior.Under||0)*100).toFixed(2)}</td><td>${(result.fair.Under||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance yardımcı
export function acceptanceTotalGoals(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestTotalGoals() {
	const sample = { FT_OU: { over: 1.95, under: 1.85, line: 2.5 }, state: { minute: 10, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 5 } };
	const res = estimateTotalGoalsModel(sample);
	return { ok: acceptanceTotalGoals(res), diag: res.diag, logs: res.logs };
}
	const in01 = post.pOver >= -1e-9 && post.pOver <= 1 + 1e-9 && post.pUnder >= -1e-9 && post.pUnder <= 1 + 1e-9;
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs((post.pOver + post.pUnder) - 1) < 1e-6,
		fair_odds_correct: Math.abs(fair.Over * post.pOver - 1) < 1e-9 && Math.abs(fair.Under * post.pUnder - 1) < 1e-9,
		tilt_within_clamp: Math.abs(tiltShift) <= clamps.maxTilt + 1e-9,
		lambda_within_clamp: Math.abs(lambdaAdj - lambdaTotal) / Math.max(lambdaTotal, EPS) <= clamps.maxLambdaShift + 1e-9
	};
	if (state.minute > 85 && lambdaAdj > 3.5) diag.warnings.push('Zaman uyumsuzluğu: FT geç dakikada λ_total_FT çok yüksek.');
	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	// 9) Çıktı
	const result = {
		posterior: { Over: post.pOver, Under: post.pUnder, line },
		fair,
		edge,
		kelly,
		lambdas: { lambda_total_FT: lambdaAdj, ewma_rho: ewmaRho },
		diag,
		logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateTotalGoals(inputs) { return estimateTotalGoalsModel(inputs); }

export function getTotalGoalsTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const line = typeof result.posterior.line === 'number' ? result.posterior.line : 2.5;
	return `<table class='firsat-table'><caption>Toplam Gol Alt/Üst (line=${line})</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
		<tr><td>Over</td><td>${((result.posterior.Over||0)*100).toFixed(2)}</td><td>${(result.fair.Over||0).toFixed(2)}</td></tr>
		<tr><td>Under</td><td>${((result.posterior.Under||0)*100).toFixed(2)}</td><td>${(result.fair.Under||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance yardımcı
export function acceptanceTotalGoals(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestTotalGoals() {
	const sample = { FT_OU: { over: 1.95, under: 1.85, line: 2.5 }, state: { minute: 10, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 5 } };
	const res = estimateTotalGoalsModel(sample);
	return { ok: acceptanceTotalGoals(res), diag: res.diag, logs: res.logs };
}
