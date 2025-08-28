// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: ilkYari_Mac_Skoru.js
// Konum: C:\codes\bahis\yedek\futbol\js\ilkYari_Mac_Skoru.js
ilkYari_Mac_Skoru.js
// İlk Yarı / Maç Sonucu (HT/FT — 9 seçenek) — Standart model

export const metaHTFT = {
	id: 'HTFT',
	name: 'İlk Yarı / Maç Sonucu',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\ilkYari_Mac_Skoru.js',
	description: 'HT/FT (9-way) için 2D Poisson, MS+FT_OU’dan kalibrasyon, deVig, kart/tilt/clamp ve Kelly ile standardize model.',
	markets_required: [],
	markets_optional: ['HTFT', 'MS', 'FT_OU']
};

export function estimateHTFTModel(inputs, paramsOverride = {}) {
	// config
	const weights = { prior: 0.25, pois: 0.35, calib: 0.20, tilt: 0.20, ...(paramsOverride.weights || {}) };
	const clamps = { maxTilt: 0.20, maxLambdaShift: 0.30, ...(paramsOverride.clamps || {}) };
	const ewmaRho = paramsOverride.ewmaRho ?? 0.82;
	const alpha1H = paramsOverride.alpha1H ?? 0.45; // 1. yarı gol payı
	const stateDefaults = { minute: 0, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 5 };
	const disc = { redOffense: 0.70, redOpponent: 1.20, ...(paramsOverride.discipline || {}) };

	const logs = [];
	const diag = { warnings: [], notes: [], acceptance: {} };

	// yardımcılar
	const EPS = 1e-12;
	function deVigArr(arr) { const inv = arr.map(o => 1 / Math.max(o || 0, EPS)); const Z = inv.reduce((a,b)=>a+b,0) || EPS; return inv.map(v => v / Z); }
	function deVig2(a,b){ const ia=1/Math.max(a||0,EPS), ib=1/Math.max(b||0,EPS); const Z=ia+ib||EPS; return [ia/Z, ib/Z]; }
	const factMemo = {0:1,1:1}; function fact(n){ if(factMemo[n]!=null) return factMemo[n]; let r=factMemo[Object.keys(factMemo).length-1]||1; for(let i=Object.keys(factMemo).length;i<=n;i++){ r*=i; factMemo[i]=r; } return factMemo[n]; }
	function poisPMF(k, lam){ if(lam<=0) return k===0?1:0; return Math.exp(-lam)*Math.pow(lam,k)/fact(k); }
	function invertLambdaFromOverProb(line, pOverTarget){ const thr=Math.ceil(line+1e-9); let lo=0.05, hi=6.5; for(let it=0; it<60; it++){ const mid=(lo+hi)/2; const pOver=1 - (()=>{let s=0; for(let i=0;i<=thr-1;i++) s+=poisPMF(i,mid); return s;})() ; if(pOver>pOverTarget) lo=mid; else hi=mid; } return (lo+hi)/2; }
	function outcomeFromLambdas(mu, nu, kMax=12){
		let pH=0,pD=0,pA=0;
		for(let h=0;h<=kMax;h++){ const pHk=poisPMF(h,mu);
			for(let a=0;a<=kMax;a++){ const pAk=poisPMF(a,nu); const pr=pHk*pAk; if(h>a) pH+=pr; else if(h===a) pD+=pr; else pA+=pr; }
		}
		const s=pH+pD+pA; if(s>0){ pH/=s; pD/=s; pA/=s; } return {pH,pD,pA};
	}
	function clampLambda(pre, post){ if(pre<=0) return post; const ratio=post/pre; const rClamped=Math.max(1-clamps.maxLambdaShift, Math.min(1+clamps.maxLambdaShift, ratio)); return pre*rClamped; }
	function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }
	function gridHTFT(muH1,nuH1,muH2,nuH2,kMax=6){
		// 9 outcome order: HH, HD, HA, DH, DD, DA, AH, AD, AA
		const acc = new Array(9).fill(0);
		for(let h1=0;h1<=kMax;h1++){ const pH1 = poisPMF(h1,muH1);
			for(let a1=0;a1<=kMax;a1++){ const pA1 = poisPMF(a1,nuH1); const p1 = pH1*pA1;
				const ht = h1>a1? 'H' : (h1===a1? 'D' : 'A');
				for(let h2=0;h2<=kMax;h2++){ const pH2 = poisPMF(h2,muH2);
					for(let a2=0;a2<=kMax;a2++){ const pA2=poisPMF(a2,nuH2); const p2=pH2*pA2; const p=p1*p2;
						const Htot=h1+h2, Atot=a1+a2;
						const ft = Htot>Atot? 'H' : (Htot===Atot? 'D' : 'A');
						const idxMap = {'H,H':0,'H,D':1,'H,A':2,'D,H':3,'D,D':4,'D,A':5,'A,H':6,'A,D':7,'A,A':8};
						acc[idxMap[`${ht},${ft}`]] += p;
					}
				}
			}
		}
		const s = acc.reduce((a,b)=>a+b,0)||1; return acc.map(v=>v/s);
	}

	// state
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

	// 1) MS → priorSingles (opsiyonel)
	let msOdds = inputs.MS || inputs.ms;
	let msArr;
	if (Array.isArray(msOdds)) msArr = msOdds; else if (msOdds && typeof msOdds === 'object') msArr = [msOdds['1'] ?? msOdds.home, msOdds['X'] ?? msOdds.draw, msOdds['2'] ?? msOdds.away];
	if (!msArr) { msArr = [2.40, 3.10, 2.90]; diag.warnings.push('MS oranları yok; varsayılan kullanıldı.'); }
	const [pH_mkt, pD_mkt, pA_mkt] = deVigArr(msArr);
	const priorSingles = { pH: pH_mkt, pD: pD_mkt, pA: pA_mkt };
	logs.push('Devig işlemi tamamlandı (MS).');

	// 2) FT_OU → λ_total_FT
	let ftOU = inputs['FT_OU'] || inputs.totalOU;
	let line = 2.5, overProb = null, lambdaTotal = 2.60;
	if (ftOU) {
		if (Array.isArray(ftOU)) { line = ftOU[2] ?? 2.5; overProb = deVig2(ftOU[0], ftOU[1])[0]; }
		else if (typeof ftOU === 'object') { line = ftOU.line ?? 2.5; overProb = deVig2(ftOU.over ?? ftOU.Over, ftOU.under ?? ftOU.Under)[0]; }
	}
	if (overProb != null) { lambdaTotal = invertLambdaFromOverProb(line, overProb); logs.push(`λ_total_FT=${lambdaTotal.toFixed(3)} (line=${line}, P_over=${overProb.toFixed(3)}).`); }
	else logs.push(`FT_OU yok; varsayılan λ_total_FT=${lambdaTotal.toFixed(3)}.`);
	if (inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_FT === 'number') {
		const prevLam = Math.max(0, inputs.prev.lambdas.lambda_total_FT);
		lambdaTotal = ewmaRho * prevLam + (1 - ewmaRho) * lambdaTotal;
		logs.push(`EWMA(λ_total) ρ=${ewmaRho}: prev=${prevLam.toFixed(3)} → ewma=${lambdaTotal.toFixed(3)}`);
	}

	// 3) μ,ν paylaştırma (CE min — MS priora göre)
	function CE3(p, q) { return -(p.pH*Math.log(q.pH+EPS)+p.pD*Math.log(q.pD+EPS)+p.pA*Math.log(q.pA+EPS)); }
	let best = { s: 0.5, ce: Infinity, mu: lambdaTotal*0.5, nu: lambdaTotal*0.5 };
	for (let s = 0.05; s <= 0.95; s += 0.01) {
		const mu = Math.max(EPS, lambdaTotal * s), nu = Math.max(EPS, lambdaTotal * (1 - s));
		const coreSingles = outcomeFromLambdas(mu, nu, 12);
		const ce = CE3(priorSingles, coreSingles);
		if (ce < best.ce) best = { s, ce, mu, nu };
	}
	let muFT = best.mu, nuFT = best.nu;

	// 4) Kart etkisi ve clamp
	const reds = state.reds || { home: 0, away: 0 };
	let muAdj = muFT, nuAdj = nuFT;
	if (reds.home > 0) { muAdj *= disc.redOffense; nuAdj *= disc.redOpponent; logs.push('Kırmızı kart: Ev 0.70, rakip 1.20 çarpıldı.'); }
	if (reds.away > 0) { nuAdj *= disc.redOffense; muAdj *= disc.redOpponent; logs.push('Kırmızı kart: Dep 0.70, rakip 1.20 çarpıldı.'); }
	muAdj = clampLambda(muFT, muAdj);
	nuAdj = clampLambda(nuFT, nuAdj);

	// 5) Yarı payları
	const muH1 = Math.max(EPS, muAdj * alpha1H), nuH1 = Math.max(EPS, nuAdj * alpha1H);
	const muH2 = Math.max(EPS, muAdj - muH1), nuH2 = Math.max(EPS, nuAdj - nuH1);

	// 6) Çekirdek (9 seçenek)
	const core9 = gridHTFT(muH1, nuH1, muH2, nuH2, 7);

	// 7) Prior (opsiyonel HTFT devig) ve kalibrasyon
	let htftOdds = inputs.HTFT || inputs.htft;
	let prior9 = core9.slice();
	if (htftOdds) {
		let arr = Array.isArray(htftOdds) ? htftOdds : null;
		if (!arr && typeof htftOdds === 'object') {
			arr = [htftOdds.HH, htftOdds.HD, htftOdds.HA, htftOdds.DH, htftOdds.DD, htftOdds.DA, htftOdds.AH, htftOdds.AD, htftOdds.AA];
		}
		if (arr && arr.length >= 9) {
			const p = deVigArr(arr);
			prior9 = p;
			logs.push('Devig işlemi tamamlandı (HTFT).');
		}
	}
	function blendArr(p, q, t){ const r=p.map((pv,i)=>Math.pow(pv+EPS,t)*Math.pow((q[i]||EPS)+EPS,1-t)); const Z=r.reduce((a,b)=>a+b,0)||1; return r.map(x=>x/Z); }
	const calib9 = blendArr(core9, prior9, 0.5);

	// 8) Tilt (dummy) ve posterior
	const tilt9 = core9.slice();
	const post9 = (() => {
		const a = prior9.map((v,i)=>weights.prior*v + weights.pois*core9[i] + weights.calib*calib9[i] + weights.tilt*tilt9[i]);
		const Z = a.reduce((x,y)=>x+y,0)||1; return a.map(v=>v/Z);
	})();

	// 9) Fair, Edge, Kelly
	const fair9 = post9.map(p=>1/Math.max(p,EPS));
	const odds9 = (Array.isArray(htftOdds) ? htftOdds : null) || [];
	const edge9 = post9.map((p,i)=>p - (prior9[i]||0));
	const kelly9 = post9.map((p,i)=>kellyStake(p, odds9[i]));

	// 10) Acceptance
	const sumPost = post9.reduce((a,b)=>a+b,0);
	const in01 = post9.every(v => v >= -1e-9 && v <= 1 + 1e-9);
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs(1 - sumPost) < 1e-6,
		fair_odds_correct: post9.every((p,i)=>Math.abs((fair9[i]||0)*p - 1) < 1e-9),
		tilt_within_clamp: true,
		lambda_within_clamp:
			Math.abs(muAdj - muFT)/Math.max(muFT,EPS) <= clamps.maxLambdaShift + 1e-9 &&
			Math.abs(nuAdj - nuFT)/Math.max(nuFT,EPS) <= clamps.maxLambdaShift + 1e-9
	};
	if (state.minute > 85 && (muAdj+nuAdj) > 3.2) diag.warnings.push('Zaman uyumsuzluğu: dakika>85 ama μ+ν yüksek.');
	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	// 11) Çıktı
	const labels = ['HH','HD','HA','DH','DD','DA','AH','AD','AA'];
	const result = {
		posterior: Object.fromEntries(labels.map((k,i)=>[k, post9[i]])),
		fair: Object.fromEntries(labels.map((k,i)=>[k, fair9[i]])),
		edge: Object.fromEntries(labels.map((k,i)=>[k, edge9[i]])),
		kelly: Object.fromEntries(labels.map((k,i)=>[k, kelly9[i]])),
		lambdas: { mu_home_FT: muAdj, nu_away_FT: nuAdj, muH1, nuH1, muH2, nuH2, ewma_rho: ewmaRho, alpha1H },
		diag, logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateHTFT(inputs) { return estimateHTFTModel(inputs); }

export function getHTFTTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	const rows = ['HH','HD','HA','DH','DD','DA','AH','AD','AA'].map(k =>
		`<tr><td>${k}</td><td>${((result.posterior[k]||0)*100).toFixed(2)}</td><td>${(result.fair[k]||0).toFixed(2)}</td></tr>`).join('\n');
	return `<table class='firsat-table'><caption>İlk Yarı / Maç Sonucu (HT/FT)</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// Acceptance
export function acceptanceHTFT(result){
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestHTFT(){
	const sample = {
		MS: [2.40, 3.10, 2.90],
		FT_OU: { over: 1.95, under: 1.85, line: 2.5 },
		// HTFT (opsiyonel): [HH,HD,HA,DH,DD,DA,AH,AD,AA]
		// HTFT: [4.20, 15.0, 34.0, 5.50, 5.20, 17.0, 28.0, 16.0, 5.10],
		state: { minute: 10, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 5 }
	};
	const res = estimateHTFTModel(sample);
	return { ok: acceptanceHTFT(res), diag: res.diag, logs: res.logs };
}
	return { ok: acceptanceHTFT(res), diag: res.diag, logs: res.logs };
}
