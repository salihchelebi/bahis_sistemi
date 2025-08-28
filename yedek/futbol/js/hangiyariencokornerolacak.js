// hangiyariencokornerolacak.js
// Bilimsel yüzdesel etki (EffectWeights) ve model çıktısı
// 2.Y 1, 2.Y X, 2.Y 2 ve diğer fırsatlar için

export const EffectWeights = [
	{ market: 'Maç Sonucu', weight: 0.08 },
	{ market: 'Çifte Şans', weight: 0.04 },
	{ market: 'Handikaplı Maç Sonucu (1:0)', weight: 0.03 },
	{ market: 'Handikaplı Maç Sonucu (0:1)', weight: 0.03 },
	{ market: 'Handikaplı Maç Sonucu (0:2)', weight: 0.02 },
	{ market: 'İlk Yarı/Maç Sonucu', weight: 0.03 },
	{ market: 'Maç Sonucu ve 1,5 Alt/Üst', weight: 0.02 },
	{ market: 'Maç Sonucu ve 2,5 Alt/Üst', weight: 0.02 },
	{ market: 'Maç Sonucu ve 3,5 Alt/Üst', weight: 0.01 },
	{ market: 'Maç Sonucu ve 4,5 Alt/Üst', weight: 0.01 },
	{ market: 'Maç Sonucu ve Karşılıklı Gol', weight: 0.02 },
	{ market: 'Hangi Takım Kaç Farkla Kazanır?', weight: 0.01 },
	{ market: 'İlk Yarı / Maç Skoru', weight: 0.01 },
	{ market: 'Yarı Alt/Üst', weight: 0.04 },
	{ market: 'İki Yarı da 1,5 Alt', weight: 0.01 },
	{ market: 'İki Yarı da 1,5 Üst', weight: 0.01 },
	{ market: 'Karşılıklı Gol', weight: 0.02 },
	{ market: 'Yarı Karşılıklı Gol', weight: 0.02 },
	{ market: 'İlk Golü Hangi Takım Atar?', weight: 0.01 },
	{ market: 'Ev Sahibi Hangi Yarıda Daha Çok Gol Atar?', weight: 0.01 },
	{ market: 'Deplasman Hangi Yarıda Daha Çok Gol Atar?', weight: 0.01 },
	{ market: 'Korner/Kart', weight: 0.08 },
	{ market: 'Toplam Korner Aralığı', weight: 0.08 },
	{ market: 'Yarı Korner Aralığı', weight: 0.08 },
	{ market: 'En Çok Korner', weight: 0.08 },
	{ market: 'Yarı En Çok Korner', weight: 0.08 },
	{ market: 'İlk Korner', weight: 0.03 },
	{ market: 'Korner Tek/Çift', weight: 0.02 },
	{ market: 'Yarı Sonucu', weight: 0.03 },
	{ market: 'Yarı Çifte Şans', weight: 0.02 },
	{ market: '1.Y Sonucu ve 1.Y 1,5 Alt/Üst', weight: 0.01 },
	{ market: 'Yarı Sonucu ve 1. Yarı Karşılıklı Gol', weight: 0.01 },
	{ market: 'Ev Sahibi Her İki Yarıyı da Kazanır', weight: 0.01 },
	{ market: 'Deplasman Her İki Yarıyı da Kazanır', weight: 0.01 },
	{ market: 'Maç Sonucu Alt/Üst', weight: 0.01 },
	{ market: '2,5 Alt/Üst ve Karşılıklı Gol', weight: 0.01 },
	{ market: 'Taraf Alt/Üst', weight: 0.01 },
	{ market: 'Toplam Gol Aralığı', weight: 0.01 },
	{ market: 'En Çok Gol Olacak Yarı', weight: 0.01 },
	{ market: 'Tek/Çift', weight: 0.01 },
	{ market: 'Yarı Tek/Çift', weight: 0.01 }
];

// Model fonksiyonu: 2.Y 1, 2.Y X, 2.Y 2 ve diğer fırsatlar
export function calculateMostCornersSecondHalf(inputData) {
	// inputData: tüm market oranları ve istatistikler
	// Basit örnek model: (daha sonra gelişmiş formüller eklenebilir)
	// Her marketin etkisi EffectWeights ile çarpılır, normalize edilir
	let totalWeight = EffectWeights.reduce((acc, ew) => acc + ew.weight, 0);
	let results = [
		{ label: '2.Y 1', value: 0 },
		{ label: '2.Y X', value: 0 },
		{ label: '2.Y 2', value: 0 }
	];
	// Basit model: inputData[market] * weight
	for (let i = 0; i < results.length; i++) {
		let sum = 0;
		for (let ew of EffectWeights) {
			if (inputData[ew.market]) {
				sum += inputData[ew.market] * ew.weight;
			}
		}
		results[i].value = Math.round(100 * (sum / totalWeight)) / 100;
	}
	// Fırsat tablosu
	return {
		opportunities: results,
		effectWeights: EffectWeights
	};
}

// UI için tablo çıktısı
export function getCornersSecondHalfTable(modelResult) {
	// modelResult: calculateMostCornersSecondHalf çıktısı
	let html = '<table class="firsat-tablosu"><tr><th>Fırsat</th><th>Yüzde</th></tr>';
	for (let opp of modelResult.opportunities) {
		html += `<tr><td>${opp.label}</td><td>${opp.value}%</td></tr>`;
	}
	html += '</table>';
	// Tooltip için EffectWeights
	html += '<div class="effect-weights-tooltip">';
	for (let ew of modelResult.effectWeights) {
		html += `<span title="${ew.market}">${ew.market}: ${Math.round(ew.weight*100)}%</span><br/>`;
	}
	html += '</div>';
	return html;
}
