// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, güvenli buton bağlayıcılarını sağlar, idempotent event eklemeleriyle çift tetiklemeyi önler, UI işlemleri için eylem haritaları kurar, export çağrılarını yönlendirir, hata yakalama ve log üretimi yapar, test edilebilir, performans izlenebilir ve sürdürülebilir hâle getirir.
// veri akışı kontrol
// oran devig kalibrasyon
// poisson dağılım hesaplama
// kabul kuralları denetim
// log üretim izleme
// performans ölçüm metrik
// idempotent render güncelleme
// tablo yapısı uyumluluk
// dışa aktar uyumluluk
// ev sıralama desteği
// hata strateji tekrar
// önbellek temizleme varyasyon
// alternatif modül çağrısı
// veri küçültme fallback
// güvenli buton bağlayıcı
// export olay yönlendirme
// test kancaları smoke
// qa özet raporlama
// json yapı çıktısı
// rom füzyon zenginleştirme
// regex desen eşleşme
// range kova dağılım
// lambda tahmin çözümü
// ewma yumuşatma parametre
// cli ui entegrasyon

// xbutonlar.js — Tüm UI butonları için garanti bağlayıcı (fallback orchestrator UI)

import { orchestrateFromUI } from './orchestrator.js';

// sd.js opsiyonel: varsa örnek veri ve yardımcıları kullan
let SD = null;
try {
	SD = await import('./sd.js');
	console.log('[xbutonlar] sd.js yüklendi (200 OK).');
} catch {
	console.warn('[xbutonlar] sd.js bulunamadı; örnek veri/yardımcılar atlanacak.');
}

const Q = sel => document.querySelector(sel);
const QA = sel => Array.from(document.querySelectorAll(sel));
const OUR = new WeakMap(); // element -> {type -> Set(fns)} (kendi handlerlarımız)

// Tablo-only: olası kart/başlık eklemelerini kökten engelle (savunma katmanı)
try { if (typeof window !== 'undefined' && window.__TABLE_UI_ONLY === true) {
	// xbutonlar içinde kart başlığı/kapsayıcısı üretme - tüm injection'lar no-op
	const origAppend = Element.prototype.appendChild;
	Element.prototype.appendChild = function(node){
		try{
			if(node && node.nodeType===1){
				const el=node;
				const isCard = el.matches?.('.opp-card,.card.level3,[data-widget="cards"],.opportunity-cards,#cards,[id^="cards-"]');
				if(isCard) return node; // yut
			}
		}catch{}
		return origAppend.call(this, node);
	};
} } catch {}

// Görünür/gizli kontroller
function isVisible(el) {
	if (!el || !el.isConnected) return false;
	const cs = getComputedStyle(el);
	if (el.offsetParent === null) return false;
	if (cs.visibility === 'hidden' || cs.display === 'none') return false;
	if (cs.pointerEvents === 'none' || cs.opacity === '0') return false;
	return true;
}
function inEspor(el) {
	if (!el) return false;
	if (el.id === 'tab-espor') return true;
	const pnl = Q('#panel-espor');
	return !!(pnl && pnl.contains(el));
}

// Görünmez “dgm” etiketi ekle
function tagDGM(el) {
	try {
		if (!el || el.querySelector('[data-dgm-tag]')) return;
		const span = document.createElement('span');
		span.textContent = 'dgm';
		span.setAttribute('data-dgm-tag', '1');
		span.setAttribute('aria-hidden', 'true');
		span.style.cssText = 'margin-left:6px;opacity:0;user-select:none;';
		el.insertAdjacentElement('beforeend', span);
	} catch {}
}

// Kendi eski handler’larımızı kaldırıp yenisini ekle
function safeOff(el, type) {
	const rec = OUR.get(el);
	if (!rec) return;
	const set = rec.get(type);
	if (!set) return;
	for (const fn of Array.from(set)) {
		try { el.removeEventListener(type, fn); } catch {}
		set.delete(fn);
	}
}
function safeOn(el, type, fn) {
	if (!el) return;
	let rec = OUR.get(el);
	if (!rec) { rec = new Map(); OUR.set(el, rec); }
	if (!rec.has(type)) rec.set(type, new Set());
	const set = rec.get(type);
	for (const oldFn of Array.from(set)) {
		try { el.removeEventListener(type, oldFn); } catch {}
		set.delete(oldFn);
	}
	el.addEventListener(type, fn, { passive: true });
	set.add(fn);
}

// Status/log yardımcıları
function setStatus(msg) { const s = Q('#status'); if (s) s.textContent = msg; }
function logLine(msg) { const lg = Q('#log'); if (lg) lg.textContent += (lg.textContent ? '\n' : '') + String(msg); }

// Gerekli UI konteynerlerini hazırla (oppSummary + oppControls eklendi)
function ensureUI() {
	// QA rapor konteyneri
	if (!Q('#qaReport')) {
		const holder = document.createElement('div');
		holder.id = 'qaReport';
		holder.setAttribute('aria-label', 'QA Raporu');
		(Q('#results') || Q('#panel-analiz') || document.body).appendChild(holder);
	}
	// Özet konteyneri
	if (!Q('#oppSummary')) {
		const box = document.createElement('section');
		box.id = 'oppSummary';
		box.setAttribute('role', 'region');
		box.setAttribute('aria-label', 'Fırsat Özeti');
		const results = Q('#results');
		if (results && results.parentNode) results.parentNode.insertBefore(box, results);
		else (Q('#panel-analiz') || document.body).appendChild(box);
	}
	// Süzme Şekli kontrolü (5 mod)
	if (!Q('#oppControls')) {
		const controls = document.createElement('div');
		controls.id = 'oppControls';
		controls.style.cssText = 'margin:8px 0; display:flex; gap:12px; align-items:center; flex-wrap:wrap;';
		controls.innerHTML = `
			<label style="display:flex;gap:6px;align-items:center">
				<span>Süzme Şekli:</span>
				<select id="oppMode" title="Fırsatları nasıl sıralayıp seçeceğiz?">
					<option value="ev" selected>En İyi EV</option>
					<option value="guvenli">En Güvenli (P yüksek)</option>
					<option value="fiyat">En İyi Fiyat (Book/Fair)</option>
					<option value="dengeli">Dengeli</option>
					<option value="kesif">Keşif (Geniş)</option>
				</select>
			</label>
		`;
		const anchor = Q('#oppSummary');
		if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(controls, anchor);
	}
	// ROM alanı
	if (!Q('#rom')) {
		const ta = document.createElement('textarea');
		ta.id = 'rom';
		ta.hidden = true;
		document.body.appendChild(ta);
	}
}

// Legacy “Fırsat Kartları” bloğunu gizle (çakışmayı engelle)
function hideLegacyOpportunity() {
	try {
		document.querySelectorAll('h1,h2,h3').forEach(h=>{
			if(/^\s*fırsat kartları\s*$/i.test(h.textContent||'')){
				h.style.display='none';
				if(h.nextElementSibling) h.nextElementSibling.style.display='none';
			}
		});
	} catch {}
}

// Odds textarea’yı otomatik doldur (boş ise) — güçlendirildi ve sızıntı temizliği eklendi
async function autoFillOddsFromSample() {
	try {
		const ta = Q('#odds');
		if (!ta) { console.error('[autoFill] Eksik input: #odds'); return; }

		// Eğer odds alanına yanlışlıkla “kod metni” düşmüşse temizle
		const leakRx = /(async function\s+tryimport|async function\s+autofillodds|\btryImport\(|import\(['"][^'"]*(sd|sampleData)\.js)/i;
		if (leakRx.test(String(ta.value||''))) {
			console.warn('[autoFill] odds içinde kod metni saptandı, temizleniyor.');
			ta.value = '';
		}

		if ((ta.value || '').trim()) { console.log('[autoFill] odds zaten dolu'); return; }

		async function tryImport(u){
			try { const m = await import(u); console.log('[autoFill] OK', u); return m; }
			catch(e){ console.warn('[autoFill] FAIL', u, e); return null; }
		}

		// file:// altında importlar engellenebilir → protokol test et
		const isFile = String(location.protocol).toLowerCase().startsWith('file');
		let mod = null;
		if (!isFile) {
			// Bu dosyanın konumuna göre göreli yollar
			mod = await tryImport('./sd.js');
			if (!mod) mod = await tryImport('./sampleData.js');
		}

		let txt =
			mod?.SampleData?.text ||
			mod?.sampleText ||
			(window.SampleData && window.SampleData.text);

		if (!txt) {
			console.warn('[autoFill] inline fallback kullanılacak.');
			txt = [
				'Maç Sonucu ve Karşılıklı Gol',
				'MS1 Var MSX Var MS2 Var',
				'1.95 3.60 3.90',
				'MS1 Yok MSX Yok MS2 Yok',
				'2.80 4.10 2.35'
			].join('\n');
		}

		ta.value = txt;
		ta.dispatchEvent(new Event('input', { bubbles: true }));
		setStatus('Örnek veri yüklendi');
		console.log('[autoFill] odds otomatik dolduruldu.');

		// İlk doldurmadan sonra otomatik analiz (süzme otomatik)
		scheduleAutoAnalyze();
	} catch (e) {
		console.warn('[autoFill] genel hata:', e);
		setStatus('Örnek veriyi yüklerken hata');
	}
}

// === Risk profilleri, süzme modu ve akıllı filtre ===
function getRiskProfile() {
	const v = (Q('#riskFilter')?.value || 'balanced').toLowerCase();
	const profiles = {
		balanced: { minEV: 3.0, minP: 0.05, maxFair: 50, maxCount: 6 },
		smart:    { minEV: 5.0, minP: 0.04, maxFair: 60, maxCount: 8 },
		risky:    { minEV: 8.0, minP: 0.03, maxFair: 75, maxCount: 12 }
	};
	return profiles[v] || profiles.balanced;
}
function getOppMode() {
	return (Q('#oppMode')?.value || 'ev').toLowerCase(); // ev, guvenli, fiyat, dengeli, kesif
}
function filterRowsByRiskAndMode(rows) {
	const prof = getRiskProfile();
	const mode = getOppMode();

	// aynı seçim (AnaPazar+Bahis) tekrarları → en iyi EV olanı tut
	const bestByKey = new Map();
	for (const r of rows) {
		if (r.p == null || r.fair == null) continue;
		if (r.ev == null || r.sdPct == null) continue;

		// manip(%) ve oran oranı
		r.manipPct = (r.fair > 0) ? ((r.book / r.fair) - 1) * 100 : null;

		// baz eşikler
		let minEV = prof.minEV, minP = prof.minP, maxFair = prof.maxFair, maxCount = prof.maxCount;

		// moda göre eşikleri ayarla
		if (mode === 'guvenli') { minP = Math.max(minP, 0.10); minEV = Math.max(minEV, 2.0); }
		if (mode === 'fiyat')   { minEV = Math.max(minEV, 0.0); }      // fiyat avantajı odak
		if (mode === 'dengeli') { minEV = Math.max(minEV, 3.0); }
		if (mode === 'kesif')   { minEV = Math.min(minEV, 0.0); maxFair = Math.max(maxFair, 100); maxCount = Math.max(maxCount, 12); }

		// filtreler
		if (r.p < minP) continue;
		if (r.fair > maxFair) continue;
		if (r.ev < minEV) continue;

		const k = `${r.main}|${r.betLong}`;
		const prev = bestByKey.get(k);
		if (!prev || (r.ev > prev.ev)) bestByKey.set(k, r);
	}

	// sıralama: moda göre
	let list = Array.from(bestByKey.values());
	if (mode === 'guvenli') {
		list.sort((a,b)=> (b.p - a.p) || (b.ev - a.ev));
	} else if (mode === 'fiyat') {
		list.sort((a,b)=> (b.manipPct - a.manipPct) || (b.ev - a.ev));
	} else if (mode === 'dengeli') {
		const score = r => (r.ev ?? 0)*0.7 + (r.manipPct ?? 0)*0.3;
		list.sort((a,b)=> score(b) - score(a));
	} else { // 'ev' ve varsayılan + 'kesif'
		list.sort((a,b)=> (b.ev - a.ev));
	}

	// sınır
	const maxCount =
		mode === 'kesif' ? Math.max(getRiskProfile().maxCount, 12) :
		getRiskProfile().maxCount;
	return list.slice(0, maxCount);
}

// === Türkçe metinler (tek dil) ===
const TR = {
	baslik: 'Fırsat Özeti',
	colMain: 'ANABAHİS ADI',
	colBet: 'BAHİS ADI (ÖRNEK)',
	colSci: 'BİLİMSEL GÖSTERGELER',
	colSD: 'STANDART SAPMA',
	ttMain: [
		'• Bahis firmalarının kullandığı yaygın ana pazar türüdür.',
		'• Amaç: Maç Sonucu, Toplam Gol gibi ana konuları sınıflamak.'
	].join('\n'),
	ttBet: [
		'• Seçilmesi önerilen oyun/sonuçtur.',
		'• Örn: MS1 → Ev Sahibi Kazanır.',
		'• Basit ve anlaşılır isimlendirme kullanılır.'
	].join('\n'),
	ttSci: [
		'• Model Olasılığı (P): Bilimsel hesap ile bulunan şans.',
		'• Adil Oran (Fair): P’ye göre 1/P.',
		'• Beklenen Değer (EV%): (Oran×P − 1)×100.'
	].join('\n'),
	ttSD: [
		'• Standart Sapma (%) = |Book − Fair| / Fair × 100.',
		'• Book: Firma oranı, Fair: Adil oran (bilimsel).',
		'• + Yön: Firma adil orandan daha yüksek oran veriyor.',
		'• − Yön: Firma adil orandan daha düşük oran veriyor.',
		'• Yüksek sapma = daha büyük fark, fırsat olabilir.',
		'• Tek başına yeterli değil; EV ve kabul testine birlikte bakın.'
	].join('\n'),
	mainTitles: {
		MS: 'Maç Sonucu',
		MSKG: 'Maç Sonucu ve Karşılıklı Gol',
		IY_MSCORE: 'İlk Yarı / Maç Skoru',
		OU: 'Toplam Gol',
		FT_OU: 'Toplam Gol',
		IY_MS: 'İlk Yarı Sonucu',
		HY: 'İkinci Yarı Sonucu',
		CS: 'Çifte Şans',
		HMS: 'Handikaplı Maç Sonucu',
		KG: 'Karşılıklı Gol',
		BTTS: 'Karşılıklı Gol',
		IYCS: '1. Yarı Çifte Şans',
		HOME_TT: 'Ev Sahibi Gol Alt/Üst',
		AWAY_TT: 'Deplasman Gol Alt/Üst',
		HOME_CORNER_OU: 'Ev Sahibi Korner Alt/Üst',
		AWAY_CORNER_OU: 'Deplasman Korner Alt/Üst',
		CORNER_RANGE: 'Toplam Korner Aralığı',
		FT_CORNER_OU: 'Toplam Korner Alt/Üst',
		MOST_CORNERS: 'En Çok Korner',
		MOST_GOALS_HALF: 'En Çok Gol Olacak Yarı',
		WHICH_HALF_MOST_CORNERS: 'Hangi Yarı En Çok Korner',
		REMAINING_WINNER: 'Maçın Geri Kalanını Kim Kazanır',
		HOME_BOTH_HALVES: 'Ev Sahibi Her İki Yarısını Kazanır',
		AWAY_BOTH_HALVES: 'Deplasman Her İki Yarısını Kazanır',
		default: 'Pazar'
	},
	labels: {
		ms1: 'Ev Sahibi Kazanır',
		msx: 'Beraberlik',
		ms2: 'Deplasman Kazanır',
		yes: 'Var',
		no: 'Yok',
		over: 'Üst',
		under: 'Alt',
		dc_1x: 'Ev Sahibi veya Beraberlik',
		dc_12: 'Ev Sahibi veya Deplasman',
		dc_x2: 'Beraberlik veya Deplasman',
		ht1: 'İlk Yarı Ev',
		htx: 'İlk Yarı Berabere',
		ht2: 'İlk Yarı Dep',
		sh1: 'İkinci Yarı Ev',
		shx: 'İkinci Yarı Berabere',
		sh2: 'İkinci Yarı Dep'
	}
};

// Ana başlık adı üretimi (tek dil Türkçe)
const MARKET_NAME_PATTERNS = [
	{ rx: /maç sonucu ve.*(kg|karşılıklı)/i, tr: 'Maç Sonucu ve Karşılıklı Gol', key: 'MSKG' },
	{ rx: /^ma[cç] sonucu$/i, tr: 'Maç Sonucu', key: 'MS' },
	{ rx: /^çifte şans$/i, tr: 'Çifte Şans', key: 'CS' },
	{ rx: /(toplam|ou).*(gol)/i, tr: 'Toplam Gol', key: 'OU' },
	{ rx: /handikap/i, tr: 'Handikaplı Maç Sonucu', key: 'HMS' },
	{ rx: /(kg|btts|karşılıklı gol)/i, tr: 'Karşılıklı Gol', key: 'KG' },
	{ rx: /(ilk.*yar[ıi]).*(sonuc|ms)/i, tr: 'İlk Yarı Sonucu', key: 'IY_MS' },
	{ rx: /(2\.?\s*y[arıi]|ikinci y[arıi]).*sonuc/i, tr: 'İkinci Yarı Sonucu', key: 'HY' },
	{ rx: /(ilk.*yar[ıi]).*(ma[çc].*skor)/i, tr: 'İlk Yarı / Maç Skoru', key: 'IY_MSCORE' },
	{ rx: /(korner).*(aral[ıi]g[ıi])/i, tr: 'Toplam Korner Aralığı', key: 'CORNER_RANGE' },
	{ rx: /(korner).*(alt|üst|over|under)/i, tr: 'Toplam Korner Alt/Üst', key: 'FT_CORNER_OU' },
	{ rx: /geri kalan[ıi]n[ıi].*kim kazan[ıi]r/i, tr: 'Maçın Geri Kalanını Kim Kazanır', key: 'REMAINING_WINNER' },
	{ rx: /en.*çok.*korner/i, tr: 'En Çok Korner', key: 'MOST_CORNERS' },
	{ rx: /en.*çok.*gol.*yar[ıi]/i, tr: 'En Çok Gol Olacak Yarı', key: 'MOST_GOALS_HALF' },
	{ rx: /hangi.*yar[ıi].*en.*çok.*korner/i, tr: 'Hangi Yarı En Çok Korner', key: 'WHICH_HALF_MOST_CORNERS' }
];
function humanMainName(m) {
	if (m?.name) {
		const nm = String(m.name);
		for (const p of MARKET_NAME_PATTERNS) if (p.rx.test(nm)) return p.tr;
	}
	const key = m?.key || '';
	if (TR.mainTitles[key]) return TR.mainTitles[key];
	if (m?.name) return m.name;
	return TR.mainTitles.default;
}
function extractNumber(s) {
	const m = String(s || '').match(/(\d+(?:[.,]\d+)?)/);
	return m ? m[1].replace(',', '.') : null;
}
function humanBetName(mKey, label, market) {
	const t = String(label || '').trim();
	const lower = t.toLowerCase();
	const hcap = market?.extra?.handicap;

	// MS / MSKG / REMAINING
	if (mKey === 'MS' || mKey === 'MSKG' || mKey === 'REMAINING_WINNER' || /maç sonucu/i.test(mKey) || /^ms/.test(lower)) {
		if (/^(ms)?1$/i.test(t) || /^1$/.test(t)) return TR.labels.ms1;
		if (/^(ms)?x$/i.test(t) || /^x$/i.test(t)) return TR.labels.msx;
		if (/^(ms)?2$/i.test(t) || /^2$/.test(t)) return TR.labels.ms2;
	}

	// Çifte Şans
	if (mKey === 'CS' || mKey === 'IYCS' || /çifte/i.test(mKey)) {
		if (/^1x$/i.test(lower)) return TR.labels.dc_1x;
		if (/^12$/i.test(lower)) return TR.labels.dc_12;
		if (/^x2$/i.test(lower)) return TR.labels.dc_x2;
	}

	// OU / TT / Korner OU
	if (mKey === 'OU' || mKey === 'FT_OU' || mKey === 'HOME_TT' || mKey === 'AWAY_TT' || mKey === 'FT_CORNER_OU' || /alt\/üst|over|under/i.test(lower)) {
		const line = extractNumber(t) || extractNumber(market?.name);
		const isOver = /(üst|over)\b/i.test(t);
		const isUnder = /(alt|under)\b/i.test(t);
		const sidePrefix =
			mKey === 'HOME_TT' ? 'Ev ' :
			mKey === 'AWAY_TT' ? 'Dep ' :
			mKey === 'HOME_CORNER_OU' ? 'Ev Korner ' :
			mKey === 'AWAY_CORNER_OU' ? 'Dep Korner ' : '';
		if (isOver || isUnder) return line ? `${sidePrefix}${line} ${isOver ? TR.labels.over : TR.labels.under}` : `${sidePrefix}${isOver ? TR.labels.over : TR.labels.under}`;
	}

	// KG / BTTS
	if (mKey === 'KG' || mKey === 'BTTS' || /btts|karşılıklı gol/i.test(lower)) {
		if (/^(var)$/i.test(lower)) return TR.labels.yes;
		if (/^(yok)$/i.test(lower)) return TR.labels.no;
	}

	// Handikaplı Maç Sonucu
	if (mKey === 'HMS' || /handikap/i.test(market?.name || '')) {
		if (hcap) {
			if (/1\b/i.test(t)) return `Ev (${hcap})`;
			if (/\bX\b/i.test(t)) return `Beraberlik (${hcap})`;
			if (/2\b/i.test(t)) return `Dep (${hcap})`;
		}
	}

	// İlk/İkinci Yarı Sonucu
	if (mKey === 'IY_MS' || /(ilk.*yar[ıi]).*sonuc/i.test(market?.name||'')) {
		if (/1\b/.test(t)) return TR.labels.ht1;
		if (/x\b/i.test(t)) return TR.labels.htx;
		if (/2\b/.test(t)) return TR.labels.ht2;
	}
	if (mKey === 'HY' || /(ikinci.*yar[ıi]).*sonuc/i.test(market?.name||'')) {
		if (/1\b/.test(t)) return TR.labels.sh1;
		if (/x\b/i.test(t)) return TR.labels.shx;
		if (/2\b/.test(t)) return TR.labels.sh2;
	}

	// HT/FT (HH, HD, ...)
	if (mKey === 'IY_MSCORE' || /ht.*ft|ilk.*yar[ıi].*ma[çc].*skor/i.test(market?.name||'')) {
		const map = {
			'HH':'İY Ev / MS Ev','HD':'İY Ev / MS Ber','HA':'İY Ev / MS Dep',
			'DH':'İY Ber / MS Ev','DD':'İY Ber / MS Ber','DA':'İY Ber / MS Dep',
			'AH':'İY Dep / MS Ev','AD':'İY Dep / MS Ber','AA':'İY Dep / MS Dep'
		};
		const k = t.replace(/\s+/g,'').toUpperCase();
		if (map[k]) return map[k];
	}

	// Aralıklar
	if (mKey === 'CORNER_RANGE' || mKey === 'TG' || /aral[ıi]g[ıi]/i.test(market?.name||'')) return t;

	return t || '-';
}

// === Özet (kart + sütun başlıkları) ===
let __lastRun = null;
function reRenderLastSummary(){ if(__lastRun) try { renderSummary(__lastRun); } catch {} }

function renderSummary(run) {
	try {
		const out = document.getElementById('oppSummary'); // LOGS'TAN AYRI ALAN
		if (!out) return;

		// Accepted varsa onu kullan; yoksa enriched havuzu
		const ensureArray = v => Array.isArray(v) ? v : (v ? [v] : []);
		const buckets = run.accepted && run.accepted.length ? [run.accepted] : Object.values(run.enriched || {});
		const all = buckets.flatMap(ensureArray);

		// Satırlar
		const rows = [];
		for (const m of all) {
			const main = humanMainName(m);
			const mKey = m?.key || '';
			for (const s of (m?.selections || [])) {
				const p = s?.extra?.fusedProb;
				const fair = s?.extra?.fairSuggested || (typeof p === 'number' && p > 1e-12 ? 1 / p : null);
				const book = s?.odd || null;
				if (!(typeof p === 'number' && typeof book === 'number' && book > 0)) continue;
				const ev = (book * p - 1) * 100;
				const sdPct = (fair && fair > 0) ? (Math.abs(book - fair) / fair) * 100 : null;
				const dir = (fair && fair > 0) ? (book >= fair ? '+' : '−') : null;
				const betLong = humanBetName(mKey, s?.label || s?.code, m);
				rows.push({ main, mainKey: mKey, sub: s?.label || s?.code || '', betLong, p, fair, book, ev, sdPct, dir });
			}
		}

		// Akıllı filtre + sıralama + sınır
		const top = filterRowsByRiskAndMode(rows);
		console.log(`[fırsat] toplam=${rows.length}, gösterilen=${top.length}, risk=${Q('#riskFilter')?.value||'balanced'}, mod=${getOppMode()}`);

		// TABLO katmanına sinyal gönder (xtablolala.js)
		try { window.dispatchEvent(new CustomEvent('opp:summary', { detail: { rows: top } })); } catch {}

		// Tablo-only modunda kart/başlık DOM’u ÜRETME — alanı boş bırak
		if (typeof window !== 'undefined' && window.__TABLE_UI_ONLY === true) {
			out.innerHTML = '';
			return;
		}

		addOppStyles();

		// Sütun başlıkları
		const esc = t => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
		const headHTML = `
			<h3 style="margin:12px 0 6px">${esc(TR.baslik)}</h3>
			<div class="opp-head">
				<div class="h" title="${esc(TR.ttMain)}">${esc(TR.colMain)}</div>
				<div class="h" title="${esc(TR.ttBet)}">${esc(TR.colBet)}</div>
				<div class="h" title="${esc(TR.ttSci)}">${esc(TR.colSci)}</div>
				<div class="h" title="${esc(TR.ttSD)}">${esc(TR.colSD)}</div>
			</div>
		`;

		// Kartlar
		const cardsHTML = top.map(r => {
			const evTxt = r.ev != null ? r.ev.toFixed(2) + '%' : '-';
			const sdTxt = r.sdPct != null ? (r.dir || '') + r.sdPct.toFixed(2) + '%' : '-';
			const sciLines = [
				`• P (olasılık) = ${(r.p * 100).toFixed(2)}%`,
				`• Fair (adil oran) = ${r.fair ? r.fair.toFixed(2) : '-'}`,
				`• EV (beklenen değer) = ${evTxt}`
			].join('<br>');
			return `
				<div class="opp-card">
					<div class="opp-title" style="background:${titleColor(r.ev)}">Fırsat — ${esc(r.betLong || r.sub)}</div>
					<div class="opp-body">
						<div class="opp-pill" title="${esc(TR.ttMain)}">${esc(r.main)}</div>
						<div class="opp-pill" title="${esc(TR.ttBet)}">${esc(r.betLong)}</div>
						<div class="opp-pill" title="${esc(TR.ttSci)}">${sciLines}</div>
						<div class="opp-pill" title="${esc(TR.ttSD)}">${sdTxt}</div>
					</div>
				</div>
			`;
		}).join('');

		out.innerHTML = headHTML + `<div class="opp-grid">${cardsHTML || ''}</div>`;
	} catch (e) {
		console.warn('[xbutonlar] renderSummary hata:', e);
	}
}

// Basit stil enjektörü (güncellendi)
function addOppStyles() {
	if (document.getElementById('oppStyles')) return;
	const css = `
		/* Başlık satırı (4 sütun) */
		.opp-head { display:grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap:8px; margin:10px 0 6px; font-size:12px; color:#cfe7ff }
		.opp-head .h { background:#0e1b2d; border:1px solid #1e3355; padding:8px 10px; border-radius:10px; font-weight:600; letter-spacing:.2px }

		/* Kart grid ve kart */
		.opp-grid { display:grid; grid-template-columns: 1fr; gap:12px; }
		.opp-card { border-radius:12px; overflow:hidden; border:1px solid rgba(0,0,0,0.18); background:#12161c; box-shadow:0 2px 10px rgba(0,0,0,.25); }
		.opp-title { padding:10px 12px; color:#fff; font-weight:700; font-size:15px; }
		.opp-body { display:grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap:0; border-top:1px solid #1e3355; }
		.opp-pill { background:#0e1b2d; border-right:1px solid #1e3355; color:#e9f4ff; padding:10px; font-size:12px; line-height:1.35; }
		.opp-pill:first-child { border-left:0 }
		.opp-body .opp-pill { min-height:48px; display:flex; align-items:center; }

		/* Responsive kırılımlar */
		@media (max-width: 900px) {
			.opp-head { grid-template-columns: 1fr 1fr; }
			.opp-body { grid-template-columns: 1fr 1fr; }
			.opp-body .opp-pill { border-right:1px solid #1e3355; }
		}
		@media (max-width: 520px) {
			.opp-head { grid-template-columns: 1fr; }
			.opp-body { grid-template-columns: 1fr; }
		}
	`;
	const st = document.createElement('style');
	st.id = 'oppStyles';
	st.textContent = css;
	document.head.appendChild(st);
}

// Kart başlık rengi (EV’ye göre)
function titleColor(ev) {
	if (!(typeof ev === 'number')) return 'linear-gradient(90deg,#3a3f4b,#2a2f3b)';
	if (ev >= 10) return 'linear-gradient(90deg,hsl(100 70% 35%),hsl(100 70% 30%))';
	if (ev > 0)  return 'linear-gradient(90deg,hsl(95 60% 35%),hsl(95 60% 28%))';
	if (ev > -10) return 'linear-gradient(90deg,hsl(40 60% 30%),hsl(40 60% 25%))';
	return 'linear-gradient(90deg,hsl(0 70% 30%),hsl(0 70% 25%))';
}

// Dil ve risk değişimine akıllı güncelleme
function bindLang() {
	const sel = document.getElementById('langSelect');
	if (!sel) return;
	try {
		sel.addEventListener('change', () => {
			LANG.current = sel.value === 'en' ? 'en' : 'tr';
			reRenderLastSummary();
		});
	} catch {}
}
function bindRisk() {
	const r = document.getElementById('riskFilter');
	if (r && !r.__oppRiskBound) {
		r.addEventListener('change', () => {
			console.log('[fırsat] risk değişti →', r.value);
			if (!__lastRun) runAnalyze(); else reRenderLastSummary(); // analize gerek kalmadan otomatik süzme
		});
		r.__oppRiskBound = true;
	}
	const ensureOppModeListener = () => {
		const m = document.getElementById('oppMode');
		if (m && !m.__oppBound) {
			m.addEventListener('change', () => {
				console.log('[fırsat] süzme şekli →', m.value);
				if (!__lastRun) runAnalyze(); else reRenderLastSummary(); // analize gerek kalmadan otomatik süzme
			});
			m.__oppBound = true;
		}
	};
	ensureOppModeListener();
	const mo = new MutationObserver(() => ensureOppModeListener());
	mo.observe(document.body, { childList:true, subtree:true });
}

// Analiz: orchestrator'ı UI üzerinden çalıştırır (güncel)
async function onAnalyzeClick() {
	console.log('[xbutonlar] analyze çalıştı');
	try {
		ensureUI();
		const run = orchestrateFromUI({
			textSelector: '#odds',
			romSelector: '#rom',
			reportSelector: '#qaReport',
			jsonSelector: '#results', // LOG/JSON burada, özet #oppSummary'de
			acceptOnly: false,
			options: {}
		});
		__lastRun = run;
		setStatus('Analiz tamamlandı / Analysis completed');
		logLine('[xbutonlar] Analiz çalıştı.');
		renderSummary(run);
	} catch (e) {
		console.warn('[xbutonlar] analyze hata:', e);
		setStatus('Analiz başarısız / Analysis failed');
	}
}

// Küçük otomatik analiz kancası (debounce)
let __autoTmr = null;
function runAnalyze(){
	clearTimeout(__autoTmr);
	__autoTmr = setTimeout(()=>{
		try{
			const run = orchestrateFromUI({
				textSelector: '#odds', romSelector: '#rom', reportSelector: '#qaReport', jsonSelector: '#results', acceptOnly: false, options: {}
			});
			__lastRun = run; renderSummary(run);
		}catch(e){ console.warn('[autoAnalyze] hata:', e); }
	}, 150);
}

// initialize içinde ek bağlama
function attach() {
	// ID’ler gerçekten var mı kontrol et
	['odds', 'analyzeBtn', 'loadSampleBtn', 'copyBtn', 'convertBtn'].forEach(id => {
		if (!Q('#' + id)) console.error('Eksik öğe:', id);
	});
	// Otomatik örnek doldur
	autoFillOddsFromSample();
	// odds değişince otomatik analiz
	try{
		const ta = Q('#odds');
		if(ta && !ta.__auto){ ta.addEventListener('input', runAnalyze); ta.__auto=true; }
	}catch{}
	// Butonları bağla ve gözle
	bindButtons(document);
	observeNewButtons();
	// Dil ve Risk kancaları
	bindLang();
	bindRisk();
}

// Giriş noktası
export function initializeUIEvents() {
	try {
		ensureUI();
		attach();
	} catch (e) {
		console.warn('[xbutonlar] initialize hata:', e);
	}
}

// DOM hazır olduğunda çalıştır
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', () => initializeUIEvents(), { once: true });
} else {
	initializeUIEvents();
}
// Market ve filtre tıklamalarında da analiz tetikle
try{
	const panel = document.body;
	panel.addEventListener('click', (ev)=>{
		if(ev.target.closest && (
			ev.target.closest('#marketList .market-btn') ||
			ev.target.closest('#analyzeBtn') ||
			ev.target.closest('#loadSampleBtn') ||
			ev.target.closest('#copyBtn')
		)){
			runAnalyze();
		}
	}, true);
	panel.addEventListener('change', (ev)=>{
		if(ev.target && (
			ev.target.id==='riskFilter' || ev.target.id==='colorMode' || ev.target.classList?.contains('colTgl')
		)){ runAnalyze(); }
	}, true);
}catch{}
// Dil ve risk değişimine akıllı güncelleme
function bindLang() {
	const sel = document.getElementById('langSelect');
	if (!sel) return;
	try {
		sel.addEventListener('change', () => {
			LANG.current = sel.value === 'en' ? 'en' : 'tr';
			reRenderLastSummary();
		});
	} catch {}
}
function bindRisk() {
	const r = document.getElementById('riskFilter');
	if (!r) return;
	try {
		r.addEventListener('change', () => {
			console.log('[opp] risk changed →', r.value);
			reRenderLastSummary();
		});
	} catch {}
}

// Analiz: orchestrator'ı UI üzerinden çalıştırır (güncel)
async function onAnalyzeClick() {
	console.log('[xbutonlar] analyze çalıştı');
	try {
		ensureUI();
		const run = orchestrateFromUI({
			textSelector: '#odds',
			romSelector: '#rom',
			reportSelector: '#qaReport',
			jsonSelector: '#results', // LOG/JSON burada, özet #oppSummary'de
			acceptOnly: false,
			options: {}
		});
		__lastRun = run;
		setStatus('Analiz tamamlandı / Analysis completed');
		logLine('[xbutonlar] Analiz çalıştı.');
		renderSummary(run);
	} catch (e) {
		console.warn('[xbutonlar] analyze hata:', e);
		setStatus('Analiz başarısız / Analysis failed');
	}
}

// initialize içinde ek bağlama
function attach() {
	// ID’ler gerçekten var mı kontrol et
	['odds', 'analyzeBtn', 'loadSampleBtn', 'copyBtn', 'convertBtn'].forEach(id => {
		if (!Q('#' + id)) console.error('Eksik öğe:', id);
	});
	// Otomatik örnek doldur
	autoFillOddsFromSample();
	// Butonları bağla ve gözle
	bindButtons(document);
	observeNewButtons();
	// Dil ve Risk kancaları
	bindLang();
	bindRisk();
}

// Giriş noktası
export function initializeUIEvents() {
	try {
		ensureUI();
		attach();
	} catch (e) {
		console.warn('[xbutonlar] initialize hata:', e);
	}
}

// DOM hazır olduğunda çalıştır
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', () => initializeUIEvents(), { once: true });
} else {
	initializeUIEvents();
}

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-07:05'; module.exports.__edited_by='iter-batch-37'; } }catch(e) {}
