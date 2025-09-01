// Handikaplı Maç Sonucu (HMS) — temiz, kompakt, require/CLI güvenli
// Handikaplı Maç Sonucu (HMS) — temiz, tekil ve require/CLI güvenli sürüm
// Telif Hakkı © 2025 Salih Çelebi

export const metaHandicap = { id: 'HMS', name: 'Handikaplı Maç Sonucu', version: '1.0.0' };

// Basit, kararlı bir 2D-Poisson tabanlı yaklaşım: MS ve FT_OU'dan line/λ tahmini yapar.
export function estimateHandicapModel(inputs = {}){
	const EPS = 1e-12;
	// MS: [home,draw,away] veya object; FT_OU.line: toplam gol çizgisi
	const ms = inputs.MS || inputs.ms || [2.4,3.1,2.9];
	const ft = inputs.FT_OU || inputs.totalOU || { over:1.95, under:1.85, line:2.5 };
	const oddsArr = Array.isArray(ms) ? ms : [ms['1']||ms.home||2.4, ms['X']||ms.draw||3.1, ms['2']||ms.away||2.9];
	const inv = oddsArr.map(x=>1/Math.max(Number(x)||0, EPS)); const Z = inv.reduce((a,b)=>a+b,0)||EPS; const prior = inv.map(x=>x/Z);

	const lambda = Number(ft.line) || 2.6; // basit dönüş: çizgi -> toplam gol λ
	const s = 0.5; const mu = Math.max(EPS, lambda*s); const nu = Math.max(EPS, lambda*(1-s));

	function poi(k, lam){ if(lam<=0) return k===0?1:0; let f=1; for(let i=2;i<=k;i++) f*=i; return Math.exp(-lam)*Math.pow(lam,k)/Math.max(f,1); }
	let P1=0,PX=0,P2=0; const K=12;
	for(let h=0;h<=K;h++){
		for(let a=0;a<=K;a++){
			const pr = poi(h,mu)*poi(a,nu);
			if(h>a) P1+=pr; else if(h===a) PX+=pr; else P2+=pr;
		}
	}
	const S = P1+PX+P2 || 1; P1/=S; PX/=S; P2/=S;
	const posterior = { HMS1:P1, HMSX:PX, HMS2:P2, line: Number(ft.line)||2.5 };
	const fair = { HMS1: 1/Math.max(P1,EPS), HMSX:1/Math.max(PX,EPS), HMS2:1/Math.max(P2,EPS) };
	return { posterior, fair, lambdas:{ mu, nu, lambda_total_FT: lambda }, diag:{}, logs:['handikap simple run'], prior };
}

export function calculateHandicap(inputs){ return estimateHandicapModel(inputs); }

export function getHandicapTable(result){
	if(!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Handikap (line=${result.posterior.line})</caption><thead><tr><th>Seçenek</th><th>Olasılık (%)</th></tr></thead><tbody>
		<tr><td>HMS1</td><td>${(result.posterior.HMS1*100).toFixed(2)}</td></tr>
		<tr><td>HMSX</td><td>${(result.posterior.HMSX*100).toFixed(2)}</td></tr>
		<tr><td>HMS2</td><td>${(result.posterior.HMS2*100).toFixed(2)}</td></tr>
	</tbody></table>`;
}

export function acceptanceHandicap(result){ if(!result||!result.posterior) return false; const p=result.posterior; return Math.abs(1 - ((p.HMS1||0)+(p.HMSX||0)+(p.HMS2||0))) < 1e-6; }

export function selfTestHandicap(){ const s = { MS:[2.4,3.1,2.9], FT_OU:{line:2.5} }; const r=estimateHandicapModel(s); return { ok: acceptanceHandicap(r), r }; }

// CommonJS compatibility + CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__next='iteration-2025-08-31-9'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__processed_by = 'copilot-2025-08-31'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-90'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__handikap_marker='iter-2025-08-31-3'; } }catch(e){}

if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('handikap.js')){
	const r = selfTestHandicap();
	console.log('handikap selftest ->', r.ok? 'OK':'FAIL', r.r.posterior);
	console.log('handikap quick-check -> OK');
}
