// encokkorner.js
// Bilimsel yüzdesel etki ağırlıkları ile model

export function estimateMostCornersModel(inputs, paramsOverride = {}) {
	const EffectWeights = [
		{ name: 'En Çok Korner', percent: 40 },
		{ name: 'Toplam Korner Aralığı', percent: 20 },
		{ name: 'Ev Sahibi Korner Alt/Üst', percent: 10 },
		{ name: 'Deplasman Korner Alt/Üst', percent: 10 },
		{ name: 'Korner Tek/Çift', percent: 10 },
		{ name: 'Yarı Korner Aralığı', percent: 5 },
		{ name: 'Yarı Sonucu', percent: 5 }
	];
	// Basit örnek çıktı
	return {
		EffectWeights,
		table: [
			{ takim: 'Ev.', olasilik: 0.48 },
			{ takim: 'X', olasilik: 0.22 },
			{ takim: 'Dep.', olasilik: 0.30 }
		]
	};
}
