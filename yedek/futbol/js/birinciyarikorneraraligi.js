// birinciyarikorneraraligi.js
// Bilimsel yüzdesel etki ağırlıkları ile model

export function estimateFirstHalfCornerRangeModel(inputs, paramsOverride = {}) {
  const EffectWeights = [
    { name: '1. Yarı Korner Aralığı', percent: 35 },
    { name: 'Toplam Korner Aralığı', percent: 20 },
    { name: 'En Çok Korner', percent: 10 },
    { name: 'Korner Alt/Üst', percent: 10 },
    { name: 'Ev Sahibi Korner Alt/Üst', percent: 8 },
    { name: 'Deplasman Korner Alt/Üst', percent: 8 },
    { name: 'Korner Tek/Çift', percent: 5 },
    { name: 'Yarı Sonucu', percent: 4 }
  ];
  // Basit örnek çıktı
  return {
    EffectWeights,
    table: [
      { aralik: '0-4', olasilik: 0.32 },
      { aralik: '5-6', olasilik: 0.41 },
      { aralik: '7+', olasilik: 0.27 }
    ]
  };
}
