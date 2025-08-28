// birinciyariciftesans.js
// Birinci Yarı Çifte Şans (1.Y 1-X, 1.Y 1-2, 1.Y X-2) için model
// Bilimsel etki puanları ve kaynak bahisler

export function estimateFirstHalfDoubleChanceModel(inputs, paramsOverride = {}) {
	const logs = [];
	// Bilimsel etki puanları ve kaynak bahisler
	const EffectWeights = [
		{ name: 'Birinci Yarı Çifte Şans', percent: 30 },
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

	// Basit model: 1.Y 1-X, 1.Y 1-2, 1.Y X-2 için olasılıklar
	// Girdi: inputs = { FHDC: [FHDC_1X_Odds, FHDC_12_Odds, FHDC_X2_Odds] }
	function deVig(odds) {
		const r = odds.map(o => 1 / o);
		const Z = r.reduce((a, b) => a + b, 0);
		return r.map(v => v / Z);
	}
	const out = {};
	if (inputs.FHDC) {
		const probs = deVig(inputs.FHDC);
		out.P_1Y_1X = probs[0];
		out.P_1Y_12 = probs[1];
		out.P_1Y_X2 = probs[2];
	}
	logs.push('Model başarıyla çalıştı.');
	return { ...out, EffectWeights, effectWeights: EffectWeights, logs };
}
// ...existing code...
// Efutbol UI için: tablo ve ana fonksiyon
export function calculateFirstHalfDoubleChance(inputs) {
	return estimateFirstHalfDoubleChanceModel(inputs);
}

export function getFirstHalfDoubleChanceTable(result) {
	if (!result || (!result.P_1Y_1X && !result.P_1Y_12 && !result.P_1Y_X2)) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>1.Yarı Çifte Şans Tablosu</caption><thead><tr><th>Bahis Türü</th><th>Olasılık (%)</th></tr></thead><tbody>
		<tr><td>1.Y 1-X</td><td>${((result.P_1Y_1X||0)*100).toFixed(2)}</td></tr>
		<tr><td>1.Y 1-2</td><td>${((result.P_1Y_12||0)*100).toFixed(2)}</td></tr>
		<tr><td>1.Y X-2</td><td>${((result.P_1Y_X2||0)*100).toFixed(2)}</td></tr>
	</tbody></table>`;
}
