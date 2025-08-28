// encokgololacakyari.js
// En çok gol olacak yarı (1.Y, Eşit, 2.Y) için model
// Bilimsel etki puanları ve kaynak bahisler

export function estimateMostGoalsHalfModel(inputs, paramsOverride = {}) {
	const logs = [];
	// Bilimsel etki puanları ve kaynak bahisler
	const EffectWeights = [
		{ name: 'En Çok Gol Olacak Yarı', percent: 30 },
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

	// Basit model: 1.Y, Eşit, 2.Y için olasılıklar
	// Girdi: inputs = { MostGoalsHalf: [FirstHalfOdds, DrawOdds, SecondHalfOdds] }
	function deVig(odds) {
		const r = odds.map(o => 1 / o);
		const Z = r.reduce((a, b) => a + b, 0);
		return r.map(v => v / Z);
	}
	const out = {};
	if (inputs.MostGoalsHalf) {
		const probs = deVig(inputs.MostGoalsHalf);
		out.P_1Y = probs[0];
		out.P_Esit = probs[1];
		out.P_2Y = probs[2];
	}
	logs.push('Model başarıyla çalıştı.');
	return { ...out, EffectWeights, effectWeights: EffectWeights, logs };
}
// ...existing code...
// Efutbol UI için: tablo ve ana fonksiyon
export function calculateMostGoalsHalf(inputs) {
	return estimateMostGoalsHalfModel(inputs);
}

export function getMostGoalsHalfTable(result) {
	if (!result || (!result.P_FirstHalf && !result.P_SecondHalf)) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>En Çok Gol Olacak Yarı Tablosu</caption><thead><tr><th>Bahis Türü</th><th>Olasılık (%)</th></tr></thead><tbody>
		<tr><td>1. Yarı</td><td>${((result.P_FirstHalf||0)*100).toFixed(2)}</td></tr>
		<tr><td>2. Yarı</td><td>${((result.P_SecondHalf||0)*100).toFixed(2)}</td></tr>
	</tbody></table>`;
}
