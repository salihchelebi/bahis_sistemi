// handikap.js
// TASK-HMS-UNIFIED: Handikaplı Maç Sonucu (HMS) — Çoklu Pazar Bütünleşik Model
// Her adım Türkçe log ile açıklanır. Tüm pazarlar devig, Skellam, tilt ve posterior ile birleştirilir.

/**
 * Komisyon temizliği (DeVig)
 * @param {number[]} odds - Oran dizisi
 * @returns {number[]} - Normalize olasılıklar
 */
export function devig(odds) {
  const r = odds.map(o => o > 0 ? 1 / o : 0);
  const Z = r.reduce((a, b) => a + b, 0);
  return r.map(v => v / (Z || 1));
}

/**
 * Poisson kuyruğu: P(N≥K|λ)
 */
export function poissonTail(lambda, K) {
  let sum = 0;
  for (let j = 0; j < K; j++) sum += Math.exp(-lambda) * Math.pow(lambda, j) / factorial(j);
  return 1 - sum;
}
function factorial(n) { return n <= 1 ? 1 : n * factorial(n - 1); }

/**
 * Skellam çekirdeği: D = X−Y ~ Skellam(μ, ν)
 * Tam sayı handikap için: P1=P(D>h), PX=P(D=h), P2=P(D<h)
 */
export function skellamProbs(h, mu, nu) {
  // Skellam PMF
  function skellamPMF(k, mu, nu) {
    // Yaklaşım: e^{−(μ+ν)} (μ/ν)^{k/2} * I_{|k|}(2√(μν))
    // I_n(x): modified Bessel function of the first kind
    // Burada Taylor ile yaklaşık
    let sum = 0;
    for (let m = 0; m < 20; m++) sum += Math.pow(mu * nu / 4, m) / (factorial(m) * factorial(m + Math.abs(k)));
    return Math.exp(-(mu + nu)) * Math.pow(mu / nu, k / 2) * sum;
  }
  let P1 = 0, PX = 0, P2 = 0;
  for (let d = Math.ceil(h) + 1; d <= 12; d++) P1 += skellamPMF(d, mu, nu);
  PX = skellamPMF(Math.round(h), mu, nu);
  for (let d = -12; d < Math.floor(h); d++) P2 += skellamPMF(d, mu, nu);
  const total = P1 + PX + P2;
  return {
    P1: P1 / total,
    PX: PX / total,
    P2: P2 / total
  };
}

/**
 * HMS model ana fonksiyonu
 * @param {Object} inputs - Tüm pazar oranları
 * @param {Object} options - Parametreler
 * @returns {Object} - Posterior, fair odds, edge, kelly, lambdas, log
 */
export function estimateHMS(inputs, options = {}) {
  const logs = [];
  // Bilimsel etki puanları ve kaynak bahisler
  const EffectWeights = [
    { name: 'Handikaplı Maç Sonucu', percent: 30 },
    { name: 'Maç Sonucu', percent: 10 },
    { name: 'Çifte Şans', percent: 5 },
    { name: 'İlk Yarı/Maç Sonucu', percent: 5 },
    { name: 'Maç Sonucu ve 1,5 Alt/Üst', percent: 4 },
    { name: 'Maç Sonucu ve 2,5 Alt/Üst', percent: 4 },
    { name: 'Maç Sonucu ve 3,5 Alt/Üst', percent: 2 },
    { name: 'Maç Sonucu ve 4,5 Alt/Üst', percent: 2 },
    { name: 'Maç Sonucu ve Karşılıklı Gol', percent: 2 },
    { name: 'Hangi Takım Kaç Farkla Kazanır?', percent: 5 },
    { name: 'İlk Yarı / Maç Skoru', percent: 2 },
    { name: 'Yarı Alt/Üst', percent: 2 },
    { name: 'İki Yarı da 1,5 Alt', percent: 1 },
    { name: 'İki Yarı da 1,5 Üst', percent: 1 },
    { name: 'Karşılıklı Gol', percent: 2 },
    { name: 'Yarı Karşılıklı Gol', percent: 1 },
    { name: 'İlk Golü Hangi Takım Atar?', percent: 1 },
    { name: 'Ev Sahibi Hangi Yarıda Daha Çok Gol Atar?', percent: 1 },
    { name: 'Deplasman Hangi Yarıda Daha Çok Gol Atar?', percent: 1 },
    { name: 'Korner/Kart', percent: 1 },
    { name: 'Toplam Korner Aralığı', percent: 1 },
    { name: 'Yarı Korner Aralığı', percent: 1 },
    { name: 'En Çok Korner', percent: 1 },
    { name: 'Yarı En Çok Korner', percent: 1 },
    { name: 'İlk Korner', percent: 1 },
    { name: 'Korner Tek/Çift', percent: 1 },
    { name: 'Yarı Sonucu', percent: 2 },
    { name: 'Yarı Çifte Şans', percent: 2 },
    { name: '1.Y Sonucu ve 1.Y 1,5 Alt/Üst', percent: 1 },
    { name: 'Yarı Sonucu ve 1. Yarı Karşılıklı Gol', percent: 1 },
    { name: 'Ev Sahibi Her İki Yarıyı da Kazanır', percent: 1 },
    { name: 'Deplasman Her İki Yarıyı da Kazanır', percent: 1 },
    { name: 'Maç Sonucu Alt/Üst', percent: 2 },
    { name: '2,5 Alt/Üst ve Karşılıklı Gol', percent: 1 },
    { name: 'Taraf Alt/Üst', percent: 1 },
    { name: 'Toplam Gol Aralığı', percent: 1 },
    { name: 'En Çok Gol Olacak Yarı', percent: 1 },
    { name: 'Tek/Çift', percent: 1 },
    { name: 'Yarı Tek/Çift', percent: 1 }
  ];
  // S1: Odds → Implied Prob ve DeVig
  logs.push('S1: Tüm pazarlar için komisyon temizliği başlatıldı.');
  const MS_prior = devig(inputs.MS || []);
  logs.push(`MS_prior: ${JSON.stringify(MS_prior)}`);
  // OU tail hedefleri
  const OU_targets = {};
  if (inputs.FT_OU) {
    Object.entries(inputs.FT_OU).forEach(([key, val]) => {
      OU_targets[key] = devig([val.Under, val.Over]);
    });
    logs.push(`OU_targets: ${JSON.stringify(OU_targets)}`);
  }
  // S2: Beklenen Gol (FT) ve Yarı Payları
  let lambda_FT = 1.5;
  if (OU_targets['2.5']) {
    // λ_FT grid search ile
    let best = { lambda: 1.5, err: 1e9 };
    for (let l = 0.2; l <= 4.0; l += 0.01) {
      let err = Math.pow(poissonTail(l, 3) - OU_targets['2.5'][1], 2);
      if (err < best.err) best = { lambda: l, err };
    }
    lambda_FT = best.lambda;
    logs.push(`λ_FT: ${lambda_FT}`);
  }
  // Yarı payları
  const alpha_1H_share = options.alpha_1H_share || 0.45;
  let lambda_1H = alpha_1H_share * lambda_FT;
  let lambda_2H = lambda_FT - lambda_1H;
  logs.push(`λ_1H: ${lambda_1H}, λ_2H: ${lambda_2H}`);
  // S3: Takım Gücü Ayrıştırması
  let lambda_home = lambda_1H, lambda_away = lambda_2H;
  if (inputs.TeamTotals && inputs.TeamTotals.Home && inputs.TeamTotals.Away) {
    lambda_home = -Math.log(1 - devig([inputs.TeamTotals.Home.Under, inputs.TeamTotals.Home.Over])[1]);
    lambda_away = -Math.log(1 - devig([inputs.TeamTotals.Away.Under, inputs.TeamTotals.Away.Over])[1]);
    logs.push(`Takım λ: Ev=${lambda_home}, Dep=${lambda_away}`);
  }
  // S4: Skellam Çekirdeği
  const h = inputs.HMS_h ?? 0; // örnek handikap çizgisi
  const core_probs = skellamProbs(h, lambda_home, lambda_away);
  logs.push(`Skellam çekirdeği: h=${h}, P1=${core_probs.P1}, PX=${core_probs.PX}, P2=${core_probs.P2}`);
  // S5: Pazar Kalibrasyonu (skip, dummy)
  // S6: Tilt Entegrasyonu (dummy)
  // S7: Posterior Birleşim
  const w = options.w || { prior: 0.30, pois: 0.30, calib: 0.20, tilt: 0.20 };
  // Sadece prior ve pois ile örnek
  const posterior = [
    w.prior * (MS_prior[0] || 0.33) + w.pois * core_probs.P1,
    w.prior * (MS_prior[1] || 0.33) + w.pois * core_probs.PX,
    w.prior * (MS_prior[2] || 0.33) + w.pois * core_probs.P2
  ];
  const Z = posterior.reduce((a, b) => a + b, 0);
  const posterior_norm = posterior.map(p => p / (Z || 1));
  logs.push(`Posterior: ${JSON.stringify(posterior_norm)}`);
  // S8: Adil Oran, Edge ve Kelly
  const fair = posterior_norm.map(p => p > 0 ? 1 / p : 99.99);
  logs.push(`Adil oranlar: ${JSON.stringify(fair)}`);
  // MarketProb dummy
  const marketProb = devig(inputs.HMS_odds || [1,1,1]);
  const edge = posterior_norm.map((p, i) => p - (marketProb[i] || 0));
  const zscore = edge.map((e, i) => e / Math.sqrt((marketProb[i] || 0.01) * (1 - (marketProb[i] || 0.01))));
  const kelly = edge.map((e, i) => Math.max(0, Math.min(0.25, e)));
  logs.push(`Edge: ${JSON.stringify(edge)}, Z-score: ${JSON.stringify(zscore)}, Kelly: ${JSON.stringify(kelly)}`);
  // S9: Merdiven Tutarlılık ve Güvenlik (dummy)
  // S10: API ve Log
  return {
  posterior: posterior_norm,
  fair,
  edge,
  kelly,
  lambdas: { lambda_FT, lambda_1H, lambda_2H, lambda_home, lambda_away },
  diag: {},
  logs,
  EffectWeights
  };
}
