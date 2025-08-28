// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: ToplamKornerAraligi.js
// Konum: C:\codes\bahis\yedek\futbol\js\ToplamKornerAraligi.js
// ToplamKornerAraligi.js
// FT Toplam Korner Aralığı (0–8, 9–11, 12+)

export const metaTotalCornersRange = { id:'FT_Corners_Range', name:'Toplam Korner Aralığı (FT)', version:'1.0.0' };

export function estimateTotalCornerRangeModel(inputs, paramsOverride = {}) {
	const EPS=1e-12, weights={prior:0.25,pois:0.35,calib:0.20,tilt:0.20,...(paramsOverride.weights||{})};
	const rangeBounds = paramsOverride.rangeBounds || [8,11];
	function deVigPair(o,u){ const io=1/Math.max(o||0,EPS), iu=1/Math.max(u||0,EPS); const Z=io+iu||EPS; return {pO:io/Z,pU:iu/Z}; }
	const fact={0:1,1:1}; const F=n=>fact[n]??(fact[n]=n*F(n-1));
	const pmf=(k,lam)=>lam<=0?(k===0?1:0):Math.exp(-lam)*Math.pow(lam,k)/F(k);
	const cdf=(k,lam)=>{let s=0;for(let i=0;i<=k;i++)s+=pmf(i,lam);return s;};
	const invLam=(line,pO)=>{const t=Math.ceil(line+1e-9);let lo=0.05,hi=18;for(let i=0;i<60;i++){const m=(lo+hi)/2,p=1-cdf(t-1,m);(p>pO)?lo=m:hi=m;}return (lo+hi)/2;};
	function rangeFromLam(lam,[B1,B2]){let a=0,b=0;for(let k=0;k<=B1;k++)a+=pmf(k,lam);for(let k=B1+1;k<=B2;k++)b+=pmf(k,lam);const c=Math.max(0,1-a-b),Z=a+b+c||1;return {rLow:a/Z,rMid:b/Z,rHigh:c/Z};}
	function blend(p,q,t){const a=Math.pow(p.rLow+EPS,t)*Math.pow(q.rLow+EPS,1-t),b=Math.pow(p.rMid+EPS,t)*Math.pow(q.rMid+EPS,1-t),c=Math.pow(p.rHigh+EPS,t)*Math.pow(q.rHigh+EPS,1-t),Z=a+b+c;return {rLow:a/Z,rMid:b/Z,rHigh:c/Z};}
	function kelly(p,odd){const b=(odd||0)-1;if(b<=0)return 0;const q=1-p;return Math.max(0,Math.min(1,(b*p-q)/b));}

	let over=1.90,under=1.90,line=9.5;
	const ou=inputs.FT_Corners_OU||inputs.totalCornersOU;
	if(Array.isArray(ou)){over=ou[0];under=ou[1];line=ou[2]??9.5;}
	else if(ou&&typeof ou==='object'){over=ou.over??ou.Over;under=ou.under??ou.Under;line=ou.line??9.5;}
	const pOU=deVigPair(over,under);
	const lam=invLam(line,pOU.pO);
	const core=rangeFromLam(lam,rangeBounds);

	let prior=core, rangeOdds=null;
	const rng=inputs.FT_Corners_Range||inputs.cornersRangeFT;
	if(rng){const arr=Array.isArray(rng)?rng:(typeof rng==='object'?[rng.r0_8??rng.R0_8,rng.r9_11??rng.R9_11,rng.r12p??rng.R12_Plus]:null);
		if(arr&&arr.length>=3){const inv=arr.map(x=>1/Math.max(x||0,EPS)),Z=inv.reduce((a,b)=>a+b,0)||EPS; prior={rLow:inv[0]/Z,rMid:inv[1]/Z,rHigh:inv[2]/Z}; rangeOdds=arr;}}

	const calib=blend(core,prior,0.5), tilt={...core};
	const A=weights.prior*prior.rLow+weights.pois*core.rLow+weights.calib*calib.rLow+weights.tilt*tilt.rLow;
	const B=weights.prior*prior.rMid+weights.pois*core.rMid+weights.calib*calib.rMid+weights.tilt*tilt.rMid;
	const C=weights.prior*prior.rHigh+weights.pois*core.rHigh+weights.calib*calib.rHigh+weights.tilt*tilt.rHigh;
	const Z=A+B+C, post={rLow:A/Z,rMid:B/Z,rHigh:C/Z};

	const fair={R0_8:1/Math.max(post.rLow,EPS),R9_11:1/Math.max(post.rMid,EPS),R12_Plus:1/Math.max(post.rHigh,EPS)};
	const edge={R0_8:post.rLow-(prior.rLow||0),R9_11:post.rMid-(prior.rMid||0),R12_Plus:post.rHigh-(prior.rHigh||0)};
	const kst={R0_8:kelly(post.rLow,rangeOdds?rangeOdds[0]:0),R9_11:kelly(post.rMid,rangeOdds?rangeOdds[1]:0),R12_Plus:kelly(post.rHigh,rangeOdds?rangeOdds[2]:0)};

	return {posterior:{R0_8:post.rLow,R9_11:post.rMid,R12_Plus:post.rHigh,line,bounds:rangeBounds},fair: fair,edge: edge,kelly:kst, lambdas:{lambda_total_corners_FT:lam}, diag:{acceptance:{posterior_values_in_0_1:[post.rLow,post.rMid,post.rHigh].every(v=>v>=0&&v<=1),sum_posterior_equals_1_for_multiway:Math.abs(1-(post.rLow+post.rMid+post.rHigh))<1e-6,fair_odds_correct:Math.abs(fair.R0_8*post.rLow-1)<1e-9&&Math.abs(fair.R9_11*post.rMid-1)<1e-9&&Math.abs(fair.R12_Plus*post.rHigh-1)<1e-9}}};
}

export const calculateTotalCornerRange=estimateTotalCornerRangeModel;
export function getTotalCornerRangeTable(r){ if(!r||!r.posterior) return '<b>Veri yok</b>'; const b=r.posterior.bounds||[8,11]; return `<table class='firsat-table'><caption>Toplam Korner Aralığı</caption><thead><tr><th>Aralık</th><th>%</th><th>Fair</th></tr></thead><tbody><tr><td>0–${b[0]}</td><td>${(r.posterior.R0_8*100).toFixed(2)}</td><td>${r.fair.R0_8.toFixed(2)}</td></tr><tr><td>${b[0]+1}–${b[1]}</td><td>${(r.posterior.R9_11*100).toFixed(2)}</td><td>${r.fair.R9_11.toFixed(2)}</td></tr><tr><td>${b[1]+1}+</td><td>${(r.posterior.R12_Plus*100).toFixed(2)}</td><td>${r.fair.R12_Plus.toFixed(2)}</td></tr></tbody></table>`; }
	const state = { ...stateDefaults, ...(inputs.state||{}) };

	// 1) FT_Corners_OU devig → priorOU
	let ou = inputs['FT_Corners_OU'] || inputs.totalCornersOU;
	let over, under, line = 9.5;
	if(Array.isArray(ou)){ over=ou[0]; under=ou[1]; if(ou.length>2) line=ou[2]; }
	else if(ou && typeof ou==='object'){ over=ou.over ?? ou.Over; under=ou.under ?? ou.Under; line=ou.line ?? 9.5; }
	else { diag.warnings.push('FT_Corners_OU yok; varsayılan over/under 1.90/1.90, line=9.5.'); over=1.90; under=1.90; line=9.5; }
	const priorOU = deVigPair(over, under);
	logs.push('Devig tamam (FT_Corners_OU).');

	// 2) λ_total_corners_FT invert + EWMA + tempo/clamp
	let lamFT = invertLambdaFromOverProb(line, priorOU.pOver);
	if(inputs.prev?.lambdas?.lambda_total_corners_FT!=null){
		const prev = Math.max(0, inputs.prev.lambdas.lambda_total_corners_FT);
		lamFT = ewmaRho*prev + (1-ewmaRho)*lamFT;
		logs.push(`EWMA(λ_corners_FT) ρ=${ewmaRho}: prev=${prev.toFixed(3)} → ewma=${lamFT.toFixed(3)}`);
	}
	let lamAdj = lamFT;
	if((state.reds?.home||0)+(state.reds?.away||0)>0){ lamAdj *= (1+disc.cornerAccel); logs.push('Tempo ivmesi (cornerAccel) uygulandı.'); }
	lamAdj = clampLambda(lamFT, lamAdj);

	// 3) Çekirdek range (0–8, 9–11, 12+)
	const core = rangeProbsFromLambda(lamAdj, rangeBounds);

	// 4) Opsiyonel FT_Corners_Range devig → priorRange
	let priorRange = core, rangeOdds = null;
	const mktRange = inputs['FT_Corners_Range'] || inputs.cornersRangeFT;
	if(mktRange){
		let arr = Array.isArray(mktRange) ? mktRange : (typeof mktRange==='object' ? [mktRange.r0_8 ?? mktRange.R0_8, mktRange.r9_11 ?? mktRange.R9_11, mktRange.r12p ?? mktRange.R12_Plus] : null);
		if(arr && arr.length>=3){
			const p = deVigArr(arr);
			priorRange = { rLow:p[0], rMid:p[1], rHigh:p[2] };
			rangeOdds = arr;
			logs.push('Devig tamam (FT_Corners_Range).');
		}
	}

	// 5) Kalibrasyon ve tilt (dummy)
	const calib = blend3(core, priorRange, 0.5);
	const tilt = { ...core }; let tiltShift=0.0; if(Math.abs(tiltShift)>clamps.maxTilt){ tiltShift=Math.sign(tiltShift)*clamps.maxTilt; diag.warnings.push('Tilt clamp uygulandı.'); }

	// 6) Posterior
	const post = (()=>{
		const a=weights.prior*priorRange.rLow + weights.pois*core.rLow + weights.calib*calib.rLow + weights.tilt*tilt.rLow;
		const b=weights.prior*priorRange.rMid + weights.pois*core.rMid + weights.calib*calib.rMid + weights.tilt*tilt.rMid;
		const c=weights.prior*priorRange.rHigh+ weights.pois*core.rHigh+ weights.calib*calib.rHigh+ weights.tilt*tilt.rHigh;
		const Z=a+b+c; return { rLow:a/Z, rMid:b/Z, rHigh:c/Z };
	})();

	// 7) Fair/Edge/Kelly
	const fair = { R0_8:1/Math.max(post.rLow,EPS), R9_11:1/Math.max(post.rMid,EPS), R12_Plus:1/Math.max(post.rHigh,EPS) };
	const edge = { R0_8:post.rLow-(priorRange.rLow||0), R9_11:post.rMid-(priorRange.rMid||0), R12_Plus:post.rHigh-(priorRange.rHigh||0) };
	const kelly = { R0_8:kellyStake(post.rLow, rangeOdds?rangeOdds[0]:0), R9_11:kellyStake(post.rMid, rangeOdds?rangeOdds[1]:0), R12_Plus:kellyStake(post.rHigh, rangeOdds?rangeOdds[2]:0) };

	// 8) Acceptance
	const sum=post.rLow+post.rMid+post.rHigh, in01=[post.rLow,post.rMid,post.rHigh].every(v=>v>=-1e-9&&v<=1+1e-9);
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs(1-sum)<1e-6,
		fair_odds_correct: Math.abs(fair.R0_8*post.rLow-1)<1e-9 && Math.abs(fair.R9_11*post.rMid-1)<1e-9 && Math.abs(fair.R12_Plus*post.rHigh-1)<1e-9,
		tilt_within_clamp: Math.abs(tiltShift)<=clamps.maxTilt+1e-9,
		lambda_within_clamp: Math.abs(lamAdj-lamFT)/Math.max(lamFT,EPS) <= clamps.maxLambdaShift+1e-9
	};

	// 9) Çıktı
	const result = {
		posterior: { R0_8:post.rLow, R9_11:post.rMid, R12_Plus:post.rHigh, line, bounds:rangeBounds },
		fair, edge, kelly,
		lambdas: { lambda_total_corners_FT:lamAdj, ewma_rho:ewmaRho },
		diag, logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateTotalCornerRange(inputs){ return estimateTotalCornerRangeModel(inputs); }
export function getTotalCornerRangeTable(result){
	if(!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const b=result.posterior.bounds||[8,11];
	return `<table class='firsat-table'><caption>Toplam Korner Aralığı (FT) [0–${b[0]}, ${b[0]+1}–${b[1]}, ${b[1]+1}+]</caption><thead><tr><th>Aralık</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>0–${b[0]}</td><td>${((result.posterior.R0_8||0)*100).toFixed(2)}</td><td>${(result.fair.R0_8||0).toFixed(2)}</td></tr>
	<tr><td>${b[0]+1}–${b[1]}</td><td>${((result.posterior.R9_11||0)*100).toFixed(2)}</td><td>${(result.fair.R9_11||0).toFixed(2)}</td></tr>
	<tr><td>${b[1]+1}+</td><td>${((result.posterior.R12_Plus||0)*100).toFixed(2)}</td><td>${(result.fair.R12_Plus||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance
export function acceptanceTotalCornerRange(result){
	if(!result || !result.diag || !result.diag.acceptance) return false;
	const a=result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestTotalCornerRange(){
	const sample = {
		FT_Corners_OU: { over:1.90, under:1.90, line:9.5 },
		// FT_Corners_Range: [2.60, 3.20, 2.45],
		state: { minute: 10, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:4 }
	};
	const res = estimateTotalCornerRangeModel(sample);
	return { ok: acceptanceTotalCornerRange(res), diag: res.diag, logs: res.logs };
}
}
		diag.warnings.push('Tilt clamp uygulandı.');
	}

	// 7) Posterior
	function mix3(a, b, c, d) {
		let A = weights.prior * a.r08 + weights.pois * b.r08 + weights.calib * c.r08 + weights.tilt * d.r08;
		let B = weights.prior * a.r911 + weights.pois * b.r911 + weights.calib * c.r911 + weights.tilt * d.r911;
		let C = weights.prior * a.r12p + weights.pois * b.r12p + weights.calib * c.r12p + weights.tilt * d.r12p;
		const Z = A + B + C;
		return { r08: A / Z, r911: B / Z, r12p: C / Z };
	}
	const post = mix3(priorRange, core, calib, tilt);

	// 8) Fair, Edge, Kelly
	const marketRangeOdds = Array.isArray(inputs['FT_Corners_Range']) ? inputs['FT_Corners_Range']
		: (inputs['FT_Corners_Range'] && typeof inputs['FT_Corners_Range'] === 'object'
			? [inputs['FT_Corners_Range'].r08, inputs['FT_Corners_Range'].r911, inputs['FT_Corners_Range'].r12p] : null);

	const fair = { r08: 1 / Math.max(post.r08, EPS), r911: 1 / Math.max(post.r911, EPS), r12p: 1 / Math.max(post.r12p, EPS) };
	const mkt = (() => {
		if (!marketRangeOdds) return { probs: { r08: NaN, r911: NaN, r12p: NaN }, odds: [NaN, NaN, NaN] };
		const inv = marketRangeOdds.map(o => 1 / Math.max(o || 0, EPS));
		const Z = inv.reduce((a, b) => a + b, 0) || EPS;
		return { probs: { r08: inv[0] / Z, r911: inv[1] / Z, r12p: inv[2] / Z }, odds: marketRangeOdds };
	})();
	const edge = { r08: post.r08 - (mkt.probs.r08 || 0), r911: post.r911 - (mkt.probs.r911 || 0), r12p: post.r12p - (mkt.probs.r12p || 0) };
	const kelly = {
		r08: kellyStake(post.r08, marketRangeOdds ? marketRangeOdds[0] : 0),
		r911: kellyStake(post.r911, marketRangeOdds ? marketRangeOdds[1] : 0),
		r12p: kellyStake(post.r12p, marketRangeOdds ? marketRangeOdds[2] : 0)
	};

	// 9) Acceptance ve Diagnostics
	const sumPost = post.r08 + post.r911 + post.r12p;
	const in01 = [post.r08, post.r911, post.r12p].every(v => v >= -1e-9 && v <= 1 + 1e-9);
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs(1 - sumPost) < 1e-6,
		fair_odds_correct: Math.abs(fair.r08 * post.r08 - 1) < 1e-9 && Math.abs(fair.r911 * post.r911 - 1) < 1e-9 && Math.abs(fair.r12p * post.r12p - 1) < 1e-9,
		tilt_within_clamp: Math.abs(tiltShift) <= clamps.maxTilt + 1e-9,
		lambda_within_clamp: Math.abs(lambdaAdj - lambdaTotal) / Math.max(lambdaTotal, EPS) <= clamps.maxLambdaShift + 1e-9
	};
	if (state.minute > 85 && lambdaAdj > 22.0) diag.warnings.push('Zaman uyumsuzluğu: FT geç dakikada λ_total_FT(corner) çok yüksek.');
	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	// 10) Çıktı standardı
	const result = {
		posterior: { R0_8: post.r08, R9_11: post.r911, R12_Plus: post.r12p, line },
		fair: { R0_8: fair.r08, R9_11: fair.r911, R12_Plus: fair.r12p },
		edge: { R0_8: edge.r08, R9_11: edge.r911, R12_Plus: edge.r12p },
		kelly: { R0_8: kelly.r08, R9_11: kelly.r911, R12_Plus: kelly.r12p },
		lambdas: { lambda_total_FT_corners: lambdaAdj, ewma_rho: ewmaRho },
		diag,
		logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI sözleşmesi
export function calculateTotalCornerRange(inputs) {
	return estimateTotalCornerRangeModel(inputs);
}

export function getTotalCornerRangeTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const line = typeof result.posterior.line === 'number' ? result.posterior.line : '10.5';
	return `<table class='firsat-table'><caption>Toplam Korner Aralığı (line=${line})</caption><thead><tr><th>Aralık</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
		<tr><td>0–8</td><td>${((result.posterior.R0_8||0)*100).toFixed(2)}</td><td>${(result.fair.R0_8||0).toFixed(2)}</td></tr>
		<tr><td>9–11</td><td>${((result.posterior.R9_11||0)*100).toFixed(2)}</td><td>${(result.fair.R9_11||0).toFixed(2)}</td></tr>
		<tr><td>12+</td><td>${((result.posterior.R12_Plus||0)*100).toFixed(2)}</td><td>${(result.fair.R12_Plus||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance yardımcı fonksiyonu
export function acceptanceTotalCornerRange(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestTotalCornerRange() {
	const sample = {
		'FT_Corners_OU': { over: 1.90, under: 1.90, line: 10.5 },
		// Opsiyonel range oranları: [0–8, 9–11, 12+]
		//'FT_Corners_Range': [2.90, 3.20, 2.60],
		state: { minute: 30, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 4 }
	};
	const res = estimateTotalCornerRangeModel(sample);
	return { ok: acceptanceTotalCornerRange(res), diag: res.diag, logs: res.logs };
}
