// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: modelMod.js
// Konum: C:\codes\bahis\futbol\js\modelMod.js
// js/modelMod.js
export const modelMod = (() => {
  const factorial = (n) => { if (n === 0) return 1; let res = 1; for (let i = 1; i <= n; i++) res *= i; return res; };
  const PoissonCDF = (k, lambda) => { let sum = 0; for (let i = 0; i <= k; i++) sum += (Math.pow(lambda, i) * Math.exp(-lambda)) / factorial(i); return sum; };

  function bivPoisson(k1, k2, mu1, mu2, kappa) {
    const mu1_eff = mu1 * (1 - kappa);
    const mu2_eff = mu2 * (1 - kappa);
    const p1 = (mu1_eff ** k1 / factorial(k1)) * Math.exp(-mu1_eff);
    const p2 = (mu2_eff ** k2 / factorial(k2)) * Math.exp(-mu2_eff);
    return p1 * p2;
  }

  function getModelProbs(theta, marketData) {
    const [mu1, mu2, kappa, eta, tau, d0, d1] = theta;
    const scores = {}; const maxScore = 10;
    for (let a = 0; a <= maxScore; a++) { scores[a] = {}; for (let b = 0; b <= maxScore; b++) scores[a][b] = bivPoisson(a, b, mu1, mu2, kappa); }
    const modelProbs = {};
    for (const row of marketData) {
      let prob = 0;
      if (row.marketKey === 'MS') {
        if (row.choiceKey === 'MS 1' || row.choiceKey === '1') { for (let a = 1; a <= maxScore; a++) for (let b = 0; b < a; b++) prob += scores[a][b] || 0; }
        else if (row.choiceKey === 'MS X' || row.choiceKey === 'X') { for (let a = 0; a <= maxScore; a++) prob += scores[a][a] || 0; }
        else if (row.choiceKey === 'MS 2' || row.choiceKey === '2') { for (let b = 1; b <= maxScore; b++) for (let a = 0; a < b; a++) prob += scores[a][b] || 0; }
      } else if (row.marketKey === 'M_OU') {
        const threshold = parseFloat(row.threshold);
        if (row.choiceKey === 'Alt') { for (let a = 0; a <= maxScore; a++) for (let b = 0; b <= maxScore; b++) if (a + b < threshold) prob += scores[a][b] || 0; }
        else if (row.choiceKey === 'Ust') { for (let a = 0; a <= maxScore; a++) for (let b = 0; b <= maxScore; b++) if (a + b > threshold) prob += scores[a][b] || 0; }
      } else if (row.marketKey === 'BTTS') {
        if (row.choiceKey === 'Var') { for (let a = 1; a <= maxScore; a++) for (let b = 1; b <= maxScore; b++) prob += scores[a][b] || 0; }
        else if (row.choiceKey === 'Yok') { for (let a = 0; a <= maxScore; a++) prob += scores[a][0] || 0; for (let b = 1; b <= maxScore; b++) prob += scores[0][b] || 0; }
      } else prob = row.p_nesine;
      modelProbs[row.marketKey + row.choiceKey] = prob;
    }
    return modelProbs;
  }

  function lossTheta(theta, allMarkets) {
    const modelProbs = getModelProbs(theta, allMarkets);
    let totalLoss = 0;
    for (const marketRows of allMarkets) {
      const S = marketRows.filter(it => it.odds && it.odds > 0).reduce((a, b) => a + b.p_raw, 0);
      if (S === 0) continue;
      const marketWeight = 1 / (S - 1 + 0.001);
      for (const row of marketRows) {
        if (row.odds <= 0) continue;
        const p_hat = row.p_nesine;
        const Q = modelProbs[row.marketKey + row.choiceKey] || 0;
        const error = Q - p_hat;
        totalLoss += marketWeight * (error ** 2);
      }
    }
    return totalLoss;
  }

  function fitModel(allMarkets) {
    const params = {
      mu1: { start: 0.5, end: 2.0, step: 0.2 },
      mu2: { start: 0.5, end: 2.0, step: 0.2 },
      kappa: { start: 0.0, end: 0.4, step: 0.1 },
      eta: { start: 0.4, end: 0.6, step: 0.1 },
      tau: { start: 0.5, end: 1.5, step: 0.2 },
    };
    let bestTheta = [];
    const candidates = [];
    for (let mu1 = params.mu1.start; mu1 <= params.mu1.end; mu1 += params.mu1.step)
      for (let mu2 = params.mu2.start; mu2 <= params.mu2.end; mu2 += params.mu2.step)
        for (let kappa = params.kappa.start; kappa <= params.kappa.end; kappa += params.kappa.step)
          for (let eta = params.eta.start; eta <= params.eta.end; eta += params.eta.step)
            for (let tau = params.tau.start; tau <= params.tau.end; tau += params.tau.step) {
              const theta = [mu1, mu2, kappa, eta, tau, 0, 0];
              const loss = lossTheta(theta, allMarkets);
              candidates.push({ loss, theta });
            }
    candidates.sort((a, b) => a.loss - b.loss);
    bestTheta = candidates.length ? candidates[0].theta : [1, 1, 0, 0.5, 1, 0, 0];
    return bestTheta;
  }

  function contribMS_LOO(allMarkets) { return []; }

  function updateModel(newData) {
      console.log('Model updated with:', newData);
      // Modeli güncellemek için gerekli işlemler burada yapılabilir.
      return newData;
  }

  return { getModelProbs, lossTheta, fitModel, contribMS_LOO, updateModel };
})();

export function buildModel(data) {
  // Basit model: parametreleri fitModel ile bul ve modelProbs'u döndür
  const theta = modelMod.fitModel([data]);
  const modelProbs = modelMod.getModelProbs(theta, data);
  return { theta, modelProbs };
}
export function getModelStats(model) {
  // Model istatistikleri: theta ve p_biz değerlerinin özetini döndür
  return {
    theta: model.theta,
    p_biz_mean: Object.values(model.modelProbs).reduce((a, b) => a + b, 0) / Object.values(model.modelProbs).length,
    p_biz_max: Math.max(...Object.values(model.modelProbs)),
    p_biz_min: Math.min(...Object.values(model.modelProbs)),
    count: Object.keys(model.modelProbs).length
  };
}

// debug marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\modelMod.js'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__next='iteration-2025-08-31-9'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__processed_by = 'copilot-2025-08-31'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-22:10'; module.exports.__edited_by='iter-batch-82'; } }catch(e){}
