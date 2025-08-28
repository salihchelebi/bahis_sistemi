// toplamgol.js
// Her iki yarıda atılan toplam gol sayısı (0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5)
// Bilimsel etki puanları ve kaynak bahisler

export function estimateTotalGoalsModel(inputs, paramsOverride = {}) {
	const logs = [];
	// Bilimsel etki puanları ve kaynak bahisler
	const EffectWeights = [
		{ name: 'Toplam Gol', percent: 30 },
		{ name: 'Maç Sonucu', percent: 10 },
		{ name: 'Çifte Şans', percent: 5 },
		{ name: 'Handikaplı Maç Sonucu (1:0)', percent: 5 },
		{ name: 'Handikaplı Maç Sonucu (0:1)', percent: 2 },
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

	// Basit model: 0.5, 1.5, 2.5, ... 7.5 için Alt/Üst olasılıkları
	// Girdi: inputs = { OU_0_5: { UnderOdds, OverOdds }, OU_1_5: {...}, ... OU_7_5: {...} }
	function deVig(under, over) {
		const rU = 1 / under, rO = 1 / over, S = rU + rO;
		return { pU: rU / S, pO: rO / S };
	}
	const out = {};
	for (const k of ['0_5','1_5','2_5','3_5','4_5','5_5','6_5','7_5']) {
		const key = 'OU_' + k;
		if (inputs[key]) {
			const devig = deVig(inputs[key].UnderOdds, inputs[key].OverOdds);
			out['P_' + k + '_Ust'] = devig.pO;
			out['P_' + k + '_Alt'] = devig.pU;
		}
	}
	logs.push('Model başarıyla çalıştı.');
	return { ...out, EffectWeights, effectWeights: EffectWeights, logs };
}
// ...existing code...
// Efutbol UI için: tablo ve ana fonksiyon
export function calculateTotalGoals(inputs) {
	return estimateTotalGoalsModel(inputs);
}

export function getTotalGoalsTable(result) {
	if (!result || typeof result.P_TotalGoals === 'undefined') return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Toplam Gol Tablosu</caption><thead><tr><th>Bahis Türü</th><th>Olasılık (%)</th></tr></thead><tbody>
		<tr><td>Toplam Gol</td><td>${((result.P_TotalGoals||0)*100).toFixed(2)}</td></tr>
	</tbody></table>`;
}
