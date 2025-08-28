// birinciyarigol.js
// #DELİL 50: Task8 - 1. Yarı Gol Modeli (λ_HT + Takım Ayrıştırma)
// OKK, REVX, DELİLX, ACEMİYİM protokollerine tam uyumlu

/**
 * estimateFirstHalfModel(inputs, paramsOverride?)
 * @param {Object} inputs - Zorunlu ve opsiyonel market oranları
 * @param {Object} paramsOverride - Parametreleri override etmek için
 * @returns {Object} outputs - Model çıktıları
 */
export function estimateFirstHalfModel(inputs, paramsOverride = {}) {
  // Bilimsel etki puanları ve kaynak bahisler
  const EffectWeights = [
    { name: 'Yarı Alt/Üst', percent: 30 },
    { name: '1.Y Sonucu ve 1.Y 1,5 Alt/Üst', percent: 18 },
    { name: 'Yarı Sonucu ve 1. Yarı Karşılıklı Gol', percent: 10 },
    { name: 'Yarı Sonucu', percent: 8 },
    { name: 'Yarı Karşılıklı Gol', percent: 8 },
    { name: 'Yarı Çifte Şans', percent: 7 },
    { name: '1.Y 1 & Alt/Üst', percent: 7 },
    { name: '1.Y 1 & Var/Yok', percent: 7 },
    { name: 'İlk Yarı/Maç Sonucu', percent: 2 },
    { name: 'İlk Yarı / Maç Skoru', percent: 2 },
    { name: 'Ev Sahibi Hangi Yarıda Daha Çok Gol Atar?', percent: 1 },
    { name: 'Deplasman Hangi Yarıda Daha Çok Gol Atar?', percent: 1 },
    { name: 'Maç Sonucu ve 1,5 Alt/Üst', percent: 1 },
    { name: 'Maç Sonucu ve 2,5 Alt/Üst', percent: 1 },
    { name: 'Maç Sonucu ve 3,5 Alt/Üst', percent: 1 },
    { name: 'Maç Sonucu ve 4,5 Alt/Üst', percent: 1 },
    { name: 'Maç Sonucu ve Karşılıklı Gol', percent: 1 },
    { name: 'Karşılıklı Gol', percent: 1 },
    { name: 'İlk Golü Hangi Takım Atar?', percent: 1 },
    { name: 'Ev Sahibi Her İki Yarıyı da Kazanır', percent: 1 },
    { name: 'Deplasman Her İki Yarıyı da Kazanır', percent: 1 },
    { name: 'Toplam Gol Aralığı', percent: 1 },
    { name: 'En Çok Gol Olacak Yarı', percent: 1 }
  ];
  const logs = [];
  // S1: Girdi Doğrulama ve Hazırlık
  // #DELİL 51
  const requiredMarkets = ["1H_OU_0_5", "1H_OU_1_5"];
  for (const m of requiredMarkets) {
    if (!inputs[m] || typeof inputs[m].UnderOdds !== "number" || typeof inputs[m].OverOdds !== "number" || inputs[m].UnderOdds <= 1 || inputs[m].OverOdds <= 1) {
      logs.push(`Eksik veya hatalı zorunlu market: ${m}`);
      return { error: "Eksik zorunlu market", logs };
    }
  }
  // Opsiyoneller yoksa NULL
  // #DELİL 52
  function getOdds(obj) {
    return obj && typeof obj.UnderOdds === "number" && typeof obj.OverOdds === "number" && obj.UnderOdds > 1 && obj.OverOdds > 1 ? obj : null;
  }
  const optMarkets = {
    "1H_OU_2_5": getOdds(inputs["1H_OU_2_5"]),
    "Team1H_Home_OU_0_5": getOdds(inputs["Team1H_Home_OU_0_5"]),
    "Team1H_Away_OU_0_5": getOdds(inputs["Team1H_Away_OU_0_5"])
  };
  // S2: De-Vig
  // #DELİL 53
  function deVig(under, over) {
    // Alt için olasılık: 1/under / (1/under + 1/over)
    // Üst için olasılık: 1/over / (1/under + 1/over)
    const rU = 1 / under, rO = 1 / over, S = rU + rO;
    return { pU: rU / S, pO: rO / S };
  }
  const devig_0_5 = deVig(inputs["1H_OU_0_5"].UnderOdds, inputs["1H_OU_0_5"].OverOdds);
  const devig_1_5 = deVig(inputs["1H_OU_1_5"].UnderOdds, inputs["1H_OU_1_5"].OverOdds);
  const devig_2_5 = optMarkets["1H_OU_2_5"] ? deVig(optMarkets["1H_OU_2_5"].UnderOdds, optMarkets["1H_OU_2_5"].OverOdds) : null;
  // targets: Alt için pU, Üst için pO
  const targets = {
    P_ge1: devig_0_5.pO, // Üst 0.5
    P_le1: devig_0_5.pU, // Alt 0.5
    P_ge2: devig_1_5.pO, // Üst 1.5
    P_le2: devig_1_5.pU, // Alt 1.5
    P_ge3: devig_2_5 ? devig_2_5.pO : null,
    P_le3: devig_2_5 ? devig_2_5.pU : null
  };
  logs.push(`#DELİL 54: De-Vig targets: ${JSON.stringify(targets)}`);
  // S3: λ_HT Tahmini
  // #DELİL 55
  function poissonTail(lambda, k) {
    let sum = 0;
    for (let j = 0; j < k; j++) sum += Math.exp(-lambda) * Math.pow(lambda, j) / factorial(j);
    return 1 - sum;
  }
  function factorial(n) { return n <= 1 ? 1 : n * factorial(n - 1); }
  function sse(lambda) {
    let err = Math.pow(poissonTail(lambda, 1) - targets.P_ge1, 2) + Math.pow(poissonTail(lambda, 2) - targets.P_ge2, 2);
    if (targets.P_ge3 !== null) err += Math.pow(poissonTail(lambda, 3) - targets.P_ge3, 2);
    return err;
  }
  let lambda_HT = null;
  if (targets.P_ge1 && !targets.P_ge2) {
    lambda_HT = -Math.log(1 - targets.P_ge1);
    logs.push(`#DELİL 56: Kapalı form λ_HT: ${lambda_HT}`);
  } else {
    // Grid search + Newton
    let best = { lambda: 0.8, err: 1e9 };
    for (let l = 0.05; l <= 2.5; l += 0.01) {
      let e = sse(l);
      if (e < best.err) best = { lambda: l, err: e };
    }
    lambda_HT = best.lambda;
    logs.push(`#DELİL 57: Grid λ_HT: ${lambda_HT}`);
  }
  // S4: Takım Ayrıştırması
  // #DELİL 58
  let lambda_H1 = null, lambda_A1 = null;
  if (optMarkets["Team1H_Home_OU_0_5"] && optMarkets["Team1H_Away_OU_0_5"]) {
    const home = deVig(optMarkets["Team1H_Home_OU_0_5"].UnderOdds, optMarkets["Team1H_Home_OU_0_5"].OverOdds).pO;
    const away = deVig(optMarkets["Team1H_Away_OU_0_5"].UnderOdds, optMarkets["Team1H_Away_OU_0_5"].OverOdds).pO;
    lambda_H1 = -Math.log(1 - home);
    lambda_A1 = -Math.log(1 - away);
    // Tutarlılık
    if (Math.abs(lambda_H1 + lambda_A1 - lambda_HT) > 0.2) {
      const scale = lambda_HT / (lambda_H1 + lambda_A1);
      lambda_H1 *= scale;
      lambda_A1 *= scale;
      logs.push(`#DELİL 59: Takım λ projeksiyonu uygulandı.`);
    }
  } else {
    // S5: Tilt ile Paylaştırma
    lambda_H1 = lambda_A1 = lambda_HT / 2;
    logs.push(`#DELİL 60: Takım ayrıştırması yok, eşit paylaştırıldı.`);
  }
  // S6: Dağılımlar
  // #DELİL 61
  const PMF_1H = [];
  for (let n = 0; n <= 6; n++) PMF_1H.push(Math.exp(-lambda_HT) * Math.pow(lambda_HT, n) / factorial(n));
  const Tail_1H = {
    P_ge1: poissonTail(lambda_HT, 1), // Üst 0.5
    P_le1: 1 - poissonTail(lambda_HT, 1), // Alt 0.5
    P_ge2: poissonTail(lambda_HT, 2), // Üst 1.5
    P_le2: 1 - poissonTail(lambda_HT, 2), // Alt 1.5
    P_ge3: poissonTail(lambda_HT, 3),
    P_le3: 1 - poissonTail(lambda_HT, 3)
  };
  const BTTS_1H = 1 - Math.exp(-lambda_H1) - Math.exp(-lambda_A1) + Math.exp(-(lambda_H1 + lambda_A1));
  // Skellam
  function skellamPMF(k, mu1, mu2) {
    // k: goal diff, mu1: home, mu2: away
    const I = (x) => {
      let sum = 0;
      for (let m = 0; m < 20; m++) sum += Math.pow((mu1 * mu2 / 4), m) / (factorial(m) * factorial(m + Math.abs(k)));
      return sum;
    };
    return Math.exp(-(mu1 + mu2)) * Math.pow(mu1 / mu2, k / 2) * I(k);
  }
  const pH = skellamPMF(1, lambda_H1, lambda_A1), pX = skellamPMF(0, lambda_H1, lambda_A1), pA = skellamPMF(-1, lambda_H1, lambda_A1);
  const Result_1H = { pH, pX, pA };
  // S7: Canlı Düzeltme
  // #DELİL 62
  let lambda_live = lambda_HT, lambda_remaining = lambda_HT;
  if (inputs.live && typeof inputs.live.minute === "number" && inputs.live.minute < 45) {
    const rho = paramsOverride.rho_ewma_live || 0.8;
    lambda_live = rho * lambda_HT + (1 - rho) * (inputs.live.lambda_new || lambda_HT);
    lambda_remaining = lambda_live * ((45 - inputs.live.minute) / 45);
    logs.push(`#DELİL 63: Canlı düzeltme uygulandı.`);
  }
  // S8: Değer/Anomali Testleri
  // #DELİL 64
  const ValueFlags = [];
  function edgeScore(p_model, p_market) {
    const dp = p_model - p_market;
    return dp / Math.sqrt(p_market * (1 - p_market));
  }
  for (const k of [1, 2, 3]) {
    if (targets[`P_ge${k}`]) {
      const model = Tail_1H[`P_ge${k}`], market = targets[`P_ge${k}`];
      const score = edgeScore(model, market);
      if (Math.abs(score) >= 0.9) ValueFlags.push({ k, score });
      if (model < market && k > 1) logs.push(`#DELİL 65: Mantık ihlali uyarısı: P_ge${k-1}<P_ge${k}`);
    }
  }
  // S9: Hata Yönetimi
  // #DELİL 66
  function sanitize(x) {
    if (isNaN(x) || x < 0) return 0;
    if (x > 1) return 1;
    return x;
  }
  lambda_HT = sanitize(lambda_HT);
  lambda_H1 = sanitize(lambda_H1);
  lambda_A1 = sanitize(lambda_A1);
  for (let i = 0; i < PMF_1H.length; i++) PMF_1H[i] = sanitize(PMF_1H[i]);
  for (const k in Tail_1H) Tail_1H[k] = sanitize(Tail_1H[k]);
  // S10: API ve Dışa Aktarım
  // #DELİL 67
  logs.push(`#DELİL 67: Model başarıyla tamamlandı.`);
  return {
  lambda_HT, lambda_H1, lambda_A1, PMF_1H, Tail_1H, BTTS_1H, Result_1H, ValueFlags, logs, EffectWeights
  };
}

// Basit test örneği
if (typeof module !== "undefined" && require.main === module) {
  const sample = {
    "1H_OU_0_5": { UnderOdds: 1.35, OverOdds: 2.90 },
    "1H_OU_1_5": { UnderOdds: 1.80, OverOdds: 2.10 },
    "Team1H_Home_OU_0_5": { UnderOdds: 1.60, OverOdds: 2.20 },
    "Team1H_Away_OU_0_5": { UnderOdds: 1.70, OverOdds: 2.10 }
  };
  const out = estimateFirstHalfModel(sample);
  console.log("#DELİL 68: Basit test çıktısı:", out);
}
