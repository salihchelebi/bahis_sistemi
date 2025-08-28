// Deplasman_Korner_Alt_us.js
// Bilimsel yüzdesel etki ağırlıkları ile model

export function estimateAwayCornerUnderOverModel(inputs, paramsOverride = {}) {
	const EffectWeights = [
		{ name: 'Deplasman Korner Alt/Üst', percent: 40 },
		{ name: 'Toplam Korner Aralığı', percent: 20 },
		{ name: 'En Çok Korner', percent: 10 },
		{ name: 'Ev Sahibi Korner Alt/Üst', percent: 10 },
		{ name: 'Korner Tek/Çift', percent: 10 },
		{ name: 'Yarı Korner Aralığı', percent: 5 },
		{ name: 'Yarı Sonucu', percent: 5 }
	];
	// Basit örnek çıktı
	return {
		EffectWeights,
		table: [
			{ secenek: 'Alt', olasilik: 0.41 },
			{ secenek: 'Üst', olasilik: 0.59 }
		]
	};
}
