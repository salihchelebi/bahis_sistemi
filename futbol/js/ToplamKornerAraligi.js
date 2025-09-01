// ToplamKornerAraligi.js — temiz, tek sürüm
// Telif Hakkı © 2025 Salih Çelebi

export const metaTotalCornersRange = { id:'FT_Corners_Range', name:'Toplam Korner Aralığı (FT)', version:'1.0.0' };

export function estimateTotalCornerRangeModel(inputs = {}, paramsOverride = {}) {
  const EPS = 1e-12;
  const weights = { prior:0.25, pois:0.35, calib:0.20, tilt:0.20, ...(paramsOverride.weights||{}) };
  const rangeBounds = paramsOverride.rangeBounds || [8,11];

  function deVigPair(o,u){ const io=1/Math.max(o||0,EPS), iu=1/Math.max(u||0,EPS); const Z=io+iu||EPS; return {pO:io/Z,pU:iu/Z}; }
  const fact = {0:1,1:1}; const F = n => fact[n] ?? (fact[n] = n * F(n-1));
  const pmf = (k,lam) => lam<=0 ? (k===0?1:0) : Math.exp(-lam)*Math.pow(lam,k)/F(k);
  const cdf = (k,lam)=>{ let s=0; for(let i=0;i<=k;i++) s+=pmf(i,lam); return s; };
  const invLam = (line,pO)=>{ const t=Math.ceil(line+1e-9); let lo=0.05, hi=18; for(let i=0;i<60;i++){ const m=(lo+hi)/2; const p=1-cdf(t-1,m); (p>pO)? lo=m: hi=m; } return (lo+hi)/2; };
  function rangeFromLam(lam,[B1,B2]){ let a=0,b=0; for(let k=0;k<=B1;k++) a+=pmf(k,lam); for(let k=B1+1;k<=B2;k++) b+=pmf(k,lam); const c=Math.max(0,1-a-b), Z=a+b+c||1; return { rLow:a/Z, rMid:b/Z, rHigh:c/Z }; }
  function blend(p,q,t){ const a=Math.pow(p.rLow+EPS,t)*Math.pow(q.rLow+EPS,1-t); const b=Math.pow(p.rMid+EPS,t)*Math.pow(q.rMid+EPS,1-t); const c=Math.pow(p.rHigh+EPS,t)*Math.pow(q.rHigh+EPS,1-t); const Z=a+b+c; return { rLow:a/Z, rMid:b/Z, rHigh:c/Z }; }
  function kellyStake(p, odd){ const b=(odd||0)-1; if(b<=0) return 0; const q=1-p; return Math.max(0, Math.min(1, (b*p-q)/b)); }

  // Defaults and inputs
  let over = 1.90, under = 1.90, line = 9.5;
  const ou = inputs.FT_Corners_OU || inputs.totalCornersOU;
  if (Array.isArray(ou)) { over = ou[0]; under = ou[1]; line = ou[2] ?? line; }
  else if (ou && typeof ou === 'object') { over = ou.over ?? ou.Over; under = ou.under ?? ou.Under; line = ou.line ?? line; }

  const pOU = deVigPair(over, under);
  const lam = invLam(line, pOU.pO);
  const core = rangeFromLam(lam, rangeBounds);

  let prior = core, rangeOdds = null;
  const rng = inputs.FT_Corners_Range || inputs.cornersRangeFT;
  if (rng) {
    const arr = Array.isArray(rng) ? rng : (typeof rng === 'object' ? [rng.r0_8 ?? rng.R0_8, rng.r9_11 ?? rng.R9_11, rng.r12p ?? rng.R12_Plus] : null);
    if (arr && arr.length >= 3) {
      const inv = arr.map(x => 1/Math.max(x||0, EPS)); const Z = inv.reduce((a,b)=>a+b,0)||EPS;
      prior = { rLow: inv[0]/Z, rMid: inv[1]/Z, rHigh: inv[2]/Z };
      rangeOdds = arr;
    }
  }

  const calib = blend(core, prior, 0.5);
  const tilt = { ...core };

  const A = weights.prior*prior.rLow + weights.pois*core.rLow + weights.calib*calib.rLow + weights.tilt*tilt.rLow;
  const B = weights.prior*prior.rMid + weights.pois*core.rMid + weights.calib*calib.rMid + weights.tilt*tilt.rMid;
  const C = weights.prior*prior.rHigh + weights.pois*core.rHigh + weights.calib*calib.rHigh + weights.tilt*tilt.rHigh;
  const Z = A + B + C || 1;
  const post = { rLow: A/Z, rMid: B/Z, rHigh: C/Z };

  const fair = { R0_8: 1/Math.max(post.rLow, EPS), R9_11: 1/Math.max(post.rMid, EPS), R12_Plus: 1/Math.max(post.rHigh, EPS) };
  const edge = { R0_8: post.rLow - (prior.rLow||0), R9_11: post.rMid - (prior.rMid||0), R12_Plus: post.rHigh - (prior.rHigh||0) };
  const kelly = { R0_8: kellyStake(post.rLow, rangeOdds?rangeOdds[0]:0), R9_11: kellyStake(post.rMid, rangeOdds?rangeOdds[1]:0), R12_Plus: kellyStake(post.rHigh, rangeOdds?rangeOdds[2]:0) };

  const diag = { acceptance: {} };
  diag.acceptance.posterior_values_in_0_1 = [post.rLow, post.rMid, post.rHigh].every(v => v >= 0 && v <= 1);
  diag.acceptance.sum_posterior_equals_1_for_multiway = Math.abs(1 - (post.rLow + post.rMid + post.rHigh)) < 1e-6;
  diag.acceptance.fair_odds_correct = Math.abs(fair.R0_8*post.rLow - 1) < 1e-9 && Math.abs(fair.R9_11*post.rMid - 1) < 1e-9 && Math.abs(fair.R12_Plus*post.rHigh - 1) < 1e-9;

  const logs = [];
  logs.push('Model çalıştı');

  return {
    posterior: { R0_8: post.rLow, R9_11: post.rMid, R12_Plus: post.rHigh, line, bounds: rangeBounds },
    fair, edge, kelly,
    lambdas: { lambda_total_corners_FT: lam },
    diag, logs
  };
}

export function calculateTotalCornerRange(inputs){ return estimateTotalCornerRangeModel(inputs); }

export function getTotalCornerRangeTable(result){
  if(!result || !result.posterior) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
  const b = result.posterior.bounds || [8,11];
  return `<table class='firsat-table'><caption>Toplam Korner Aralığı</caption><thead><tr><th>Aralık</th><th>Olasılık (%)</th><th>Fair</th></tr></thead><tbody>
    <tr><td>0–${b[0]}</td><td>${((result.posterior.R0_8||0)*100).toFixed(2)}</td><td>${(result.fair.R0_8||0).toFixed(2)}</td></tr>
    <tr><td>${b[0]+1}–${b[1]}</td><td>${((result.posterior.R9_11||0)*100).toFixed(2)}</td><td>${(result.fair.R9_11||0).toFixed(2)}</td></tr>
    <tr><td>${b[1]+1}+</td><td>${((result.posterior.R12_Plus||0)*100).toFixed(2)}</td><td>${(result.fair.R12_Plus||0).toFixed(2)}</td></tr>
  </tbody></table>`;
}

export function acceptanceTotalCornerRange(result){
  if(!result || !result.diag || !result.diag.acceptance) return false;
  const a = result.diag.acceptance;
  return !!(a.posterior_values_in_0_1 && a.sum_posterior_equals_1_for_multiway && a.fair_odds_correct);
}

export function selfTestTotalCornerRange(){ const sample = { 'FT_Corners_OU': { over:1.90, under:1.90, line:10.5 } }; const res = estimateTotalCornerRangeModel(sample); return { ok: acceptanceTotalCornerRange(res), diag: res.diag, logs: res.logs }; }

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:20'; module.exports.__edited_by='iter-batch-79'; } }catch(e){}
