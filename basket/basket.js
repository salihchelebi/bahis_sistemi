// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: basket.js
// Konum: C:\codes\bahis\basket\basket.js
/* basket.js — Basketbol MS (OT dahil) Posterior Hesaplayıcı
   KAYNAK: C:\codes
   NİSOS: Log, Try/Catch, Optimize, Çok Modüllü, Onlarca print
*/

(function(){
  'use strict';

  const logEl = () => document.getElementById('log');
  function log(...args){
    const msg = args.map(v => (typeof v==='object'? JSON.stringify(v,null,2): String(v))).join(' ');
    console.log('[NISOS]', msg);
    const el = logEl();
    if(el){
      el.textContent += msg + "\n";
      el.scrollTop = el.scrollHeight;
    }
  }

  // === Utils ===
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const tanh = x => Math.tanh ? Math.tanh(x) : (Math.exp(x)-Math.exp(-x))/(Math.exp(x)+Math.exp(-x));
  function vigRemove(o1, o2){
    if(!isFinite(o1) || !isFinite(o2) || o1<=1 || o2<=1){
      // Fallback: treat as near-fair if invalid
      log('vigRemove fallback for inputs', o1, o2);
      return {p_home:0.5, p_away:0.5};
    }
    const p1r = 1/Number(o1);
    const p2r = 1/Number(o2);
    const Z = p1r + p2r;
    const p_home = p1r/Z;
    const p_away = p2r/Z;
    log('vigRemove', {o1,o2,p_home:+p_home.toFixed(6), p_away:+p_away.toFixed(6)});
    return {p_home, p_away};
  }
  function priorMoneyline(home_odds, away_odds){
    const {p_home, p_away} = vigRemove(home_odds, away_odds);
    return {MS1_prior:p_home, MS2_prior:p_away};
  }

  // === Signal Builders (each returns S in [-1,1]) ===
  function s_spread(spread){
    try{
      if(!spread) return 0;
      const {home_price, away_price} = spread;
      const q = vigRemove(home_price, away_price).p_home;
      const S = clamp(2*q - 1, -1, 1);
      log('S_spread', {q:+q.toFixed(6), S:+S.toFixed(6)});
      return S;
    }catch(e){ log('ERR s_spread', e); return 0; }
  }
  function s_total(total, spread){
    try{
      if(!total) return 0;
      const {over_price, under_price} = total;
      const q_over = vigRemove(over_price, under_price).p_home; // p(Over)
      const signF = spread && typeof spread.line==='number' ? Math.sign(spread.line) : 0;
      const S = clamp((2*q_over - 1) * (-signF || 0), -1, 1);
      log('S_total', {q_over:+q_over.toFixed(6), signF, S:+S.toFixed(6)});
      return S;
    }catch(e){ log('ERR s_total', e); return 0; }
  }
  function s_tt_home(tt){
    try{
      if(!tt) return 0;
      const q_over = vigRemove(tt.over_price, tt.under_price).p_home;
      const S = clamp(2*q_over - 1, -1, 1);
      log('S_tt_home', {q_over:+q_over.toFixed(6), S:+S.toFixed(6)});
      return S;
    }catch(e){ log('ERR s_tt_home', e); return 0; }
  }
  function s_tt_away(tt){
    try{
      if(!tt) return 0;
      const q_over = vigRemove(tt.over_price, tt.under_price).p_home;
      const S = clamp(-(2*q_over - 1), -1, 1);
      log('S_tt_away', {q_over:+q_over.toFixed(6), S:+S.toFixed(6)});
      return S;
    }catch(e){ log('ERR s_tt_away', e); return 0; }
  }
  function s_two_way(prices, tag='generic'){
    try{
      if(!prices) return 0;
      const q = vigRemove(prices.home_price, prices.away_price).p_home;
      const S = clamp(2*q - 1, -1, 1);
      log(`S_${tag}`, {q:+q.toFixed(6), S:+S.toFixed(6)});
      return S;
    }catch(e){ log(`ERR s_two_way_${tag}`, e); return 0; }
  }
  function s_q_result(q_prices, tag){ return s_two_way(q_prices, tag); }
  function s_ot(ot){
    try{
      if(!ot) return 0;
      const q_yes = vigRemove(ot.yes_price, ot.no_price).p_home; // p(Yes)
      const S = clamp(-(2*q_yes - 1), -1, 1);
      log('S_ot', {q_yes:+q_yes.toFixed(6), S:+S.toFixed(6)});
      return S;
    }catch(e){ log('ERR s_ot', e); return 0; }
  }
  function s_margin_bands(bands){
    try{
      if(!bands || !bands.prices) return 0;
      const p = {};
      let Z=0;
      for(const [k,o] of Object.entries(bands.prices)){
        if(!isFinite(o) || o<=1) continue;
        p[k] = 1/Number(o);
        Z+=p[k];
      }
      if(Z<=0) return 0;
      for(const k of Object.keys(p)){ p[k] /= Z; } // normalize multiway
      const ev11 = (p.ev_11_15||0) + (p.ev_16p||0);
      const aw11 = (p.away_11_15||0) + (p.away_16p||0);
      const close = (p.ev_1_5||0) + (p.away_1_5||0);
      const raw = (ev11 - aw11) - 0.5*close;
      const S = clamp(tanh(raw*3), -1, 1); // scale
      log('S_margin_bands', {p, raw:+raw.toFixed(6), S:+S.toFixed(6)});
      return S;
    }catch(e){ log('ERR s_margin_bands', e); return 0; }
  }
  function s_alt_spread_slope(alt){
    try{
      if(!alt || !alt.grid) return 0;
      // consider home side along more negative lines (favori tarafı)
      const lines = Object.keys(alt.grid).map(x=>Number(x)).filter(x=>isFinite(x)).sort((a,b)=>a-b);
      if(lines.length<3) return 0;
      const vals = [];
      for(const ln of lines){
        const g = alt.grid[String(ln)];
        if(!g || !isFinite(g.home_price)) continue;
        vals.push({ln, price: Number(g.home_price)});
      }
      if(vals.length<3) return 0;
      // first diffs then second diffs (convexity)
      const first = [];
      for(let i=1;i<vals.length;i++){
        first.push( (1/vals[i].price) - (1/vals[i-1].price) );
      }
      let secondMean = 0;
      let c=0;
      for(let i=1;i<first.length;i++){ secondMean += (first[i]-first[i-1]); c++; }
      if(c===0) return 0;
      secondMean /= c;
      const S = clamp(tanh(secondMean*50), -1, 1);
      log('S_alt_spread_slope', {secondMean:+secondMean.toFixed(6), S:+S.toFixed(6)});
      return S;
    }catch(e){ log('ERR s_alt_spread_slope', e); return 0; }
  }
  function s_star_points(sp){
    try{
      if(!sp) return 0;
      const q_over = vigRemove(sp.over_price, sp.under_price).p_home;
      let s = 2*q_over - 1;
      if(sp.team==='away') s = -s;
      // Optional regulation with Q4_total can be applied by caller if available.
      const S = clamp(s*0.6, -1, 1);
      log('S_star_points', {team:sp.team, q_over:+q_over.toFixed(6), S:+S.toFixed(6)});
      return S;
    }catch(e){ log('ERR s_star_points', e); return 0; }
  }
  function s_milestone(ms){
    try{
      if(!ms) return 0;
      const oH = ms.home_100_yes, oA = ms.away_100_yes;
      if(!(isFinite(oH)&&isFinite(oA)&&oH>1&&oA>1)) return 0;
      const pH = 1/oH, pA = 1/oA, Z=pH+pA;
      const S = clamp(((pH/Z)-(pA/Z))*2, -1, 1);
      log('S_milestone', {S:+S.toFixed(6)});
      return S;
    }catch(e){ log('ERR s_milestone', e); return 0; }
  }

  // === Weights from spec (%)
  const W = {
    Spread:24.00, GameTotal:14.00, TT_H:6.50, TT_A:6.50, H1_Spread:5.50, H2_Spread:4.50,
    Q1:2.00, Q2:1.50, Q3:1.50, Q4:2.00, Margin:3.50, OT:2.00, Race:3.00,
    G3PT:2.50, H3PT:1.50, A3PT:1.50, StarPts:2.00, Assist:1.00, TOs:0.50,
    HTFT:2.50, WinBothHalves:1.00, AltSpreadSlope:4.00, H1_Total:2.50, H2_Total:2.00,
    Milestone:1.00, Q4_Total:1.50
  };

  function computePosterior(input){
    const t0 = performance.now();
    const logs = [];
    function plog(k,v){ logs.push(`${k}: ${v}`); log(`${k}: ${v}`); }

    const moneyline = input.moneyline||{};
    const markets = input.markets||{};

    const {MS1_prior, MS2_prior} = priorMoneyline(moneyline.home_odds, moneyline.away_odds);
    plog('MS1_prior', MS1_prior.toFixed(6));
    plog('MS2_prior', MS2_prior.toFixed(6));

    let Ssum = 0, Wsum = 0;
    function addS(name, w, S){
      const contrib = (w/100)*S;
      Ssum += contrib; Wsum += w;
      plog(`S_${name}`, `${S.toFixed(6)} * w=${w}% -> ${contrib.toFixed(6)}`);
    }

    // Signals (any missing -> 0)
    addS('Spread', W.Spread, s_spread(markets.spread));
    addS('GameTotal', W.GameTotal, s_total(markets.game_total, markets.spread));
    addS('TT_H', W.TT_H, s_tt_home(markets.tt_home));
    addS('TT_A', W.TT_A, s_tt_away(markets.tt_away));
    addS('H1_Spread', W.H1_Spread, s_two_way(markets.half1_spread, 'h1_spread'));
    addS('H2_Spread', W.H2_Spread, s_two_way(markets.half2_spread, 'h2_spread'));
    addS('Q1', W.Q1, s_q_result(markets.q1_result,'q1'));
    addS('Q2', W.Q2, s_q_result(markets.q2_result,'q2'));
    addS('Q3', W.Q3, s_q_result(markets.q3_result,'q3'));
    addS('Q4', W.Q4, s_q_result(markets.q4_result,'q4'));
    addS('Margin', W.Margin, s_margin_bands(markets.winning_margin_bands));
    addS('OT', W.OT, s_ot(markets.overtime));
    addS('Race', W.Race, (markets.race_to_X? s_two_way({home_price:markets.race_to_X.home_price, away_price:markets.race_to_X.away_price}, 'race_to_X'):0));
    addS('G3PT', W.G3PT, s_total(markets.game_3pt, markets.spread));
    addS('H3PT', W.H3PT, s_tt_home(markets.home_3pt));
    addS('A3PT', W.A3PT, s_tt_away(markets.away_3pt));
    addS('StarPts', W.StarPts, s_star_points(markets.star_points));
    addS('Assist', W.Assist, s_two_way(markets.assist_leader_ou, 'assist'));
    addS('TOs', W.TOs, s_two_way(markets.turnovers_ou, 'turnovers'));
    addS('HTFT', W.HTFT, s_two_way({home_price:markets?.ht_to_ft?.home_yes_price, away_price:markets?.ht_to_ft?.away_yes_price}, 'ht_to_ft'));
    addS('WinBothHalves', W.WinBothHalves, s_two_way(markets.win_both_halves, 'win_both_halves'));
    addS('AltSpreadSlope', W.AltSpreadSlope, s_alt_spread_slope(markets.alt_spread_slope));
    addS('H1_Total', W.H1_Total, s_total(markets.half1_total, markets.spread));
    addS('H2_Total', W.H2_Total, s_total(markets.half2_total, markets.spread));
    addS('Milestone', W.Milestone, s_milestone(markets.milestone_pts));
    addS('Q4_Total', W.Q4_Total, s_total(markets.q4_total, markets.spread));

    plog('Weights_sum(should be 100%)', Wsum.toFixed(2));
    plog('Weighted_S_sum', Ssum.toFixed(6));

    let MS1_raw = MS1_prior + Ssum;
    let MS2_raw = 1 - MS1_raw;
    plog('MS1_raw', MS1_raw.toFixed(6));
    plog('MS2_raw', MS2_raw.toFixed(6));

    const MS1_clip = clamp(MS1_raw, 0.02, 0.98);
    const MS2_clip = clamp(MS2_raw, 0.02, 0.98);
    const Z = MS1_clip + MS2_clip;
    const MS1_post = MS1_clip / Z;
    const MS2_post = MS2_clip / Z;
    const ManipulasyonFarki_MS1 = MS1_post - MS1_prior;
    const ManipulasyonFarki_MS2 = MS2_post - MS2_prior;

    const t1 = performance.now();
    plog('Normalize_Z', Z.toFixed(6));
    plog('MS1_post', MS1_post.toFixed(6));
    plog('MS2_post', MS2_post.toFixed(6));
    plog('ManipFark_MS1', ManipulasyonFarki_MS1.toFixed(6));
    plog('ManipFark_MS2', ManipulasyonFarki_MS2.toFixed(6));
    plog('Time_ms', (t1-t0).toFixed(3));

    return {MS1_post, MS2_post, ManipulasyonFarki_MS1, ManipulasyonFarki_MS2, logs};
  }

  // === Wiring ===
  function getInputs(){
    const home_odds = parseFloat(document.getElementById('home_odds').value);
    const away_odds = parseFloat(document.getElementById('away_odds').value);
    const spread_line = parseFloat(document.getElementById('spread_line').value);
    const spread_home = parseFloat(document.getElementById('spread_home').value);
    const spread_away = parseFloat(document.getElementById('spread_away').value);
    const gt_line = parseFloat(document.getElementById('gt_line').value);
    const gt_over = parseFloat(document.getElementById('gt_over').value);
    const gt_under = parseFloat(document.getElementById('gt_under').value);
    const ot_yes = parseFloat(document.getElementById('ot_yes').value);
    const ot_no = parseFloat(document.getElementById('ot_no').value);

    let markets = {};
    if(isFinite(spread_line) && isFinite(spread_home) && isFinite(spread_away)){
      markets.spread = {line:spread_line, home_price:spread_home, away_price:spread_away};
    }
    if(isFinite(gt_line) && isFinite(gt_over) && isFinite(gt_under)){
      markets.game_total = {line:gt_line, over_price:gt_over, under_price:gt_under};
    }
    if(isFinite(ot_yes) && isFinite(ot_no)){
      markets.overtime = {yes_price:ot_yes, no_price:ot_no};
    }

    const jsonRaw = document.getElementById('json_input').value.trim();
    if(jsonRaw){
      try{
        const extra = JSON.parse(jsonRaw);
        markets = {...markets, ...(extra.markets||extra)};
      }catch(e){ log('JSON parse error', e); }
    }

    const input = { moneyline:{home_odds, away_odds}, markets };
    log('INPUT', JSON.stringify(input));
    return input;
  }

  function setOutputs(o){
    const pct = v => (isFinite(v)? (v*100).toFixed(2)+'%':'—');
    const ms1 = document.getElementById('ms1');
    const ms2 = document.getElementById('ms2');
    const gap1 = document.getElementById('gap1');
    const gap2 = document.getElementById('gap2');
    ms1.textContent = pct(o.MS1_post);
    ms2.textContent = pct(o.MS2_post);
    gap1.textContent = (o.ManipulasyonFarki_MS1>=0? '+':'') + (o.ManipulasyonFarki_MS1*100).toFixed(2)+'%';
    gap2.textContent = (o.ManipulasyonFarki_MS2>=0? '+':'') + (o.ManipulasyonFarki_MS2*100).toFixed(2)+'%';
    ms1.className = 'kpi ' + (o.MS1_post >= 0.5 ? 'ok':'bad');
    ms2.className = 'kpi ' + (o.MS2_post >= 0.5 ? 'ok':'bad');
  }

  // Buttons
  document.getElementById('example').addEventListener('click', ()=>{
    document.getElementById('home_odds').value = 2.10;
    document.getElementById('away_odds').value = 1.77;
    document.getElementById('spread_line').value = 3.5;
    document.getElementById('spread_home').value = 1.83;
    document.getElementById('spread_away').value = 1.99;
    document.getElementById('gt_line').value = 236.5;
    document.getElementById('gt_over').value = 1.80;
    document.getElementById('gt_under').value = 2.02;
    document.getElementById('ot_yes').value = 3.20;
    document.getElementById('ot_no').value = 1.36;
    document.getElementById('json_input').value = JSON.stringify({
      tt_home:{line:116.5, over_price:1.95, under_price:1.90},
      tt_away:{line:119.5, over_price:1.83, under_price:1.99},
      q1_result:{home_price:1.90, away_price:1.90},
      q2_result:{home_price:1.92, away_price:1.88},
      q3_result:{home_price:1.95, away_price:1.85},
      q4_result:{home_price:1.88, away_price:1.94},
      winning_margin_bands:{
        prices:{
          ev_1_5:4.60, ev_6_10:6.80, ev_11_15:10.0, ev_16p:12.0,
          away_1_5:4.20, away_6_10:6.20, away_11_15:9.40, away_16p:11.5
        }
      },
      race_to_X:{X:20, home_price:1.90, away_price:1.90},
      game_3pt:{line:26.5, over_price:1.85, under_price:1.95},
      home_3pt:{line:13.5, over_price:1.90, under_price:1.90},
      away_3pt:{line:13.5, over_price:1.92, under_price:1.88},
      star_points:{player:"STAR A", team:"away", line:28.5, over_price:1.85, under_price:1.95},
      assist_leader_ou:{team:"home", line:8.5, home_price:1.88, away_price:1.92},
      turnovers_ou:{team:"home", line:13.5, home_price:1.90, away_price:1.90},
      ht_to_ft:{home_yes_price:2.40, away_yes_price:1.65},
      win_both_halves:{home_price:2.60, away_price:1.55},
      alt_spread_slope:{grid:{"-1.5":1.70,"-3.5":1.85,"-5.5":2.00,"-7.5":2.20}},
      half1_total:{line:118.5, over_price:1.85, under_price:1.95},
      half2_total:{line:118.0, over_price:1.88, under_price:1.92},
      milestone_pts:{home_100_yes:1.55, away_100_yes:1.70},
      q4_total:{line:60.5, over_price:1.90, under_price:1.90}
    }, null, 2);
    log('Example filled');
  });

  document.getElementById('compute').addEventListener('click', ()=>{
    logEl().textContent='';
    try{
      const input = getInputs();
      const out = computePosterior(input);
      setOutputs(out);
    }catch(e){
      log('COMPUTE ERROR', e);
      alert('Hesaplama hatası: ' + e);
    }
  });

  document.getElementById('clear').addEventListener('click', ()=>{
    for(const id of ['home_odds','away_odds','spread_line','spread_home','spread_away','gt_line','gt_over','gt_under','ot_yes','ot_no']){
      document.getElementById(id).value = '';
    }
    document.getElementById('json_input').value='';
    logEl().textContent='';
    setOutputs({MS1_post:NaN,MS2_post:NaN,ManipulasyonFarki_MS1:NaN,ManipulasyonFarki_MS2:NaN});
  });

  document.getElementById('exportLog').addEventListener('click', ()=>{
    const content = logEl().textContent;
    const blob = new Blob([content], {type:'text/plain'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'RAPOR_NISOS_LOG.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // Boot log
  log('Boot OK — basket.js ready');
})();

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-04:45'; module.exports.__edited_by='iter-batch-32'; } } catch(e) {}
