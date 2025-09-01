// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: test_full_pipeline.js
// Konum: C:\codes\bahis\yedek\futbol\js\test_full_pipeline.js
import { SampleData } from './sampleData.js';
import {
  parseAllMarkets, calculateImplied, removeVig, solveMuTotal, solveMuHome, solveMuAway,
  calculateMSModel, calculateEV, calculateFairOdds, computeSignals, generateCards
} from './eFootball.js';

const logger = (...args) => console.log('[FULL]', ...args);

const markets = parseAllMarkets(SampleData.text, msg => logger(msg));

const impliedMS = calculateImplied(markets.ms.odds, logger);
const vigMS = removeVig(impliedMS.raw, logger);

const impliedOU = calculateImplied(markets.ou.odds, logger);
const vigOU = removeVig(impliedOU.raw, logger);

const impliedTT = calculateImplied(markets.tt.odds, logger);
const vigTT = removeVig(impliedTT.raw, logger);

const pOver25 = vigOU.p_vigfree[1];
const pEv2 = vigTT.p_vigfree[1];

const mu_total = solveMuTotal(pOver25, logger);
const mu_home = solveMuHome(pEv2, logger);
const mu_away = solveMuAway(mu_total, mu_home, logger);

const model = calculateMSModel(mu_home, mu_away, logger);
const EVs = calculateEV([model.P_H, model.P_X, model.P_A], markets.ms.odds, logger);
const fairs = calculateFairOdds([model.P_H, model.P_X, model.P_A], logger);

const signals = computeSignals(pOver25, mu_home, logger);
const cards = generateCards(EVs, [model.P_H, model.P_X, model.P_A], signals, logger);

logger('Rendered cards (html snippets):');
cards.forEach((c,i) => { logger(`CARD ${i+1} TYPE=${c.type}`); logger(c.html); });
