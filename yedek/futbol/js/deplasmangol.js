// deplasmangol.js
// Deplasman gol modeli (1. yarı ve 2. yarı)
// Bilimsel etki puanları ve kaynak bahisler

export function estimateAwayGoalModel(inputs, paramsOverride = {}) {
	const logs = [];
	// Bilimsel etki puanları ve kaynak bahisler
	const EffectWeights = [
		{ name: 'Deplasman Gol', percent: 30 },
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
		{ name: 'Deplasman Hangi Yarıda Daha Çok Gol Atar?', percent: 5 },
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

	// Basit model: 1. yarı ve 2. yarı için gol olasılıkları
	// Girdi: inputs = { Away1H_OU: { UnderOdds, OverOdds }, Away2H_OU: { UnderOdds, OverOdds } }
	function deVig(under, over) {
		const rU = 1 / under, rO = 1 / over, S = rU + rO;
		return { pU: rU / S, pO: rO / S };
	}
	const out = {};
	if (inputs.Away1H_OU) {
		const devig1 = deVig(inputs.Away1H_OU.UnderOdds, inputs.Away1H_OU.OverOdds);
		out.P_1H_Ust = devig1.pO;
		out.P_1H_Alt = devig1.pU;
	}
	if (inputs.Away2H_OU) {
		const devig2 = deVig(inputs.Away2H_OU.UnderOdds, inputs.Away2H_OU.OverOdds);
		out.P_2H_Ust = devig2.pO;
		out.P_2H_Alt = devig2.pU;
	}
	logs.push('Model başarıyla çalıştı.');
	return { ...out, EffectWeights, effectWeights: EffectWeights, logs };
}
// ...existing code...
// Efutbol UI için: tablo ve ana fonksiyon
export function calculateAwayGoals(inputs) {
	return estimateAwayGoalModel(inputs);
}

export function getAwayGoalsTable(result) {
	if (!result || typeof result.P_AwayGoals === 'undefined') return '<span style="color:#c00;font-weight:bold">Veri yok</span>';
	return `<table class='firsat-table'><caption>Deplasman Gol Tablosu</caption><thead><tr><th>Bahis Türü</th><th>Olasılık (%)</th></tr></thead><tbody>
		<tr><td>Deplasman Gol</td><td>${((result.P_AwayGoals||0)*100).toFixed(2)}</td></tr>
	</tbody></table>`;
}
