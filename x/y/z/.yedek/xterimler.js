globalThis.LEXICON = globalThis.LEXICON || {};
globalThis.PHRASEBOOK = globalThis.PHRASEBOOK || {};

// Excel tarzı Terimler Sözlüğü ve dönüştürücüler (EN → TR)
// Tablo kolonları (7 sütun): ANABAHİS ADI | BAHİS ADI | P(%) | FAIR | EV(%) | FIRSAT ORANLAR | STANDART SAPMA

// Görünür başlıklar (örnek ifadesi kaldırılmış)
export const HEADERS_TR = [
	'ANABAHİS ADI',
	'BAHİS ADI',
	'P(%)',
	'FAIR',
	'EV(%)',
	'FIRSAT ORANLAR',
	'STANDART SAPMA'
];

// Geriye dönük uyum için (isterseniz BAHİS ADI (ÖRNEK))
export const HEADERS_TR_LEGACY = [
	'ANABAHİS ADI',
	'BAHİS ADI (ÖRNEK)',
	'P(%)',
	'FAIR',
	'EV(%)',
	'FIRSAT ORANLAR',
	'STANDART SAPMA'
];

// İngilizce → Türkçe başlık sözlüğü (eş/anlamlı anahtarlarla)
export const TERM_MAP = {
	'Main Bet Name': 'ANABAHİS ADI',
	'Main': 'ANABAHİS ADI',
	'Market': 'ANABAHİS ADI',
	'Market Name': 'ANABAHİS ADI',

	'Bet Name (Sample)': 'BAHİS ADI',
	'Bet Name': 'BAHİS ADI',
	'Bet': 'BAHİS ADI',
	'Selection': 'BAHİS ADI',

	'P (Probability %)': 'P(%)',
	'Probability %': 'P(%)',
	'Probability': 'P(%)',
	'P%': 'P(%)',
	'P': 'P(%)',

	'Fair Odds': 'FAIR',
	'Fair': 'FAIR',
	'Adil Oran': 'FAIR',

	'Expected Value % (EV%)': 'EV(%)',
	'Expected Value %': 'EV(%)',
	'EV%': 'EV(%)',
	'EV': 'EV(%)',

	'Opportunity Odds': 'FIRSAT ORANLAR',
	'Our Odds': 'FIRSAT ORANLAR',
	'Opportunity': 'FIRSAT ORANLAR',

	'Standard Deviation': 'STANDART SAPMA',
	'Std Dev': 'STANDART SAPMA',
	'SD%': 'STANDART SAPMA'
};

// Yardımcılar
const EPS = 1e-12;
const toNum = (v)=> {
	if (v == null || v === '' || Number.isNaN(v)) return NaN;
	if (typeof v === 'number') return v;
	const s = String(v).trim().replace('%','').replace(',', '.');
	const n = Number(s);
	return Number.isFinite(n) ? n : NaN;
};
const clamp = (x, min= -1e9, max= 1e9) => Math.min(max, Math.max(min, x));

// Başlık normalizasyonu (EN→TR); keepSampleLabel=true ise “BAHİS ADI (ÖRNEK)” kullanır
export function mapHeadersToTR(headers = [], { keepSampleLabel = false } = {}) {
	const tr = [];
	for (const h of headers) {
		const key = String(h||'').trim();
		let trg = TERM_MAP[key] || key;
		if (trg === 'BAHİS ADI' && keepSampleLabel) trg = 'BAHİS ADI (ÖRNEK)';
		tr.push(trg);
	}
	return tr;
}

// Tek satır dönüştürücü (EN alan adları → TR kolonlarına oturtur)
// Giriş object olabilir: { 'Main Bet Name': 'Toplam Gol', 'Bet Name': '2.5 Üst', 'P (Probability %)': 52.3, ... }
export function mapEnglishRowToTR(row = {}, { computeFallbacks = true } = {}) {
	// Ana alanları topla (esnek anahtarlar)
	const main = row['ANABAHİS ADI'] ?? row['Main Bet Name'] ?? row['Main'] ?? row['Market'] ?? row['Market Name'] ?? '-';
	const bet  = row['BAHİS ADI'] ?? row['Bet Name (ÖRNEK)'] ?? row['Bet Name'] ?? row['Bet'] ?? row['Selection'] ?? '-';

	// Sayısallar
	let pPct   = toNum(row['P(%)'] ?? row['P (Probability %)'] ?? row['Probability %'] ?? row['P%'] ?? row['P']);
	let fair   = toNum(row['FAIR'] ?? row['Fair Odds'] ?? row['Fair']);
	let evPct  = toNum(row['EV(%)'
	let our    = toNum(row['FIRSAT ORANLAR'] ?? row['Opportunity Odds'] ?? row['Our Odds'] ?? row['Opportunity']);
	let sd     = toNum(row['STANDART SAPMA'] ?? row['Standard Deviation'] ?? row['Std Dev'] ?? row['SD%']);

	// Tamamlayıcı hesaplar (opsiyonel)
	if (computeFallbacks) {
		// P% yoksa fair→pPct türet
		if (!Number.isFinite(pPct)) {
			const f = toNum(row['Fair Odds'] ?? row['Fair']);
			if (Number.isFinite(f) && f > EPS) pPct = clamp(100 / f, 0, 100);
		}
		// Fair yoksa pPct→fair türet
		if (!Number.isFinite(fair) && Number.isFinite(pPct) && pPct > EPS) {
			fair = clamp(100 / pPct, EPS, 1e9);
		}
		// EV% yoksa hesap (Book odds gerekiyorsa row.Book veya row['Book Odds'] beklenir)
		if (!Number.isFinite(evPct) && Number.isFinite(pPct)) {
			const bookOdds =
				toNum(row['Book'] ?? row['Book Odds'] ?? row['Odds'] ?? row['odd'] ?? row['price'] ?? row['o']);
			const p = clamp(pPct / 100, 0, 1);
			if (Number.isFinite(bookOdds) && bookOdds > 1) {
				evPct = clamp(((bookOdds * p) - 1) * 100, -100, 1e6);
			}
		}
		// Fırsat Oranlar yoksa pPct veya pAdj’tan türet
		if (!Number.isFinite(our)) {
			const pAdj = toNum(row['P_adj'] ?? row['PAdj'] ?? row['Adjusted P%']);
			const pUse = Number.isFinite(pAdj) ? pAdj : pPct;
			if (Number.isFinite(pUse) && pUse > EPS) our = clamp(100 / pUse, EPS, 1e9);
		}
	}

	// Çıktı (TR kolon isimleri ile)
	return {
		'ANABAHİS ADI': String(main||'-'),
		'BAHİS ADI': String(bet||'-'),
		'P(%)': Number.isFinite(pPct) ? Number(pPct.toFixed(2)) : null,
		'FAIR': Number.isFinite(fair) ? Number(fair.toFixed(2)) : null,
		'EV(%)': Number.isFinite(evPct) ? Number(evPct.toFixed(2)) : null,
		'FIRSAT ORANLAR': Number.isFinite(our) ? Number(our.toFixed(2)) : null,
		'STANDART SAPMA': Number.isFinite(sd) ? Number(sd.toFixed(2)) : null
	};
}

// Çoklu satır
export function mapEnglishRowsToTR(rows = [], opts = {}) {
	return rows.map(r => mapEnglishRowToTR(r, opts));
}

// TSV/CSV üreticiler (Excel dostu)
export function toTSV(trRows = [], { keepSampleLabel = false } = {}) {
	const headers = keepSampleLabel ? HEADERS_TR_LEGACY : HEADERS_TR;
	const esc = (v) => (v==null ? '' : String(v).replace(/\t/g,' ').replace(/\r?\n/g,' '));
	const lines = [ headers.join('\t') ];
	for (const r of trRows) {
		lines.push([
			esc(r['ANABAHİS ADI']),
			esc(r['BAHİS ADI'] ?? r['BAHİS ADI (ÖRNEK)']),
			esc(r['P(%)']),
			esc(r['FAIR']),
			esc(r['EV(%)']),
			esc(r['FIRSAT ORANLAR']),
			esc(r['STANDART SAPMA'])
		].join('\t'));
	}
	return lines.join('\n');
}
export function toCSV(trRows = [], { keepSampleLabel = false } = {}) {
	const headers = keepSampleLabel ? HEADERS_TR_LEGACY : HEADERS_TR;
	const q = (v)=> {
		const s = v==null ? '' : String(v);
		return /[",\r\n]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s;
	};
	const lines = [ headers.map(q).join(',') ];
	for (const r of trRows) {
		lines.push([
			q(r['ANABAHİS ADI']),
			q(r['BAHİS ADI'] ?? r['BAHİS ADI (ÖRNEK)']),
			q(r['P(%)']),
			q(r['FAIR']),
			q(r['EV(%)']),
			q(r['FIRSAT ORANLAR']),
			q(r['STANDART SAPMA'])
		].join(','));
	}
	return lines.join('\n');
}

// Basit örnek kullanım (yorumlayın veya konsolda deneyin)
// const en = [{ 'Main Bet Name':'Toplam Gol', 'Bet Name':'2.5 Üst', 'P (Probability %)':52.3, 'Fair Odds':1.91, 'Expected Value % (EV%)':3.8, 'Opportunity Odds':1.85, 'Standard Deviation': 6.2 }];
// const tr = mapEnglishRowsToTR(en);
// console.log(toTSV(tr));

// PHRASEBOOK senaryoları
PHRASEBOOK['posEV_strong'] = {
    banner: "Güçlü pozitif EV fırsatı tespit edildi!",
    risk_note: "Bu tür fırsatlar genellikle yüksek değerli ancak dikkatli analiz gerektirir.",
    recommendations: ["Benzer maçların geçmiş performansını kontrol edin.", "Takımların son durumlarını gözden geçirin."]
};

PHRASEBOOK['negEV_high'] = {
    banner: "Yüksek negatif EV'li bir pazar bulundu.",
    risk_note: "Bu pazardan kaçınmak genellikle daha iyidir.",
    recommendations: ["Daha iyi fırsatlar için diğer pazarlara odaklanın."]
};

PHRASEBOOK['BTTS_yes_favored'] = {
    banner: "Karşılıklı gol (BTTS: Evet) senaryosu ağır basıyor.",
    risk_note: "Her iki takımın da gol atma potansiyeli yüksek görünüyor.",
    recommendations: ["Hücum güçlerini ve savunma zayıflıklarını karşılaştırın."]
};

PHRASEBOOK['derby_special'] = {
    banner: "Derbi haftası! Oranlarda beklenmedik dalgalanmalar olabilir.",
    risk_note: "Derbi maçları genellikle form durumundan bağımsız sonuçlanabilir.",
    recommendations: ["Psikolojik faktörleri ve taraftar etkisini göz önünde bulundurun."]
};

PHRASEBOOK['form_vs_history'] = {
    banner: "Bir takım formda, diğeri ise tarihsel olarak üstün.",
    risk_note: "Form mu, tarih mi? Zor bir karar.",
    recommendations: ["Maçın oynanacağı stadyum gibi dış faktörleri de değerlendirin."]
};

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-21'; module.exports.__edited_by='iter-batch-21'; } } catch(e) {}
