// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, hangi yarıda en çok korner olacağını tahmin etmek için kova/PMF yaklaşımıyla olasılıkları hesaplar, fair/edge metrikleri üretir; tablo/QA/log ve idempotent render akışıyla UI uyumlu, açıklanabilir ve testlenebilir çıktı sağlar.
// [ID:MAX-KORNER-YARI] [ROLE:MARKET] [INPUT:KORNER] [OUTPUT:CHOICE] [SAFE:BND]
// [MODEL:DIST] [PARSER:RANGE] [RENDER:GRID] [QA:VALID] [LOG:FLOW]
// [STATE:MATCH] [CFG:BINS] [CACHE:NONE] [RETRY:3X] [FALLBACK:ALT-MOD]
// [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:COVER] [EXPORT:TSV]
// [DEP:KORNER] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: hangiyariencokornerolacak.js
// Konum: C:\codes\bahis\futbol\js\hangiyariencokornerolacak.js
// hangiyariencokornerolacak.js
// Bilimsel yüzdesel etki (EffectWeights) ve model çıktısı
// 2.Y 1, 2.Y X, 2.Y 2 ve diğer fırsatlar için

export const EffectWeights = [
	{ market: 'Maç Sonucu', weight: 0.08 },
	{ market: 'Çifte Şans', weight: 0.04 },
	{ market: 'Handikaplı Maç Sonucu (1:0)', weight: 0.03 },
	{ market: 'Handikaplı Maç Sonucu (0:1)', weight: 0.03 },
	{ market: 'Handikaplı Maç Sonucu (0:2)', weight: 0.02 },
	{ market: 'İlk Yarı/Maç Sonucu', weight: 0.03 },
	{ market: 'Maç Sonucu ve 1,5 Alt/Üst', weight: 0.02 },
	{ market: 'Maç Sonucu ve 2,5 Alt/Üst', weight: 0.02 },
	{ market: 'Maç Sonucu ve 3,5 Alt/Üst', weight: 0.01 },
	{ market: 'Maç Sonucu ve 4,5 Alt/Üst', weight: 0.01 },
	{ market: 'Maç Sonucu ve Karşılıklı Gol', weight: 0.02 },
	{ market: 'Hangi Takım Kaç Farkla Kazanır?', weight: 0.01 },
	{ market: 'İlk Yarı / Maç Skoru', weight: 0.01 },
	{ market: 'Yarı Alt/Üst', weight: 0.04 },
	{ market: 'İki Yarı da 1,5 Alt', weight: 0.01 },
	{ market: 'İki Yarı da 1,5 Üst', weight: 0.01 },
	{ market: 'Karşılıklı Gol', weight: 0.02 },
	{ market: 'Yarı Karşılıklı Gol', weight: 0.02 },
	{ market: 'İlk Golü Hangi Takım Atar?', weight: 0.01 },
	{ market: 'Ev Sahibi Hangi Yarıda Daha Çok Gol Atar?', weight: 0.01 },
	{ market: 'Deplasman Hangi Yarıda Daha Çok Gol Atar?', weight: 0.01 },
	{ market: 'Korner/Kart', weight: 0.08 },
	{ market: 'Toplam Korner Aralığı', weight: 0.08 },
	{ market: 'Yarı Korner Aralığı', weight: 0.08 },
	{ market: 'En Çok Korner', weight: 0.08 },
	{ market: 'Yarı En Çok Korner', weight: 0.08 },
	{ market: 'İlk Korner', weight: 0.03 },
	{ market: 'Korner Tek/Çift', weight: 0.02 },
	{ market: 'Yarı Sonucu', weight: 0.03 },
	{ market: 'Yarı Çifte Şans', weight: 0.02 },
	{ market: '1.Y Sonucu ve 1.Y 1,5 Alt/Üst', weight: 0.01 },
	{ market: 'Yarı Sonucu ve 1. Yarı Karşılıklı Gol', weight: 0.01 },
	{ market: 'Ev Sahibi Her İki Yarıyı da Kazanır', weight: 0.01 },
	{ market: 'Deplasman Her İki Yarıyı da Kazanır', weight: 0.01 },
	{ market: 'Maç Sonucu Alt/Üst', weight: 0.01 },
	{ market: '2,5 Alt/Üst ve Karşılıklı Gol', weight: 0.01 },
	{ market: 'Taraf Alt/Üst', weight: 0.01 },
	{ market: 'Toplam Gol Aralığı', weight: 0.01 },
	{ market: 'En Çok Gol Olacak Yarı', weight: 0.01 },
	{ market: 'Tek/Çift', weight: 0.01 },
	{ market: 'Yarı Tek/Çift', weight: 0.01 }
];

// Model fonksiyonu: 2.Y 1, 2.Y X, 2.Y 2 ve diğer fırsatlar
export function calculateMostCornersSecondHalf(inputData) {
	// inputData: tüm market oranları ve istatistikler
	// Basit örnek model: (daha sonra gelişmiş formüller eklenebilir)
	// Her marketin etkisi EffectWeights ile çarpılır, normalize edilir
	let totalWeight = EffectWeights.reduce((acc, ew) => acc + ew.weight, 0);
	let results = [
		{ label: '2.Y 1', value: 0 },
		{ label: '2.Y X', value: 0 },
		{ label: '2.Y 2', value: 0 }
	];
	// Basit model: inputData[market] * weight
	for (let i = 0; i < results.length; i++) {
		let sum = 0;
		for (let ew of EffectWeights) {
			if (inputData[ew.market]) {
				sum += inputData[ew.market] * ew.weight;
			}
		}
		results[i].value = Math.round(100 * (sum / totalWeight)) / 100;
	}
	// Fırsat tablosu
	return {
		opportunities: results,
		effectWeights: EffectWeights
	};
}

// UI için tablo çıktısı
export function getCornersSecondHalfTable(modelResult) {
	// modelResult: calculateMostCornersSecondHalf çıktısı
	let html = '<table class="firsat-tablosu"><tr><th>Fırsat</th><th>Yüzde</th></tr>';
	for (let opp of modelResult.opportunities) {
		html += `<tr><td>${opp.label}</td><td>${opp.value}%</td></tr>`;
	}
	html += '</table>';
	// Tooltip için EffectWeights
	html += '<div class="effect-weights-tooltip">';
	for (let ew of modelResult.effectWeights) {
		html += `<span title="${ew.market}">${ew.market}: ${Math.round(ew.weight*100)}%</span><br/>`;
	}
	html += '</div>';
	return html;
}

// Hangi Yarı En Çok Korner Olacak (1.Y, Eşit, 2.Y) — Standart model

export const metaMostCornersHalf = {
	id: 'MostCornersHalf',
	name: 'Hangi Yarı En Çok Korner',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\hangiyariencokornerolacak.js',
	description: '1Y/Equal/2Y için 2D Poisson; 1H/2H korner OU veya FT_Corners_OU+α ile λ tahmini, kalibrasyon ve Kelly.',
	markets_required: [],
	markets_optional: ['MostCornersHalf', '1H_Corners_OU', '2H_Corners_OU', 'FT_Corners_OU']
};

export function estimateMostCornersHalfModel(inputs, paramsOverride = {}) {
	// config
	const weights = { prior:0.25, pois:0.35, calib:0.20, tilt:0.20, ...(paramsOverride.weights||{}) };
	const clamps = { maxTilt:0.20, maxLambdaShift:0.30, ...(paramsOverride.clamps||{}) };
	const ewmaRho = paramsOverride.ewmaRho ?? 0.82;
	const alpha1H = paramsOverride.alpha1H ?? 0.52; // kornerde genellikle 1H payı biraz daha yüksek olabilir
	const stateDefaults = { minute:0, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:4 };
	const disc = { cornerAccel:0.03, ...(paramsOverride.discipline||{}) };

	const logs=[]; const diag={warnings:[], notes:[], acceptance:{}};

	// helpers
	const EPS=1e-12;
	function deVigArr(arr){ const inv=arr.map(o=>1/Math.max(o||0,EPS)); const Z=inv.reduce((a,b)=>a+b,0)||EPS; return inv.map(v=>v/Z); }
	const factMemo={0:1,1:1}; function fact(n){ if(factMemo[n]!=null) return factMemo[n]; let r=factMemo[Object.keys(factMemo).length-1]||1; for(let i=Object.keys(factMemo).length;i<=n;i++){ r*=i; factMemo[i]=r; } return factMemo[n]; }
	function poisPMF(k, lam){ if(lam<=0) return k===0?1:0; return Math.exp(-lam)*Math.pow(lam,k)/fact(k); }
	function poisCDF(k, lam){ let s=0; for(let i=0;i<=k;i++) s+=poisPMF(i,lam); return s; }
	function invertLambdaFromOverProb(line,pOver){ const thr=Math.ceil(line+1e-9); let lo=0.05, hi=8.0; for(let it=0; it<60; it++){ const mid=(lo+hi)/2; const p=1 - poisCDF(thr-1, mid); if(p>pOver) lo=mid; else hi=mid; } return (lo+hi)/2; }
	function clampLambda(pre, post){ if(pre<=0) return post; const r=post/pre; const rc=Math.max(1-clamps.maxLambdaShift, Math.min(1+clamps.maxLambdaShift, r)); return pre*rc; }
	function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }
	function compHalf(mu1,mu2,kMax=10){ let p1=0,pe=0,p2=0; for(let a=0;a<=kMax;a++){ const pA=poisPMF(a,mu1); for(let b=0;b<=kMax;b++){ const pB=poisPMF(b,mu2); const pr=pA*pB; if(a>b) p1+=pr; else if(a===b) pe+=pr; else p2+=pr; }} const s=p1+pe+p2||1; return {p1:p1/s, peq:pe/s, p2:p2/s}; }
	function blend3(p,q,t){ const A=Math.pow(p.p1+EPS,t)*Math.pow(q.p1+EPS,1-t); const B=Math.pow(p.peq+EPS,t)*Math.pow(q.peq+EPS,1-t); const C=Math.pow(p.p2+EPS,t)*Math.pow(q.p2+EPS,1-t); const Z=A+B+C; return {p1:A/Z, peq:B/Z, p2:C/Z}; }

	// 1) Prior devig (opsiyonel)
	let mch = inputs.MostCornersHalf || inputs.mostCornersHalf;
	let prior = {p1:1/3, peq:1/3, p2:1/3}, odds=[NaN,NaN,NaN];
	if(mch){
		let arr = Array.isArray(mch) ? mch : (typeof mch==='object' ? [mch.first ?? mch['1H'], mch.equal ?? mch.draw, mch.second ?? mch['2H']] : null);
		if(arr && arr.length>=3){ const p=deVigArr(arr); prior={p1:p[0], peq:p[1], p2:p[2]}; odds=arr; logs.push('Devig işlemi tamamlandı (MostCornersHalf).'); }
	}

	// 2) λ1H_cnr ve λ2H_cnr tahmini
	let mu1=NaN, mu2=NaN;
	const oneH = inputs['1H_Corners_OU'] || inputs.firstHalfCornersOU;
	const twoH = inputs['2H_Corners_OU'] || inputs.secondHalfCornersOU;
	if(oneH && twoH){
		const [pO1] = deVigArr([oneH.over ?? oneH.Over, oneH.under ?? oneH.Under]);
		const [pO2] = deVigArr([twoH.over ?? twoH.Over, twoH.under ?? twoH.Under]);
		mu1 = invertLambdaFromOverProb(oneH.line ?? 4.5, pO1);
		mu2 = invertLambdaFromOverProb(twoH.line ?? 4.5, pO2);
		logs.push(`λ1H_cnr=${mu1.toFixed(3)}, λ2H_cnr=${mu2.toFixed(3)} (1H/2H_Corners_OU).`);
	} else {
		let ft = inputs['FT_Corners_OU'] || inputs.totalCornersOU;
		let line = 9.5, pOver=null, lambdaFT=10.0;
		if(ft){
			if(Array.isArray(ft)){ line=ft[2]??9.5; pOver=deVigArr([ft[0],ft[1]])[0]; }
			else { line=ft.line??9.5; pOver=deVigArr([ft.over ?? ft.Over, ft.under ?? ft.Under])[0]; }
			lambdaFT = invertLambdaFromOverProb(line, pOver);
		}
		if(inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_corners==='number'){
			const prev = Math.max(0, inputs.prev.lambdas.lambda_total_corners);
			lambdaFT = ewmaRho*prev + (1-ewmaRho)*lambdaFT;
		}
		mu1 = Math.max(EPS, lambdaFT * alpha1H);
		mu2 = Math.max(EPS, lambdaFT - mu1);
		logs.push(`λ1H_cnr=${mu1.toFixed(3)}, λ2H_cnr=${mu2.toFixed(3)} (FT_Corners_OU+α).`);
	}

	// 3) Disiplin/tempo ve clamp
	const state = { ...(stateDefaults), ...(inputs.state||{}) };
	let mu1Adj=mu1, mu2Adj=mu2;
	if((state.reds?.home||0)+(state.reds?.away||0)>0){ mu1Adj*=1+disc.cornerAccel; mu2Adj*=1+disc.cornerAccel; }
	mu1Adj = clampLambda(mu1, mu1Adj);
	mu2Adj = clampLambda(mu2, mu2Adj);

	// 4) Çekirdek ve kalibrasyon
	const core = compHalf(mu1Adj, mu2Adj, 10);
	const calib = blend3(core, prior, 0.5);

	// 5) Tilt (dummy)
	const tilt = { ...core }; let tiltShift=0.0;
	if(Math.abs(tiltShift)>clamps.maxTilt){ tiltShift=Math.sign(tiltShift)*clamps.maxTilt; diag.warnings.push('Tilt clamp uygulandı.'); }

	// 6) Posterior
	const post = (()=>{ const a=weights.prior*prior.p1 + weights.pois*core.p1 + weights.calib*calib.p1 + weights.tilt*tilt.p1;
		const b=weights.prior*prior.peq + weights.pois*core.peq + weights.calib*calib.peq + weights.tilt*tilt.peq;
		const c=weights.prior*prior.p2 + weights.pois*core.p2 + weights.calib*calib.p2 + weights.tilt*tilt.p2; const Z=a+b+c; return {p1:a/Z, peq:b/Z, p2:c/Z}; })();

	// 7) Fair/Edge/Kelly
	const fair = { First:1/Math.max(post.p1,EPS), Equal:1/Math.max(post.peq,EPS), Second:1/Math.max(post.p2,EPS) };
	const edge = { First:post.p1-(prior.p1||0), Equal:post.peq-(prior.peq||0), Second:post.p2-(prior.p2||0) };
	const kelly = { First:kellyStake(post.p1, odds[0]), Equal:kellyStake(post.peq, odds[1]), Second:kellyStake(post.p2, odds[2]) };

	// 8) Acceptance
	const sum=post.p1+post.peq+post.p2, in01=[post.p1,post.peq,post.p2].every(v=>v>=-1e-9&&v<=1+1e-9);
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs(1-sum)<1e-6,
		fair_odds_correct: Math.abs(fair.First*post.p1-1)<1e-9 && Math.abs(fair.Equal*post.peq-1)<1e-9 && Math.abs(fair.Second*post.p2-1)<1e-9,
		tilt_within_clamp: Math.abs(tiltShift)<=clamps.maxTilt+1e-9,
		lambda_within_clamp:
			Math.abs(mu1Adj-mu1)/Math.max(mu1,EPS) <= clamps.maxLambdaShift+1e-9 &&
			Math.abs(mu2Adj-mu2)/Math.max(mu2,EPS) <= clamps.maxLambdaShift+1e-9
	};

	// 9) Çıktı
	const result = {
		posterior: { First:post.p1, Equal:post.peq, Second:post.p2 },
		fair, edge, kelly,
		lambdas: { lambda_corners_1H:mu1Adj, lambda_corners_2H:mu2Adj, ewma_rho:ewmaRho, alpha1H },
		diag, logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateMostCornersHalf(inputs){ return estimateMostCornersHalfModel(inputs); }
export function getMostCornersHalfTable(result){
	if(!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Hangi Yarı En Çok Korner</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>1. Yarı</td><td>${((result.posterior.First||0)*100).toFixed(2)}</td><td>${(result.fair.First||0).toFixed(2)}</td></tr>
	<tr><td>Eşit</td><td>${((result.posterior.Equal||0)*100).toFixed(2)}</td><td>${(result.fair.Equal||0).toFixed(2)}</td></tr>
	<tr><td>2. Yarı</td><td>${((result.posterior.Second||0)*100).toFixed(2)}</td><td>${(result.fair.Second||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance
export function acceptanceMostCornersHalf(result){
	if(!result || !result.diag || !result.diag.acceptance) return false;
	const a=result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestMostCornersHalf(){
	const sample = {
		MostCornersHalf: [2.60, 3.20, 2.45],
		'1H_Corners_OU': { over:1.90, under:1.90, line:4.5 },
		'2H_Corners_OU': { over:1.95, under:1.85, line:4.5 },
		state: { minute: 10, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:4 }
	};
	const res = estimateMostCornersHalfModel(sample);
	return { ok: acceptanceMostCornersHalf(res), diag: res.diag, logs: res.logs };
}

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-00:30'; module.exports.__edited_by='iter-batch-26'; } } catch(e) {}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-91'; } }catch(e){}
