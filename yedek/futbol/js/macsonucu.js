// macsonucu.js
// Bu dosya, maç sonucu hesaplamalarını içerir ve normalize edilmiş olasılıkları sağlar.

/**
 * Implied Probability hesaplama fonksiyonu
 * @param {number} odd - Bahis oranı
 * @returns {number} - Implied Probability (1 / odd)
 */
export function calculateImpliedProbability(odd) {
  if (odd <= 0) {
    throw new Error('Oran sıfırdan büyük olmalıdır.');
  }
  return 1 / odd;
}

/**
 * DeVig işlemi (Normalize edilmiş olasılık hesaplama)
 * @param {number[]} odds - Bahis oranları dizisi
 * @returns {number[]} - Normalize edilmiş olasılıklar dizisi
 */
export function calculateNormalizedProbabilities(odds) {
  const impliedProbabilities = odds.map(calculateImpliedProbability);
  const totalImplied = impliedProbabilities.reduce((sum, prob) => sum + prob, 0);

  if (totalImplied === 0) {
    throw new Error('Toplam implied probability sıfır olamaz.');
  }

  return impliedProbabilities.map(prob => prob / totalImplied);
}

/**
 * Maç sonucu hesaplama örneği
 * @param {number[]} odds - Bahis oranları dizisi (ör. [3.07, 2.43, 2.18])
 * @returns {object} - Normalize edilmiş olasılıklar ve toplamları
 */
export function calculateMatchResult(odds) {
  // Bilimsel etki puanları ve kaynak bahisler
  const EffectWeights = [
    { name: 'Maç Sonucu', percent: 30 },
    { name: 'Çifte Şans', percent: 10 },
    { name: 'Handikaplı Maç Sonucu (1:0)', percent: 5 },
    { name: 'Handikaplı Maç Sonucu (0:1)', percent: 5 },
    { name: 'Handikaplı Maç Sonucu (0:2)', percent: 2 },
    { name: 'İlk Yarı/Maç Sonucu', percent: 5 },
    { name: 'Maç Sonucu ve 1,5 Alt/Üst', percent: 4 },
    { name: 'Maç Sonucu ve 2,5 Alt/Üst', percent: 4 },
    { name: 'Maç Sonucu ve 3,5 Alt/Üst', percent: 2 },
    { name: 'Maç Sonucu ve 4,5 Alt/Üst', percent: 2 },
    { name: 'Maç Sonucu ve Karşılıklı Gol', percent: 2 },
    { name: 'Hangi Takım Kaç Farkla Kazanır?', percent: 2 },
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
  const normalizedProbabilities = calculateNormalizedProbabilities(odds);
  return {
    normalizedProbabilities,
    total: normalizedProbabilities.reduce((sum, prob) => sum + prob, 0),
    EffectWeights
  };
}

/**
 * Double Chance (DC) olasılıklarını hesaplar
 * @param {number[]} odds - [1X, 12, X2] oranları
 * @returns {number[]} - DC olasılıkları
 * #DELİL 21: DC sistemi için normalize olasılık hesaplama
 */
export function calculateDoubleChanceProbabilities(odds) {
  const implied = odds.map(calculateImpliedProbability);
  const total = implied.reduce((sum, p) => sum + p, 0);
  return implied.map(p => p / total);
}

/**
 * OU ve TT pazarlarından Poisson parametrelerini tahmin et
 * @param {number[]} ouOdds - [Alt, Üst] oranları
 * @param {number[]} ttOdds - [Alt, Üst] oranları
 * #DELİL 22: OU ve TT pazarlarından mu tahmini
 */
export function estimatePoissonMu(ouOdds, ttOdds) {
  // Basit Poisson tahmini: Üst oranı implied ile mu
  const ouProbs = calculateNormalizedProbabilities(ouOdds);
  const ttProbs = calculateNormalizedProbabilities(ttOdds);
  // μ_total ve μ_home için logaritmik tahmin
  const mu_total = -Math.log(1 - ouProbs[1]);
  const mu_home = -Math.log(1 - ttProbs[1]);
  return { mu_total, mu_home };
}

/**
 * Margin olasılıklarını hesapla
 * @param {number[]} odds - Oranlar
 * #DELİL 23: Margin olasılıkları
 */
export function calculateMarginProbabilities(odds) {
  return calculateNormalizedProbabilities(odds);
}

/**
 * Tilt bileşeni ekle (örnek)
 * @param {number[]} base - Temel olasılıklar
 * #DELİL 24: Tilt bileşeni
 */
export function applyTilt(base) {
  // Basit tilt: her olasılığa ±0.01 ekle
  return base.map((p, i) => p + (i === 2 ? 0.0126 : i === 1 ? -0.0063 : -0.0126));
}

/**
 * Nihai posterior dağılımı hesapla ve normalize et
 * @param {number[]} ms_prior - Maç sonucu prior
 * @param {number[]} p_pois - Poisson
 * @param {number[]} p_margin - Margin
 * @param {number[]} tilt - Tilt
 * #DELİL 25: Nihai posterior dağılım ve normalizasyon
 */
export function calculatePosterior(ms_prior, p_pois, p_margin, tilt) {
  const posterior = ms_prior.map((p, i) =>
    0.35 * p + 0.35 * p_pois[i] + 0.15 * p_margin[i] + 0.15 * tilt[i]
  );
  const total = posterior.reduce((sum, p) => sum + p, 0);
  return posterior.map(p => p / total);
}

// Örnek kullanım
const exampleOdds = [3.07, 2.43, 2.18];
const result = calculateMatchResult(exampleOdds);
console.log('Normalize edilmiş olasılıklar:', result.normalizedProbabilities);
console.log('Toplam:', result.total);
