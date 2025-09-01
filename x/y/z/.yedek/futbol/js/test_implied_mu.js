// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: test_implied_mu.js
// Konum: C:\codes\bahis\yedek\futbol\js\test_implied_mu.js
import { SampleData } from './sampleData.js';
import { parseAllMarkets, calculateImplied, removeVig, solveMuTotal, solveMuHome, solveMuAway, calculateMSModel, calculateEV, calculateFairOdds } from './eFootball.js';

const logger = (...args) => console.log('[TEST]', ...args);

const markets = parseAllMarkets(SampleData.text, logger);

// MS implied and vig
if(markets.ms.found){
  const implied = calculateImplied(markets.ms.odds, logger);
  const vigFree = removeVig(implied.raw, logger);
  logger('MS vig-free p:', vigFree.p_vigfree);
  // We'll run model later after mus
}

if(markets.ou.found){
  const impliedOU = calculateImplied(markets.ou.odds, logger);
  const vigFreeOU = removeVig(impliedOU.raw, logger);
  const pOver25 = vigFreeOU.p_vigfree[1];
  const mu_total = solveMuTotal(pOver25, logger);
  logger('mu_total', mu_total);
}

if(markets.tt.found){
  const impliedTT = calculateImplied(markets.tt.odds, logger);
  const vigFreeTT = removeVig(impliedTT.raw, logger);
  // p(Ev>=2) -> from TT's 'Üst' index (we assume index 1 = Üst)
  const pEv2 = vigFreeTT.p_vigfree[1];
  const mu_home = solveMuHome(pEv2, logger);
  logger('mu_home', mu_home);
}

// Now compute mu_away, MS model, EVs and fair odds
const impliedMS = calculateImplied(markets.ms.odds, logger);
const vigMS = removeVig(impliedMS.raw, logger);
const pOver25 = removeVig(calculateImplied(markets.ou.odds, logger).raw, logger).p_vigfree[1];
const pEv2 = removeVig(calculateImplied(markets.tt.odds, logger).raw, logger).p_vigfree[1];
const mu_total = solveMuTotal(pOver25, logger);
const mu_home = solveMuHome(pEv2, logger);
const mu_away = solveMuAway(mu_total, mu_home, logger);
const model = calculateMSModel(mu_home, mu_away, logger);
const EVs = calculateEV([model.P_H, model.P_X, model.P_A], markets.ms.odds, logger);
const fairs = calculateFairOdds([model.P_H, model.P_X, model.P_A], logger);
logger('FINAL → mu_total, mu_home, mu_away', mu_total, mu_home, mu_away);
logger('FINAL MODEL P_H/P_X/P_A', model);
logger('FINAL EVs', EVs.map(r => ({label:r.label, valuePct: r.valuePct}))); 
logger('FINAL Fair odds', fairs);
