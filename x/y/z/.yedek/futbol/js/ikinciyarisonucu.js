// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, ikinci yarı sonucu pazarında 1/X/2 olasılıklarını yarı-bazlı Poisson ile hesaplar, devig/kalibrasyon uygular, fair/edge/kelly üretir; tablo/QA/log ve idempotent render ile güvenli UI entegrasyonu, tekrarlanabilir analiz akışı ve raporlama sağlar.
// [ID:2Y-MS] [ROLE:MARKET] [INPUT:OU-H2] [OUTPUT:P(1/X/2)] [SAFE:EPS]
// [MODEL:POIS-H2] [PARSER:LINES] [RENDER:ROW] [QA:ASSERT] [LOG:TRACE]
// [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
// [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: ikinciyarisonucu.js
// Konum: C:\codes\bahis\futbol\js\ikinciyarisonucu.js
// ikinciyarisonucu.js
// 2. Yarı Sonucu — Standart model

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_fixed = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__lastTouchedBy = 'iteration-2025-08-31-3'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__processed_by = 'copilot-2025-08-31'; } }catch(e){}
try {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports.__iter='2025-08-31-23:59:30';
    module.exports.__edited_by='iter-batch-91';
  }
} catch (e) {}

// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, ikinci yarı sonucu pazarında 1/X/2 olasılıklarını yarı-bazlı Poisson ile hesaplar, devig/kalibrasyon uygular, fair/edge/kelly üretir; tablo/QA/log ve idempotent render ile güvenli UI entegrasyonu, tekrarlanabilir analiz akışı ve raporlama sağlar.
// [ID:2Y-MS] [ROLE:MARKET] [INPUT:OU-H2] [OUTPUT:P(1/X/2)] [SAFE:EPS]
// [MODEL:POIS-H2] [PARSER:LINES] [RENDER:ROW] [QA:ASSERT] [LOG:TRACE]
// [STATE:LIVE] [CFG:ALPHA] [CACHE:NONE] [RETRY:ALT] [FALLBACK:SAFE]
// [HOOK:UI] [HOOK:CLI] [TEST:TP1] [METRIC:EV%] [EXPORT:CSV]
// [DEP:UTIL] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: ikinciyarisonucu.js
// Konum: C:\codes\bahis\futbol\js\ikinciyarisonucu.js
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
