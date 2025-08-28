// ikinciyarisonucu.js
// İkinci Yarı Sonucu (2.Y 1, 2.Y X, 2.Y 2) için model
// Bilimsel etki puanları ve kaynak bahisler

export function estimateSecondHalfResultModel(inputs, paramsOverride = {}) {
	const logs = [];
	// Bilimsel etki puanları ve kaynak bahisler
	const EffectWeights = [
		{ name: 'İkinci Yarı Sonucu', percent: 30 },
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

	// Basit model: 2.Y 1, 2.Y X, 2.Y 2 için olasılıklar
	// Girdi: inputs = { SH2: [SH2_1_Odds, SH2_X_Odds, SH2_2_Odds] }
	function deVig(odds) {
		const r = odds.map(o => 1 / o);
		const Z = r.reduce((a, b) => a + b, 0);
		return r.map(v => v / Z);
	}
	const out = {};
	if (inputs.SH2) {
		const probs = deVig(inputs.SH2);
		out.P_2Y_1 = probs[0];
		out.P_2Y_X = probs[1];
		out.P_2Y_2 = probs[2];
	}
	logs.push('Model başarıyla çalıştı.');
	return { ...out, EffectWeights, effectWeights: EffectWeights, logs };
}
// ...existing code...
// Efutbol UI için: tablo ve ana fonksiyon
export function calculateSecondHalfResult(inputs) {
	return estimateSecondHalfResultModel(inputs);
}

export function getSecondHalfResultTable(result) {
	if (!result || (!result.P_2H_1 && !result.P_2H_X && !result.P_2H_2)) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>2.Yarı Sonucu Tablosu</caption><thead><tr><th>Bahis Türü</th><th>Olasılık (%)</th></tr></thead><tbody>
		<tr><td>2Y 1</td><td>${((result.P_2H_1||0)*100).toFixed(2)}</td></tr>
		<tr><td>2Y X</td><td>${((result.P_2H_X||0)*100).toFixed(2)}</td></tr>
		<tr><td>2Y 2</td><td>${((result.P_2H_2||0)*100).toFixed(2)}</td></tr>
	</tbody></table>`;
}
