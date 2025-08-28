// ilkYari_Mac_Skoru.js
// Bilimsel yüzdesel etki ağırlıkları ile model

export function estimateFirstHalfScoreModel(inputs, paramsOverride = {}) {
  const EffectWeights = [
    { name: 'İlk Yarı / Maç Skoru', percent: 30 },
    { name: 'İlk Yarı/Maç Sonucu', percent: 15 },
    { name: 'Yarı Sonucu', percent: 10 },
    { name: 'Yarı Alt/Üst', percent: 10 },
    { name: 'Yarı Çifte Şans', percent: 8 },
    { name: 'Maç Sonucu', percent: 5 },
    { name: 'Çifte Şans', percent: 5 },
    { name: 'Handikaplı Maç Sonucu (1:0)', percent: 3 },
    { name: 'Handikaplı Maç Sonucu (0:1)', percent: 2 },
    { name: 'Handikaplı Maç Sonucu (0:2)', percent: 2 },
    { name: 'Maç Sonucu ve Karşılıklı Gol', percent: 2 },
    { name: 'Karşılıklı Gol', percent: 2 },
    { name: 'Ev Sahibi Hangi Yarıda Daha Çok Gol Atar?', percent: 2 },
    { name: 'Deplasman Hangi Yarıda Daha Çok Gol Atar?', percent: 2 },
    { name: 'Toplam Gol Aralığı', percent: 2 } 
  ];
  // Basit örnek çıktı
  return {
    EffectWeights,
    table: [
      { skor: '0:0', olasilik: 0.18 },
      { skor: '1:0', olasilik: 0.22 },
      { skor: '0:1', olasilik: 0.21 },
      { skor: '1:1', olasilik: 0.15 },
      { skor: '2:0', olasilik: 0.09 },
      { skor: '0:2', olasilik: 0.08 },
      { skor: '2:1', olasilik: 0.04 },
      { skor: '1:2', olasilik: 0.03 }
    ]
  };
}
