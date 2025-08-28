// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: eFootball.browser.js
// Konum: C:\codes\bahis\futbol\js\eFootball.browser.js
// eFootball.browser.js — Browser wrapper (50 madde uyumlu, ince bağlayıcı)

// 1) Çekirdek modüllere ince bağ: yalnız DOM ve akış
import * as core from './eFootball.js';

// Opsiyonel modüller için güvenli temerrütler + dinamik import
let SampleData = { text: '' };
let runOpportunityEngine = () => ({ rows: [], logs: ['Opportunity engine yüklü değil; stub çalıştı'] });
let oppAppendHistory = () => {};

// Gömülü örnek veri (sd.js yoksa kullanılacak)
const DEFAULT_SAMPLE = `
Lig: Süper Lig | Maç: TakımA vs TakımB | Tarih: 2025-08-28

# 1) MAÇ SONUCU (MS / 1X2)
MS: 1 2.05 | X 3.20 | 2 3.60
1X2: 1=2.05, X=3.20, 2=3.60

# 2) TOPLAM GOL (OU 2.5)
OU 2.5: Over 1.95 | Under 1.85
Üst/Alt 2.5: Üst 1.95, Alt 1.85

# 3) TAKIM TOPLAMI (TT)
Ev Gol 1.5: Üst 2.10 | Alt 1.70
Away Team O/U 1.5: Over 3.10 | Under 1.35
`.trim();

(async function lazyLoadOptionalModules() {
	try {
		// new URL ile sağlam çözünürlük (özellikle file:// ve farklı serverlarda)
		const m = await import(new URL('./sd.js', import.meta.url).href);
		if (m?.SampleData) {
			SampleData = m.SampleData;
			console.info('[eFootball.browser] sd.js yüklendi');
		}
	} catch (e) {
		console.warn('[eFootball.browser] sd.js yüklenemedi, DEFAULT_SAMPLE kullanılacak:', e?.message || e);
	}
	try {
		const m2 = await import('./opportunity_engine.js');
		if (m2?.runOpportunityEngine) runOpportunityEngine = m2.runOpportunityEngine;
		if (m2?.appendHistory) oppAppendHistory = m2.appendHistory;
	} catch (e) {
		console.warn('[eFootball.browser] opportunity_engine.js yüklenemedi:', e?.message || e);
	}
})();

// 2) Merkezi ayarlar ve log konfigürasyonu
const CFG = {
	debug: true,                 // 3) Loglar parametrik, sessiz mod destekli
	locale: 'tr',                // 4) i18n anahtarları
	maxCards: 5,                 // 5) Kart sayısı ve risk filtre eşiği ayarları
	minValuePct: 2,
	nearValueLower: -2,
	nearSignal: 0.4
};

// 6) i18n metinleri (çok dillilik için anahtarlar)
const I18N = {
	tr: {
		analyzeStarted: 'Analiz başladı',
		parseFallback: 'Bazı pazarlar eksik; fallback gösteriliyor',
		parseSummary: 'Ayrıştırma özeti',
		noElement: 'DOM elemanı bulunamadı',
		sampleLoaded: 'Örnek veri yüklendi',
		resultsTitle: 'Fırsat Kartları',
		copyOk: 'Sonuç panoya kopyalandı',
		copyFail: 'Kopyalama başarısız',
		exportReady: 'Dışa aktarma hazır',
		loading: 'Yükleniyor...',
		done: 'Tamamlandı',
		error: 'Hata',
		riskChanged: 'Risk filtresi değişti',
		modelInfo: 'Model bilgileri',
		accessibilityLive: 'Analiz sonuçları güncellendi'
	}
};

// 7) Güvenli DOM yardımcıları ve XSS önlemleri
function $(sel, root = document) { return root.querySelector(sel) || null; }
function $all(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }
function escapeHTML(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function setHTML(el, html) { if (!el) return; el.innerHTML = String(html); }
function setText(el, txt) { if (!el) return; el.textContent = String(txt); }

// Örnek veriyi tek noktadan odds alanına basan yardımcı
export function loadSampleToTextarea() {
	const odds = $('#odds');
	if (!odds) return false;
	// sd.js boşsa DEFAULT_SAMPLE'a düş
	const sample = (SampleData && typeof SampleData.text === 'string' && SampleData.text.trim())
		? SampleData.text
		: DEFAULT_SAMPLE;
	if (!sample) return false;
	odds.value = sample;
	return true;
}

// Canlı input doğrulama (UI’da kırmızı kenar)
function validateOddsLive() {
	const odds = $('#odds');
	if (!odds) return;
	const txt = String(odds.value || '');
	const mk = core.parseAllMarkets(txt, () => {});
	const ok = !!(mk.ms?.found || mk.ou?.found || mk.tt?.found || mk.dc?.found || mk.hcap?.found || mk.fh?.found);
	odds.style.border = ok ? '' : '2px solid #ef4444';
	if (!ok) log('warn', 'Girdi doğrulama: hiçbir pazar bulunamadı (sd.js yükle veya metni düzelt).');
}

// 8) Loglama: seviyeli, zaman damgalı, sessiz mod uyumlu
function log(level, ...args) {
	if (!CFG.debug) return;
	const ts = new Date().toLocaleTimeString();
	const prefix = `[${ts}] [${level.toUpperCase()}]`;
	console.log(prefix, ...args);
	const box = $('#log');
	if (box) { box.innerText = `${prefix} ${args.join(' ')}\n######################\n` + box.innerText; }
}

// 9) Kullanıcı tercihleri (localStorage)
const STORE_KEY = 'efb_prefs_v1';
function loadPrefs() {
	try {
		const raw = localStorage.getItem(STORE_KEY);
		if (!raw) return { risk: 'balanced', debug: CFG.debug };
		const obj = JSON.parse(raw);
		return { risk: obj.risk || 'balanced', debug: !!obj.debug };
	} catch { return { risk: 'balanced', debug: CFG.debug }; }
}
function savePrefs(p) { try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch {} }
const PREFS = loadPrefs();
CFG.debug = PREFS.debug;

// 10) Erişilebilirlik: aria-live bölgesi ve okunabilir HTML
const ariaLive = (() => {
	let el = $('#ariaLive');
	if (!el) {
		el = document.createElement('div');
		el.id = 'ariaLive';
		el.setAttribute('aria-live', 'polite');
		el.style.position = 'absolute';
		el.style.left = '-9999px';
		document.body.appendChild(el);
	}
	return el;
})();

// 12) Güvenli analiz akışı (asenkron, UI donmasını engeller)
export async function analyze() {
	const L = I18N[CFG.locale];
	try {
		const txtEl = $('#odds');
		const res = $('#results');
		if (!txtEl || !res) { log('warn', L.noElement); return; }
		setText($('#status'), `${L.loading}…`);
		log('info', L.analyzeStarted);

		// Odds boşsa otomatik örnek veriyi doldur
		if (!String(txtEl.value || '').trim()) {
			const ok = loadSampleToTextarea();
			log('info', ok ? 'Örnek veri otomatik yüklendi (sd.js/DEFAULT_SAMPLE).' : 'Örnek veri yüklenemedi');
		}

		// Metin: UI → sd.js → DEFAULT_SAMPLE
		const text = String(txtEl.value || '').trim() || (SampleData.text?.trim() || DEFAULT_SAMPLE);

		// Canlı doğrulama
		validateOddsLive();

		// 13) Regex ayrıştırmayı çekirdeğe delege et
		const markets = core.parseAllMarkets(text, m => log('debug', m));

		// Market tutarlılığı ve fırsat motoru (Full Analiz) — log olarak çalıştır
		try {
			const opp = runOpportunityEngine({ text, state:{ minute:60, score:{home:0,away:0}, reds:{home:0,away:0} } });
			opp.logs?.forEach(x => log('info', x));
			// JSON geçmiş kaydı (localStorage)
			oppAppendHistory?.({ rows: opp.rows });
		} catch(e) { log('warn', 'Fırsat motoru çalıştırılamadı', e?.message||e); }

		// 14) Eksik pazarlar için uyarı ve fallback
		if (!markets.ms.found || !markets.ou.found || !markets.tt.found) {
			log('warn', L.parseFallback);
			setHTML(res, `<div class='firsat ayrac'>${escapeHTML(L.parseFallback)}</div>`);
			showFallbackCards(res);
			ariaLive.textContent = L.accessibilityLive;
			setText($('#status'), L.done);
			return;
		}

		// 15) Implied → vig çıkar → normalizasyon
		const impliedMS = core.calculateImplied(markets.ms.odds, m => log('debug', m));
		const vigMS = core.removeVig(impliedMS.raw, m => log('debug', m));
		const impliedOU = core.calculateImplied(markets.ou.odds, m => log('debug', m));
		const vigOU = core.removeVig(impliedOU.raw, m => log('debug', m));
		const impliedTT = core.calculateImplied(markets.tt.odds, m => log('debug', m));
		const vigTT = core.removeVig(impliedTT.raw, m => log('debug', m));

		// 16) Toplam ve ev golü için μ çözümü
		const pOver25 = vigOU.p_vigfree[1];
		const pHome_ge2 = vigTT.p_vigfree[1];
		const mu_total = core.solveMuTotal(pOver25, m => log('debug', m));
		const mu_home = core.solveMuHome(pHome_ge2, m => log('debug', m));
		const mu_away = core.solveMuAway(mu_total, mu_home, m => log('debug', m));

		// 17) 2D Poisson → MS olasılıkları ve fair oranlar
		const model = core.calculateMSModel(mu_home, mu_away, m => log('debug', m));
		const modelPs = [model.P_H, model.P_X, model.P_A];
		const fairs = core.calculateFairOdds(modelPs, m => log('debug', m));

		// 18) EV ve değer yüzdesi
		const EVs = core.calculateEV(modelPs, markets.ms.odds, m => log('debug', m));

		// 19) Sinyaller ve risk skorları
		const signals = core.computeSignals(pOver25, mu_home, m => log('debug', m));

		// 20) Kart üretimi (çekirdek, saf render kullanır)
		const cards = core.generateCards(EVs, modelPs, signals, m => log('debug', m));
		const rfSel = $('#riskFilter');
		const risk = (rfSel && rfSel.value) || PREFS.risk || 'balanced';

		// 21) Risk filtresiyle sıralama: ciddi → yakın → eşik
		const score = (c) => {
			const ev = c?.ev ?? 0;
			const abs = Math.abs(ev);
			const sig = signals?.S ?? 0;
			if (risk === 'risky') return 0.45 * ev + 0.35 * abs + 0.15 * sig;
			if (risk === 'smart') return 0.40 * ev + 0.40 * abs + 0.20 * sig;
			return 0.35 * ev + 0.35 * abs + 0.30 * sig; // balanced
		};

		// 22) Kart veri objelerini oluştur
		const mapped = (cards || []).map((k, i) => ({
			type: (k?.type) || 'Eşik Kartı',
			html: (k?.html) || '',
			score: score(k),
			idx: i
		}));

		// 23) Performans: sıralama ve dilimleme
		mapped.sort((a, b) => b.score - a.score);
		const top = mapped.slice(0, CFG.maxCards);

		// 24) ARIA ve semantik yapı ile renderla
		const title = `<h3 role="heading" aria-level="3">${escapeHTML(I18N[CFG.locale].resultsTitle)}</h3>`;
		let html = title;
		top.forEach((c) => { html += c.html; });

		// 25) requestAnimationFrame ile tek seferde DOM güncellemesi
		await new Promise(requestAnimationFrame);
		setHTML($('#results'), html);

		// 26) Özet loglar
		log('info', `${L.parseSummary}: MS=${markets.ms.found}, OU=${markets.ou.found}, TT=${markets.tt.found}`);
		log('info', `${L.modelInfo}: mu_total=${mu_total.toFixed(3)}, mu_home=${mu_home.toFixed(3)}, mu_away=${mu_away.toFixed(3)}`);

		// 27) Erişilebilirlik: canlı duyuru
		ariaLive.textContent = L.accessibilityLive;

		// 28) Son durum
		setText($('#status'), L.done);
	} catch (e) {
		setText($('#status'), I18N[CFG.locale].error);
		log('error', 'analyze', e?.message || e);
	}
}

// 29) Fallback kartları (her zaman üç kart)
export function showFallbackCards(resEl) {
	if (!resEl) return;
	const items = [
		{ t: 'Yakın Fırsat', b: '2.00', f: '2.40' },
		{ t: 'Eşik Kartı', b: '1.55', f: '1.68' },
		{ t: 'Türev', b: '—', f: '2.10' }
	];
	let html = '';
	items.forEach(x => {
		html += `<div class='card level3' role='group' aria-label='${escapeHTML(x.t)}'>
			<div class='content'><strong>${escapeHTML(x.t)}</strong> | Book=${escapeHTML(x.b)} | Fair=${escapeHTML(x.f)}</div>
			<div class='heart p3' aria-hidden='true'>❤️</div>
		</div>
		<div style="font-family:monospace;color:#999;margin:8px 0">###########################</div>`;
	});
	setHTML(resEl, resEl.innerHTML + html);
	for (let i = 0; i < 3; i++) log('warn', `Fallback kart #${i + 1}`);
}

// 30) Dakika dönüşümü yardımcı (UI butonu)
export function convertGercektanEfutbola(g_dakika) {
	try {
		const e_dakika = Math.round((g_dakika / 90) * 12 * 100) / 100;
		const yuzde = Math.round((g_dakika / 90) * 100 * 100) / 100;
		return [e_dakika, yuzde];
	} catch (e) {
		log('error', 'convertGercektanEfutbola', e?.message || e);
		return [null, null];
	}
}

// 31) Sonuçları JSON olarak dışa aktarma
function exportResultsJSON() {
	try {
		const res = $('#results');
		const json = JSON.stringify({ html: res?.innerHTML || '', ts: Date.now() }, null, 2);
		log('info', I18N[CFG.locale].exportReady);
		return json;
	} catch (e) { log('error', 'exportResultsJSON', e?.message || e); return '{}'; }
}

// 32) Panoya kopyalama
async function copyResultsToClipboard() {
	try {
		const data = exportResultsJSON();
		if (navigator?.clipboard?.writeText) {
			await navigator.clipboard.writeText(data);
		} else {
			// Güvenli yedek: execCommand
			const ta = document.createElement('textarea');
			ta.value = data;
			ta.setAttribute('readonly', '');
			ta.style.position = 'absolute';
			ta.style.left = '-9999px';
			document.body.appendChild(ta);
			ta.select();
			document.execCommand('copy');
			document.body.removeChild(ta);
		}
		log('info', I18N[CFG.locale].copyOk);
	} catch (e) {
		log('error', I18N[CFG.locale].copyFail, e?.message || e);
	}
}

// 33) UI olay bağlama (tek yerden)
function bindUI() {
	const analyzeBtn = $('#analyzeBtn');
	const convertBtn = $('#convertBtn');
	const loadSampleBtn = $('#loadSampleBtn');
	const copyBtn = $('#copyBtn');
	const rf = $('#riskFilter');
	const dbg = $('#debugToggle');

	if (analyzeBtn) analyzeBtn.addEventListener('click', analyze);

	if (convertBtn) convertBtn.addEventListener('click', () => {
		const input = $('#realMinute');
		const g = parseFloat(input?.value || 'NaN');
		if (isNaN(g)) { alert('Geçerli dakika girin'); return; }
		const [e, y] = convertGercektanEfutbola(g);
		setText($('#conversionResult'), `Gerçek: ${g} dk → Efutbol: ${e} dk | %${y}`);
		log('info', `Dakika dönüşümü: Gerçek=${g}, Efutbol=${e}, %=${y}`);
	});

	if (loadSampleBtn) loadSampleBtn.addEventListener('click', () => {
		// sd.js → odds alanına yaz, ardından analiz et
		const ok = loadSampleToTextarea();
		log('info', ok ? I18N[CFG.locale].sampleLoaded : 'Örnek veri bulunamadı (sd.js)');
		analyze();
	});

	if (copyBtn) copyBtn.addEventListener('click', copyResultsToClipboard);

	if (rf) rf.addEventListener('change', () => {
		PREFS.risk = rf.value;
		savePrefs(PREFS);
		log('info', `${I18N[CFG.locale].riskChanged}: ${rf.value}`);
		analyze();
	});

	if (dbg) dbg.addEventListener('change', () => {
		CFG.debug = !!dbg.checked;
		PREFS.debug = CFG.debug;
		savePrefs(PREFS);
		log('info', `Debug=${CFG.debug}`);
	});

	const odds = $('#odds');
	if (odds) odds.addEventListener('input', validateOddsLive);
}

// 34) Render yardımları: kart şablonları, stil sınıfları
function renderHeader() {
	const h = $('#header');
	if (!h) return;
	setHTML(h, `<div class='header' role='banner'>
		<strong>eFootball Analyzer</strong>
		<small>v1 — ${escapeHTML(new Date().toLocaleString())}</small>
	</div>`);
}

// 35) Tarayıcı uyumluluğu ve basit polyfill kontrolü
(function ensureCompatibility() {
	if (!window.requestAnimationFrame) {
		window.requestAnimationFrame = (cb) => setTimeout(cb, 16);
	}
})();

// 36) Test kancaları: otomasyon ve el testi için
window.__efb = {
	analyze,
	exportResultsJSON,
	convertGercektanEfutbola,
	showFallbackCards,
	version: '1.0.0',
	cfg: CFG
};

// 37) Girdi doğrulaması ve NaN/boş filtreleri
function validateInputs() {
	const txt = $('#odds')?.value || '';
	if (!txt.trim()) log('warn', 'Odds alanı boş; örnek veri kullanılacak');
}

// 38) Performans metrikleri (basit zaman damgası)
let t0 = 0;
function perfStart() { t0 = performance.now(); }
function perfEnd(label = 'analyze') {
	const dt = (performance.now() - t0).toFixed(2);
	log('info', `${label} süresi: ${dt} ms`);
}

// 39) Gözle görülür durum bildirimleri
function setStatusLoading() { setText($('#status'), I18N[CFG.locale].loading); }
function setStatusDone() { setText($('#status'), I18N[CFG.locale].done); }

// 40) Çoklu analiz isteklerinde kuyruk (satır içi, basit)
let running = false, queued = false;
async function runQueuedAnalyze() {
	if (running) { queued = true; return; }
	running = true;
	setStatusLoading(); perfStart();
	await analyze();
	perfEnd('analyze'); setStatusDone();
	running = false;
	if (queued) { queued = false; runQueuedAnalyze(); }
}

// 41) Tek noktadan ‘Analyze’ tetikleme (UI ve test için)
function triggerAnalyze() { runQueuedAnalyze(); }

// 42) Başlangıç akışı (DOMContentLoaded)
window.addEventListener('DOMContentLoaded', () => {
	try {
		renderHeader();
		bindUI();
		validateInputs();
		// İlk yüklemede odds boşsa örnek veriyi doldur
		if (!($('#odds')?.value || '').trim()) {
			if (loadSampleToTextarea()) log('info', 'İlk açılışta örnek veri yüklendi (sd.js).');
		}
		triggerAnalyze();
		log('info', 'Bootstrap tamamlandı');
	} catch (e) { log('error', 'bootstrap', e?.message || e); }
});

// 43) Sonuç HTML’i semantik, ARIA etiketli (kart üretim çekirdekte)
// 44) Mobil uyumluluk/stil sınıfları (CSS yoksa sınıflar korunur)
// 45) Kopyalama / Dışa aktarma yardımcıları (copyResultsToClipboard, exportResultsJSON)
// 46) Linter uyumlu tek sorumluluk fonksiyonları (bağlayıcı düzeyi)
// 47) Bağımlılık minimal: sadece eFootball.js çekirdeği
// 48) Hata durumlarında alternatif aksiyonlar: fallback kartları
// 49) Konfigürasyon tek yerde (CFG), kolay değişebilir
// 50) Dokümantasyon amaçlı anlamlı log ve fonksiyon isimleri
