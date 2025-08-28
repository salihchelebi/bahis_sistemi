// Macingerikalaninikimkazanir.js
// Maçın geri kalanını kim kazanır (MS1, MSX, MS2)
// Bilimsel etki puanları ve kaynak bahisler

export function estimateRestOfMatchWinnerModel(inputs, paramsOverride = {}) {
	const logs = [];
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

	// Basit model: MS1, MSX, MS2 için olasılıklar
	// Girdi: inputs = { Rest_MS: [MS1_Odds, MSX_Odds, MS2_Odds] }
	function deVig(odds) {
		const r = odds.map(o => 1 / o);
		const Z = r.reduce((a, b) => a + b, 0);
		return r.map(v => v / Z);
	}
	const out = {};
	if (inputs.Rest_MS) {
		const probs = deVig(inputs.Rest_MS);
		out.P_MS1 = probs[0];
		out.P_MSX = probs[1];
		out.P_MS2 = probs[2];
	}
	logs.push('Model başarıyla çalıştı.');
	return { ...out, EffectWeights, effectWeights: EffectWeights, logs };
}
// ...existing code...
// Efutbol UI için: tablo ve ana fonksiyon
export function calculateWhoWinsRestOfMatch(inputs) {
	return estimateRestOfMatchWinnerModel(inputs);
}

export function getWhoWinsRestOfMatchTable(result) {
	if (!result || (!result.P_Home && !result.P_Draw && !result.P_Away)) return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Maçın Geri Kalanını Kim Kazanır Tablosu</caption><thead><tr><th>Bahis Türü</th><th>Olasılık (%)</th></tr></thead><tbody>
		<tr><td>Ev Sahibi</td><td>${((result.P_Home||0)*100).toFixed(2)}</td></tr>
		<tr><td>Beraberlik</td><td>${((result.P_Draw||0)*100).toFixed(2)}</td></tr>
		<tr><td>Deplasman</td><td>${((result.P_Away||0)*100).toFixed(2)}</td></tr>
	</tbody></table>`;
}
