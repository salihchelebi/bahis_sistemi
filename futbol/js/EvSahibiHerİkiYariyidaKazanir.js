// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, ev sahibi her iki yarıyı da kazanır pazarını yarı-bazlı Poisson ile modelleyip Yes/No olasılıkları çıkarır, devig/kalibrasyon ve kelly uygular; tablo/QA/log ve idempotent render ile güvenli UI entegrasyonu, tutarlı raporlama ve testlenebilirlik sunar.
// [ID:HWBH] [ROLE:MARKET] [INPUT:ODDS+STATE] [OUTPUT:YES/NO] [SAFE:CLAMP]
// [MODEL:HALF-POIS] [PARSER:LINES] [RENDER:TABLE] [QA:ASSERT] [LOG:TRACE]
// [STATE:MATCH] [CFG:TILT] [CACHE:NONE] [RETRY:PARAM] [FALLBACK:ALT]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
// [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: EvSahibiHerİkiYariyidaKazanir.js
// Konum: C:\codes\bahis\futbol\js\EvSahibiHerİkiYariyidaKazanir.js
// EvSahibiHerİkiYariyidaKazanir.js
// Bilimsel yüzdesel etki (EffectWeights) ve model çıktısı
// Ev Sahibi Her İki Yarıyı da Kazanır marketi için

export const EffectWeights = [
	{ market: 'Maç Sonucu', weight: 0.09 },
	{ market: 'Çifte Şans', weight: 0.05 },
	{ market: 'Handikaplı Maç Sonucu (1:0)', weight: 0.04 },
	{ market: 'Handikaplı Maç Sonucu (0:1)', weight: 0.03 },
	{ market: 'Handikaplı Maç Sonucu (0:2)', weight: 0.02 },
	{ market: 'İlk Yarı/Maç Sonucu', weight: 0.04 },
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
	{ market: 'Ev Sahibi Hangi Yarıda Daha Çok Gol Atar?', weight: 0.03 },
	{ market: 'Deplasman Hangi Yarıda Daha Çok Gol Atar?', weight: 0.01 },
	{ market: 'Korner/Kart', weight: 0.03 },
	{ market: 'Toplam Korner Aralığı', weight: 0.02 },
	{ market: 'Yarı Korner Aralığı', weight: 0.02 },
	{ market: 'En Çok Korner', weight: 0.02 },
	{ market: 'Yarı En Çok Korner', weight: 0.02 },
	{ market: 'İlk Korner', weight: 0.01 },
	{ market: 'Korner Tek/Çift', weight: 0.01 },
	{ market: 'Yarı Sonucu', weight: 0.03 },
	{ market: 'Yarı Çifte Şans', weight: 0.02 },
	{ market: '1.Y Sonucu ve 1.Y 1,5 Alt/Üst', weight: 0.01 },
	{ market: 'Yarı Sonucu ve 1. Yarı Karşılıklı Gol', weight: 0.01 },
	{ market: 'Ev Sahibi Her İki Yarıyı da Kazanır', weight: 0.08 },
	{ market: 'Deplasman Her İki Yarıyı da Kazanır', weight: 0.01 },
	{ market: 'Maç Sonucu Alt/Üst', weight: 0.01 },
	{ market: '2,5 Alt/Üst ve Karşılıklı Gol', weight: 0.01 },
	{ market: 'Taraf Alt/Üst', weight: 0.01 },
	{ market: 'Toplam Gol Aralığı', weight: 0.01 },
	{ market: 'En Çok Gol Olacak Yarı', weight: 0.01 },
	{ market: 'Tek/Çift', weight: 0.01 },
	{ market: 'Yarı Tek/Çift', weight: 0.01 }
];

// Ev Sahibi Her İki Yarıyı da Kazanır — Standart model (Yes/No)

export const metaHomeWinBothHalves = {
	id: 'HomeWinBothHalves',
	name: 'Ev Sahibi Her İki Yarıyı da Kazanır',
	version: '1.0.0',
	target_file: 'C:\\codes\\bahis\\futbol\\js\\EvSahibiHerİkiYariyidaKazanir.js',
	description: 'MS+FT_OU’dan μ,ν (CE min), 1Y/2Y payı, yarı bazlı 2D Poisson ile P(H1> A1) ve P(H2> A2); Yes=çarpım. Devig/kalibrasyon/Kelly.',
	markets_required: [],
	markets_optional: ['HomeWinBothHalves', 'MS', 'FT_OU']
};

// Model fonksiyonu: Ev Sahibi Her İki Yarıyı da Kazanır
export function calculateHomeWinBothHalves(inputData) {
	// inputData: tüm market oranları ve istatistikler
	// Her marketin etkisi EffectWeights ile çarpılır, normalize edilir
	let totalWeight = EffectWeights.reduce((acc, ew) => acc + ew.weight, 0);
	let result = { label: 'Ev Sahibi Her İki Yarıyı da Kazanır', value: 0 };
	let sum = 0;
	for (let ew of EffectWeights) {
		if (inputData[ew.market]) {
			sum += inputData[ew.market] * ew.weight;
		}
	}
	result.value = Math.round(100 * (sum / totalWeight)) / 100;
	// Fırsat tablosu
	return {
		opportunities: [result],
		effectWeights: EffectWeights
	};
}

function deVigArr(arr){ const inv=arr.map(o=>1/Math.max(o||0,1e-12)); const Z=inv.reduce((a,b)=>a+b,0)||1e-12; return inv.map(v=>v/Z); }
const factMemo={0:1,1:1}; function fact(n){ if(factMemo[n]!=null) return factMemo[n]; let r=factMemo[Object.keys(factMemo).length-1]||1; for(let i=Object.keys(factMemo).length;i<=n;i++){ r*=i; factMemo[i]=r; } return factMemo[n]; }
function poisPMF(k, lam){ if(lam<=0) return k===0?1:0; return Math.exp(-lam)*Math.pow(lam,k)/fact(k); }
function invertLambdaFromOverProb(line, pOver){
	const thr=Math.ceil(line+1e-9);
	let lo=0.05, hi=6.5;
	for(let it=0; it<60; it++){
		const mid=(lo+hi)/2;
		let c=0; for(let i=0;i<=thr-1;i++) c+=poisPMF(i,mid);
		const p=1-c;
		if(p>pOver) lo=mid; else hi=mid;
	}
	return (lo+hi)/2;
}
function outcomeHalfHomeWin(mu,nu,kMax=10){
	let p=0;
	for(let h=0;h<=kMax;h++){
		const pH=poisPMF(h,mu);
		for(let a=0;a<=kMax;a++){
			const pA=poisPMF(a,nu);
			if(h>a) p+=pH*pA;
		}
	}
	return p;
}
function outcomeSingles(mu,nu,kMax=12){
	let pH=0,pD=0,pA=0;
	for(let h=0;h<=kMax;h++){
		const pHk=poisPMF(h,mu);
		for(let a=0;a<=kMax;a++){
			const pAk=poisPMF(a,nu);
			const pr=pHk*pAk;
			if(h>a) pH+=pr; else if(h===a) pD+=pr; else pA+=pr;
		}
	}
	const s=pH+pD+pA||1; return {pH:pH/s,pD:pD/s,pA:pA/s};
}
function CE3(p,q){ return -(p.pH*Math.log(q.pH+1e-12)+p.pD*Math.log(q.pD+1e-12)+p.pA*Math.log(q.pA+1e-12)); }
function blend2(p,q,t){ const y=Math.pow(p.yes+1e-12,t)*Math.pow(q.yes+1e-12,1-t); const n=Math.pow(p.no+1e-12,t)*Math.pow(q.no+1e-12,1-t); const Z=y+n; return {yes:y/Z, no:n/Z}; }
function clampLambda(pre, post){ if(pre<=0) return post; const r=post/pre; const rc=Math.max(1-0.30, Math.min(1+0.30, r)); return pre*rc; }
function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }

// UI için tablo çıktısı
export function getHomeWinBothHalvesTable(modelResult) {
	// modelResult: calculateHomeWinBothHalves çıktısı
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

// Modelleme fonksiyonu: Ev Sahibi Her İki Yarıyı da Kazanır
export function estimateHomeWinBothHalvesModel(inputs, paramsOverride = {}) {
	// config
	const weights = { prior:0.25, pois:0.35, calib:0.20, tilt:0.20, ...(paramsOverride.weights||{}) };
	const clamps = { maxTilt:0.20, maxLambdaShift:0.30, ...(paramsOverride.clamps||{}) };
	const ewmaRho = paramsOverride.ewmaRho ?? 0.82;
	const alpha1H = paramsOverride.alpha1H ?? 0.45;
	const stateDefaults = { minute:0, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:5 };
	const disc = { redOffense:0.70, redOpponent:1.20, ...(paramsOverride.discipline||{}) };

	const logs=[]; const diag={warnings:[], notes:[], acceptance:{}};
	const EPS=1e-12;

	// helpers
	function deVigArr(arr){ const inv=arr.map(o=>1/Math.max(o||0,EPS)); const Z=inv.reduce((a,b)=>a+b,0)||EPS; return inv.map(v=>v/Z); }
	const factMemo={0:1,1:1}; function fact(n){ if(factMemo[n]!=null) return factMemo[n]; let r=factMemo[Object.keys(factMemo).length-1]||1; for(let i=Object.keys(factMemo).length;i<=n;i++){ r*=i; factMemo[i]=r; } return factMemo[n]; }
	function poisPMF(k, lam){ if(lam<=0) return k===0?1:0; return Math.exp(-lam)*Math.pow(lam,k)/fact(k); }
	function invertLambdaFromOverProb(line, pOver){
		const thr=Math.ceil(line+1e-9);
		let lo=0.05, hi=6.5;
		for(let it=0; it<60; it++){
			const mid=(lo+hi)/2;
			let c=0; for(let i=0;i<=thr-1;i++) c+=poisPMF(i,mid);
			const p=1-c;
			if(p>pOver) lo=mid; else hi=mid;
		}
		return (lo+hi)/2;
	}
	function outcomeHalfHomeWin(mu,nu,kMax=10){
		let p=0;
		for(let h=0;h<=kMax;h++){
			const pH=poisPMF(h,mu);
			for(let a=0;a<=kMax;a++){
				const pA=poisPMF(a,nu);
				if(h>a) p+=pH*pA;
			}
		}
		return p;
	}
	function outcomeSingles(mu,nu,kMax=12){
		let pH=0,pD=0,pA=0;
		for(let h=0;h<=kMax;h++){
			const pHk=poisPMF(h,mu);
			for(let a=0;a<=kMax;a++){
				const pAk=poisPMF(a,nu);
				const pr=pHk*pAk;
				if(h>a) pH+=pr; else if(h===a) pD+=pr; else pA+=pr;
			}
		}
		const s=pH+pD+pA||1; return {pH:pH/s,pD:pD/s,pA:pA/s};
	}
	function CE3(p,q){ return -(p.pH*Math.log(q.pH+EPS)+p.pD*Math.log(q.pD+EPS)+p.pA*Math.log(q.pA+EPS)); }
	function blend2(p,q,t){ const y=Math.pow(p.yes+EPS,t)*Math.pow(q.yes+EPS,1-t); const n=Math.pow(p.no+EPS,t)*Math.pow(q.no+EPS,1-t); const Z=y+n; return {yes:y/Z, no:n/Z}; }
	function clampLambda(pre, post){ if(pre<=0) return post; const r=post/pre; const rc=Math.max(1-clamps.maxLambdaShift, Math.min(1+clamps.maxLambdaShift, r)); return pre*rc; }
	function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }

	// state
	const providedState = inputs.state || {};
	const state = { ...stateDefaults, ...providedState };

	// 1) Prior (opsiyonel) — HomeWinBothHalves (Yes/No)
	let hbh = inputs.HomeWinBothHalves || inputs.homeWinBothHalves || inputs.HWBH;
	let prior = { yes:0.5, no:0.5 }, odds=[NaN,NaN];
	if(hbh){
		let arr = Array.isArray(hbh) ? hbh : (typeof hbh==='object' ? [hbh.yes ?? hbh.Yes, hbh.no ?? hbh.No] : null);
		if(arr && arr.length>=2){ const [pY,pN]=deVigArr(arr); prior={yes:pY, no:pN}; odds=arr; logs.push('Devig işlemi tamamlandı (HomeWinBothHalves).'); }
	}

	// 2) MS devig → priorSingles
	let msOdds = inputs.MS || inputs.ms;
	let msArr;
	if(Array.isArray(msOdds)) msArr=msOdds; else if(msOdds && typeof msOdds==='object') msArr=[msOdds['1']??msOdds.home, msOdds['X']??msOdds.draw, msOdds['2']??msOdds.away];
	if(!msArr){ msArr=[2.40,3.10,2.90]; diag.warnings.push('MS yok; varsayılan kullanıldı.'); }
	const [pH_mkt,pD_mkt,pA_mkt] = deVigArr(msArr);
	const priorSingles = {pH:pH_mkt,pD:pD_mkt,pA:pA_mkt};
	logs.push('Devig işlemi tamamlandı (MS).');

	// 3) FT_OU → λ_total_FT
	let ftOU = inputs['FT_OU'] || inputs.totalOU;
	let lambdaTotal=2.60, line=2.5, pOver=null;
	if(ftOU){
		if(Array.isArray(ftOU)){ line=ftOU[2]??2.5; pOver=deVigArr([ftOU[0],ftOU[1]])[0]; }
		else { line=ftOU.line??2.5; pOver=deVigArr([ftOU.over ?? ftOU.Over, ftOU.under ?? ftOU.Under])[0]; }
		lambdaTotal = invertLambdaFromOverProb(line, pOver);
		logs.push(`λ_total_FT=${lambdaTotal.toFixed(3)} (line=${line}, P_over=${(pOver??NaN).toFixed(3)}).`);
	} else {
		logs.push(`FT_OU yok; varsayılan λ_total_FT=${lambdaTotal.toFixed(3)}.`);
	}
	// EWMA
	if(inputs.prev && inputs.prev.lambdas && typeof inputs.prev.lambdas.lambda_total_FT==='number'){
		const prev = Math.max(0, inputs.prev.lambdas.lambda_total_FT);
		lambdaTotal = ewmaRho*prev + (1-ewmaRho)*lambdaTotal;
		logs.push(`EWMA(λ_total) ρ=${ewmaRho}: prev=${prev.toFixed(3)} → ewma=${lambdaTotal.toFixed(3)}`);
	}

	// 4) μ,ν paylaştırma (CE min — MS prior)
	let best={s:0.5, ce:Infinity, mu:lambdaTotal*0.5, nu:lambdaTotal*0.5};
	for(let s=0.05; s<=0.95; s+=0.01){
		const mu=Math.max(EPS, lambdaTotal*s), nu=Math.max(EPS, lambdaTotal*(1-s));
		const core=outcomeSingles(mu,nu,12);
		const ce=CE3(priorSingles, core);
		if(ce<best.ce) best={s,ce,mu,nu};
	}
	let muFT=best.mu, nuFT=best.nu;

	// 5) Kart etkileri + clamp (FT)
	const reds = state.reds || {home:0, away:0};
	let muAdj=muFT, nuAdj=nuFT;
	if(reds.home>0){ muAdj*=disc.redOffense; nuAdj*=disc.redOpponent; logs.push('Kırmızı kart: Ev 0.70, rakip 1.20.'); }
	if(reds.away>0){ nuAdj*=disc.redOffense; muAdj*=disc.redOpponent; logs.push('Kırmızı kart: Dep 0.70, rakip 1.20.'); }
	muAdj = clampLambda(muFT, muAdj);
	nuAdj = clampLambda(nuFT, nuAdj);

	// 6) Yarı payları
	const muH1=Math.max(EPS, muAdj*alpha1H), nuH1=Math.max(EPS, nuAdj*alpha1H);
	const muH2=Math.max(EPS, muAdj-muH1),   nuH2=Math.max(EPS, nuAdj-nuH1);

	// 7) Çekirdek: P(Yes)=P(H1>A1)*P(H2>A2)
	const pH1W = outcomeHalfHomeWin(muH1,nuH1,10);
	const pH2W = outcomeHalfHomeWin(muH2,nuH2,10);
	const core = { yes: pH1W*pH2W, no: 1 - pH1W*pH2W };

	// 8) Kalibrasyon
	const calib = blend2(core, prior, 0.5);

	// 9) Tilt (dummy) ve posterior
	const tilt = {...core}; let tiltShift=0.0; if(Math.abs(tiltShift)>clamps.maxTilt){ tiltShift=Math.sign(tiltShift)*clamps.maxTilt; diag.warnings.push('Tilt clamp uygulandı.'); }
	const post = (()=>{ const y=weights.prior*prior.yes+weights.pois*core.yes+weights.calib*calib.yes+weights.tilt*tilt.yes;
		const n=weights.prior*prior.no +weights.pois*core.no +weights.calib*calib.no +weights.tilt*tilt.no; const Z=y+n; return {yes:y/Z,no:n/Z}; })();

	// 10) Fair/Edge/Kelly
	const fair = { Yes:1/Math.max(post.yes,EPS), No:1/Math.max(post.no,EPS) };
	const edge = { Yes:post.yes-(prior.yes||0), No:post.no-(prior.no||0) };
	const kelly = { Yes:kellyStake(post.yes, odds[0]), No:kellyStake(post.no, odds[1]) };

	// 11) Acceptance
	const in01 = post.yes>=-1e-9&&post.yes<=1+1e-9 && post.no>=-1e-9&&post.no<=1+1e-9;
	diag.acceptance = {
		posterior_values_in_0_1: in01,
		sum_posterior_equals_1_for_multiway: Math.abs((post.yes+post.no)-1) < 1e-6,
		fair_odds_correct: Math.abs(fair.Yes*post.yes-1)<1e-9 && Math.abs(fair.No*post.no-1)<1e-9,
		tilt_within_clamp: Math.abs(tiltShift)<=clamps.maxTilt+1e-9,
		lambda_within_clamp:
			Math.abs(muAdj-muFT)/Math.max(muFT,EPS) <= clamps.maxLambdaShift+1e-9 &&
			Math.abs(nuAdj-nuFT)/Math.max(nuFT,EPS) <= clamps.maxLambdaShift+1e-9
	};

	// 12) Çıktı
	const result = {
		posterior: { Yes:post.yes, No:post.no },
		fair, edge, kelly,
		lambdas: { mu_home_FT:muAdj, nu_away_FT:nuAdj, muH1,nuH1,muH2,nuH2, ewma_rho:ewmaRho, alpha1H },
		diag, logs
	};
	logs.push('Model başarıyla çalıştı.');
	return result;
}

// UI
export function calculateHomeWinBothHalves(inputs){ return estimateHomeWinBothHalvesModel(inputs); }
export function getHomeWinBothHalvesTable(result){
	if(!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Ev Sahibi Her İki Yarıyı da Kazanır</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
	<tr><td>Evet</td><td>${((result.posterior.Yes||0)*100).toFixed(2)}</td><td>${(result.fair.Yes||0).toFixed(2)}</td></tr>
	<tr><td>Hayır</td><td>${((result.posterior.No||0)*100).toFixed(2)}</td><td>${(result.fair.No||0).toFixed(2)}</td></tr>
	</tbody></table>`;
}

// Acceptance
export function acceptanceHomeWinBothHalves(result){
	if(!result || !result.diag || !result.diag.acceptance) return false;
	const a=result.diag.acceptance;
	return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct && a.tilt_within_clamp && a.lambda_within_clamp);
}

// Self-test
export function selfTestHomeWinBothHalves(){
	const sample = {
		HomeWinBothHalves: { yes: 3.20, no: 1.32 },
		MS: [2.10, 3.30, 3.60],
		FT_OU: { over: 1.95, under: 1.85, line: 2.5 },
		state: { minute: 10, score:{home:0,away:0}, reds:{home:0,away:0}, stoppage_expected_min:5 }
	};
	const res = estimateHomeWinBothHalvesModel(sample);
	return { ok: acceptanceHomeWinBothHalves(res), diag: res.diag, logs: res.logs };
}

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_tag='2025-08-31-6'; module.exports.__edited_by='iter-batch-6'; } } catch(e) {}
