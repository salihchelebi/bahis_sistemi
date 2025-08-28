/* BÖY + %BAH (20 madde) — Karşılıklı Gol (BTTS)
1) BÖY: BTTS oranlarından de-vig prior (Yes/No).
2) BÖY: FT_OU üzeri olasılığından λ_total_FT tersleme (bisection).
3) BÖY: MS’ten home share s = pH/(pH+pA) klipsli (0.1..0.9).
4) BÖY: μ = λ*s, ν = λ-μ hesapları (Poisson parametreleri).
5) BÖY: Kapalı form BTTS = 1 - e^-μ - e^-ν + e^-(μ+ν).
6) BÖY: Geometrik kalibrasyon (sqrt(core*prior)) ve normalizasyon.
7) BÖY: Posterior harmanı (weights.prior/pois/calib).
8) BÖY: Fair odds, edge ve Kelly stake hesabı.
9) BÖY: Acceptance kontrolleri (posterior aralık/ toplam, fair uyumu).
10) BÖY: EWMA/discipline/tilt kancaları için genişletilebilir yapı.
11) %BAH: Pazar esnek girişi (array/obj) ve robust parse.
12) %BAH: Eksik veri durumunda güvenli default (0.5/0.5).
13) %BAH: UI dışa vurum tablo üretici (getBTTSTable).
14) %BAH: Parametre aşırı yükleme (paramsOverride.weights) ile strateji değişimi.
15) %BAH: Hata/uyarı log’ları tanılama amaçlı.
16) %BAH: Vig kaynağı farklılaştırılabilir (GG alias desteği).
17) %BAH: İleri aşamada ROM entegrasyonu için arayüz uyumu.
18) %BAH: Dakika/score/reds alanlarını taşımaya uygun signature.
19) %BAH: NaN ve negatif korumaları (EPS, clamp).
20) %BAH: Tek sorumluluk ilkesi; DOM ve render’dan bağımsız çekirdek.
*/

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: karsilikligol.js
// Konum: C:\codes\bahis\futbol\js\karsilikligol.js
// karsilikligol.js
// Karşılıklı Gol (BTTS) — Standart model (Evet/Hayır)

export const metaBTTS = {
	id: 'BTTS',
	name: 'Karşılıklı Gol',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\karsilikligol.js',
	description: 'MS prior + FT_OU λ ile μ/ν; P(BTTS)=1-e^-μ - e^-ν + e^-(μ+ν); devig varsa kalibre.',
	markets_required: [],
	markets_optional: ['BTTS','MS','FT_OU']
};

export function estimateBTTSModel(inputs, paramsOverride = {}) {
	const weights = { prior:0.30, pois:0.50, calib:0.10, tilt:0.10, ...(paramsOverride.weights||{}) };
	const EPS=1e-12;

	function deVigArr(arr){ const inv=arr.map(o=>1/Math.max(o||0,EPS)); const Z=inv.reduce((a,b)=>a+b,0)||EPS; return inv.map(v=>v/Z); }
	function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }
	const factMemo={0:1,1:1}; function fact(n){ if(factMemo[n]!=null) return factMemo[n]; let r=factMemo[Object.keys(factMemo).length-1]||1; for(let i=Object.keys(factMemo).length;i<=n;i++){ r*=i; factMemo[i]=r; } return factMemo[n]; }
	function poisPMF(k, lam){ if(lam<=0) return k===0?1:0; return Math.exp(-lam)*Math.pow(lam,k)/fact(k); }
	function invertLambdaFromOverProb(line, pOver){ const thr=Math.ceil(line+1e-9); let lo=0.05, hi=6.5; for(let it=0; it<60; it++){ const mid=(lo+hi)/2; let c=0; for(let i=0;i<=thr-1;i++) c+=poisPMF(i,mid); const p=1-c; if(p>pOver) lo=mid; else hi=mid; } return (lo+hi)/2; }

	// Prior (BTTS)
	let prior={Yes:0.5, No:0.5}, odds=[NaN,NaN];
	const m = inputs.BTTS || inputs.btts;
	if(m){ let arr = Array.isArray(m) ? m : (typeof m==='object' ? [m.yes??m.Yes, m.no??m.No] : null);
		if(arr&&arr.length>=2){ const [pY,pN]=deVigArr(arr); prior={Yes:pY, No:pN}; odds=arr; } }

	// MS + FT_OU → μ/ν
	let lambda=2.60, line=2.5, pOver=null;
	const ft = inputs['FT_OU']||inputs.totalOU;
	if(ft){ if(Array.isArray(ft)){ line=ft[2]??2.5; const [pO]=deVigArr([ft[0],ft[1]]); pOver=pO; } else { line=ft.line??2.5; const [pO]=deVigArr([ft.over??ft.Over, ft.under??ft.Under]); pOver=pO; } lambda=invertLambdaFromOverProb(line,pOver); }
	let s=0.5;
	const ms = inputs.MS||inputs.ms;
	if(ms){ const [pH,pD,pA]=Array.isArray(ms)?deVigArr(ms):deVigArr([ms['1']??ms.home, ms['X']??ms.draw, ms['2']??ms.away]); s = Math.min(0.9, Math.max(0.1, pH/(pH+pA||1))); }
	const mu = Math.max(EPS, lambda*s);
	const nu = Math.max(EPS, lambda-mu);

	// Çekirdek BTTS
	const pBTTS = 1 - Math.exp(-mu) - Math.exp(-nu) + Math.exp(-(mu+nu));
	const core = { Yes:pBTTS, No:1-pBTTS };

	// Kalibrasyon/Posterior
	const calib = { Yes:Math.sqrt(core.Yes*prior.Yes), No:Math.sqrt(core.No*prior.No) };
	const Zc = calib.Yes+calib.No || 1; const calibN={ Yes:calib.Yes/Zc, No:calib.No/Zc };
	const post = (()=>{ const y=weights.prior*prior.Yes+weights.pois*core.Yes+weights.calib*calibN.Yes; const n=1-y; return {Yes:y, No:n}; })();

	// Çıktılar
	const fair = { Yes:1/Math.max(post.Yes,EPS), No:1/Math.max(post.No,EPS) };
	const edge = { Yes:post.Yes-prior.Yes, No:post.No-prior.No };
	const kelly = { Yes:kellyStake(post.Yes, odds[0]), No:kellyStake(post.No, odds[1]) };

	return {
		posterior: post, fair, edge, kelly,
		lambdas:{ mu_home_FT:mu, nu_away_FT:nu, lambda_total_FT:lambda },
		diag:{ acceptance:{ posterior_values_in_0_1: post.Yes>=0&&post.Yes<=1&&post.No>=0&&post.No<=1 } },
		logs:[]
	};
}

// UI
export function calculateBTTS(inputs){ return estimateBTTSModel(inputs); }
export function getBTTSTable(result){
	if(!result||!result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Karşılıklı Gol</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>Evet</td><td>${(result.posterior.Yes*100).toFixed(2)}</td><td>${(result.fair.Yes||0).toFixed(2)}</td></tr>
	<tr><td>Hayır</td><td>${(result.posterior.No*100).toFixed(2)}</td><td>${(result.fair.No||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance
export function acceptanceBTTS(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestBTTS() {
	const sample = {
		BTTS: { var: 1.80, yok: 1.95 },
		FT_OU: { over: 1.95, under: 1.85, line: 2.5 },
		state: { minute: 15, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 5 }
	};
	const res = estimateBTTSModel(sample);
	return { ok: acceptanceBTTS(res), diag: res.diag, logs: res.logs };
}
		if (missing.length) logs.push(`Eksik state parametresi düzeltildi (${missing.join(', ')})`);
	}

	// 1) BTTS devig → prior
	const srcBTTS = inputs.BTTS || inputs.btts || inputs.GG;
	let line = 2.5;
	const priorBTTS = deVigBTTS(srcBTTS);
	if (!srcBTTS) diag.warnings.push('BTTS oranları bulunamadı; varsayılan prior=0.50/0.50.');
	logs.push('Devig işlemi tamamlandı (BTTS).');

	// 2) FT_OU → λ_total_FT
	let ftOU = inputs['FT_OU'] || inputs.totalOU;
	let lambdaTotal = 2.60, overProb = null;
	if (ftOU) {
		if (Array.isArray(ftOU)) { line = ftOU[2] ?? 2.5; overProb = deVigPair(ftOU[0], ftOU[1]).pA; }
		else if (typeof ftOU === 'object') { line = ftOU.line ?? 2.5; overProb = deVigPair(ftOU.over ?? ftOU.Over, ftOU.under ?? ftOU.Under).pA; }
	}
	if (overProb != null) {
		lambdaTotal = invertLambdaFromOverProb(line, overProb);
		logs.push(`Poisson λ_total_FT bulundu=${lambdaTotal.toFixed(3)} (line=${line}, P_over=${overProb.toFixed(3)}).`);
	} else {
		logs.push(`FT_OU bulunamadı; varsayılan λ_total_FT=${lambdaTotal.toFixed(3)} kullanıldı.`);
	}
	if (inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_FT === 'number') {
		const prevLam = Math.max(0, inputs.prev.lambdas.lambda_total_FT);
		lambdaTotal = ewmaRho * prevLam + (1 - ewmaRho) * lambdaTotal;
		logs.push(`EWMA uygulandı (ρ=${ewmaRho}): λ_prev=${prevLam.toFixed(3)} → λ_ewma=${lambdaTotal.toFixed(3)}`);
	}

	// 3) μ,ν paylaştırma (CE min)
	function CE2(p, q) { return -(p.pVar * Math.log(q.pVar + EPS) + p.pYok * Math.log(q.pYok + EPS)); }
	let best = { s: 0.5, ce: Infinity, mu: lambdaTotal * 0.5, nu: lambdaTotal * 0.5 };
	for (let s = 0; s <= 0.95; s += 0.01) {
		const mu = Math.max(EPS, lambdaTotal * s), nu = Math.max(EPS, lambdaTotal * (1 - s));
		const core = bttsCore(mu, nu);
		const ce = CE2(priorBTTS, core);
		if (ce < best.ce) best = { s, ce, mu, nu };
	}
	let mu0 = best.mu, nu0 = best.nu;

	// 4) Kart etkileri + clamp
	const reds = state.reds || { home: 0, away: 0 };
	let muAdj = mu0, nuAdj = nu0;
	if (reds.home > 0) { muAdj *= disc.redOffense; nuAdj *= disc.redOpponent; logs.push('Kırmızı kart: Ev için 0.70, rakip için 1.20 uygulandı.'); }
	if (reds.away > 0) { nuAdj *= disc.redOffense; muAdj *= disc.redOpponent; logs.push('Kırmızı kart: Dep için 0.70, rakip için 1.20 uygulandı.'); }
	muAdj = clampLambda(mu0, muAdj);
	nuAdj = clampLambda(nu0, nuAdj);

	// 5) Çekirdek ve kalibrasyon
	const core = bttsCore(muAdj, nuAdj);
	const calib = geometricBlend2(core, priorBTTS, 0.5);
	logs.push('Kalibrasyon uygulandı (geometrik harman, t=0.5).');

	// 6) Tilt (dummy)
	let tilt = { ...core };
	let tiltShift = 0.0;
	if (!inputs.tilt) logs.push('Tilt sinyali yok; 0 etkisi uygulandı.');
	if (Math.abs(tiltShift) > clamps.maxTilt) { tiltShift = Math.sign(tiltShift) * clamps.maxTilt; diag.warnings.push('Tilt clamp uygulandı.'); }

	// 7) Posterior
	const post = (() => {
		const a = weights.prior * priorBTTS.pVar + weights.pois * core.pVar + weights.calib * calib.pVar + weights.tilt * tilt.pVar;
		const b = weights.prior * priorBTTS.pYok + weights.pois * core.pYok + weights.calib * calib.pYok + weights.tilt * tilt.pYok;
		const Z = a + b;
		return { pVar: a / Z, pYok: b / Z };
	})();

	// 8) Fair, Edge, Kelly
	const fair = { Var: 1 / Math.max(post.pVar, EPS), Yok: 1 / Math.max(post.pYok, EPS) };
	const mkt = { Var: priorBTTS.pVar, Yok: priorBTTS.pYok };
	const odds = priorBTTS.odds;
	const edge = { Var: post.pVar - mkt.Var, Yok: post.pYok - mkt.Yok };
	const kelly = { Var: kellyStake(post.pVar, odds[0]), Yok: kellyStake(post.pYok, odds[1]) };

	// 9) Acceptance
	const in01 = post.pVar >= -1e-9 && post.pVar <= 1 + 1e-9 && post.pYok >= -1e-9 && post.pYok <= 1 + 1e-9;
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs((post.pVar + post.pYok) - 1) < 1e-6,
		fair_odds_correct: Math.abs(fair.Var * post.pVar - 1) < 1e-9 && Math.abs(fair.Yok * post.pYok - 1) < 1e-9,
		tilt_within_clamp: Math.abs(tiltShift) <= clamps.maxTilt + 1e-9,
		lambda_within_clamp:
			Math.abs(muAdj - mu0) / Math.max(mu0, EPS) <= clamps.maxLambdaShift + 1e-9 &&
			Math.abs(nuAdj - nu0) / Math.max(nu0, EPS) <= clamps.maxLambdaShift + 1e-9
	};
	if (state.minute > 85 && (muAdj + nuAdj) > 3.2) diag.warnings.push('Zaman uyumsuzluğu: dakika>85 ama μ+ν yüksek görünüyor.');
	if (!diag.acceptance.posterior_values_in_0_1 || !diag.acceptance.sum_posterior_equals_1_for_multiway) diag.warnings.push('Acceptance kriterleri sağlanamadı.');

	// 10) Çıktı
	const result = {
		posterior: { Var: post.pVar, Yok: post.pYok },
		fair, edge, kelly,
		lambdas: { mu_home_FT: muAdj, nu_away_FT: nuAdj, lambda_total_FT: muAdj + nuAdj, ewma_rho: ewmaRho },
		diag, logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateBTTS(inputs) { return estimateBTTSModel(inputs); }

export function getBTTSTable(result) {
	if (!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Karşılıklı Gol (FT)</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
		<tr><td>Var</td><td>${((result.posterior.Var||0)*100).toFixed(2)}</td><td>${(result.fair.Var||0).toFixed(2)}</td></tr>
		<tr><td>Yok</td><td>${((result.posterior.Yok||0)*100).toFixed(2)}</td><td>${(result.fair.Yok||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance
export function acceptanceBTTS(result) {
	if (!result || !result.diag || !result.diag.acceptance) return false;
	const a = result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestBTTS() {
	const sample = {
		BTTS: { var: 1.80, yok: 1.95 },
		FT_OU: { over: 1.95, under: 1.85, line: 2.5 },
		state: { minute: 15, score: { home: 0, away: 0 }, reds: { home: 0, away: 0 }, stoppage_expected_min: 5 }
	};
	const res = estimateBTTSModel(sample);
	return { ok: acceptanceBTTS(res), diag: res.diag, logs: res.logs };
}
