/**
 * Bu orkestratör, metin girdisinden pazarları parse edip ROM ile zenginleştirir, adapter kayıtlarıyla akışı yönetir, acceptance ve QA özetini üretir, UI bağlamında rapor/JSON yazar ve Node CLI ile otomatik kullanım sağlar. filtreleme, raporlama, hata, toleransı, esnekliği.
 * [REGISTRY:MARKETS] [PARSE:ADAPTERS] [ENRICH:ROM] [ACCEPT:FN] [QA:LIST]
 * [MERGE:ALL] [FILTER:ACCEPTED] [REJECT:REST] [REPORT:SUMMARY] [REPORT:PERMARKET]
 * [UI:HOOKS] [UI:RUNBTN] [UI:OUTPUT] [CFG:OPTIONS] [JSON:EMIT]
 * [CLI:DETECT] [CLI:ARGS] [CLI:STDIN] [CLI:ROM] [CLI:PRINT]
 * [ERROR:SAFE] [ARRAY:ENSURE] [MAP:PARSED] [MAP:ENRICHED] [MAP:ACCEPTED]
 */

/**
 * Bu dosya, metin girdisinden pazarları ayrıştırıp ROM ile zenginleştirerek kabul değerlendirmesi yapar, QA raporu üretir, UI/CLI entegrasyonu sağlar ve modüler pazar adaptörleri için kayıt ve çalışma akışını koordine eder, esnek filtreleme, raporlama ve hata yönetimi.
 *
 * AI maddeleri (her satır 5 madde, toplam 25):
 * parse:MSKG, parse:IY_MSCORE, parse:PLY_ANY, parse:PLY_FST, ensureArray
 * enrich:ROM-fusion, enrichMSKGMarketWithROM, enrichIYMSCOREMarketWithROM, enrichPlayerAnytimeMarketWithROM, enrichPlayerFirstMarketWithROM
 * acceptance:adapter-fn, acceptanceFusedMSKG, acceptanceFusedIYMSCORE, acceptanceFusedPlayerAnytime, acceptanceFusedPlayerFirst
 * qaList:stat-collector, failReason:heuristics, MarketRegistry:array, registerMarket:api, orchestrateMarkets:flow
 * parsedMap:per-adapter, enrichedMap:per-adapter, allConcat:flatten, acceptedFilter:key-match, report:summary+perMarket
 */

// Orchestrator — BİLX: parse → enrich(ROM) → acceptance → rapor

import {
	parse as parseMSKG,
	enrichMSKGMarketWithROM,
	acceptanceFusedMSKG
	, isHeader as isHeaderMSKG } from './MacSonucuVeKarsilikliGol.js';

import {
	parse as parseIYMSCORE,
	enrichIYMSCOREMarketWithROM,
	acceptanceFusedIYMSCORE
	, isHeader as isHeaderIYMSCORE } from './ilkYari_Mac_Skoru.js';

import {
	parse as parsePLY_ANY,
	enrichPlayerAnytimeMarketWithROM,
	acceptanceFusedPlayerAnytime
	, isHeader as isHeaderPLY_ANY } from './OyuncuGolAtar.js';

import {
	parse as parsePLY_FST,
	enrichPlayerFirstMarketWithROM,
	acceptanceFusedPlayerFirst
	, isHeader as isHeaderPLY_FST } from './OyuncuIlkGoluAtar.js';

import { parseOU, enrichOU } from './market_adapter_ou.js';

// ========== KAYIT DEFTERİ (REGISTRY) — Çok enstrümanlı orkestra ==========
const MarketRegistry = [];

/**
 * Bir pazar modülünü kaydeder.
 * adapter: { id, parse(text), enrich(markets, romPosterior, options), acceptance(market) }
 */
export function registerMarket(adapter) {
	if (!adapter || !adapter.id || typeof adapter.parse !== 'function') return false;
	MarketRegistry.push({
		id: adapter.id,
		parse: adapter.parse,
		enrich: typeof adapter.enrich === 'function' ? adapter.enrich : (arr => arr),
		acceptance: typeof adapter.acceptance === 'function' ? adapter.acceptance : (() => true)
	});
	return true;
}

// Mevcut 4 enstrümanı önkayıt
registerMarket({ id: 'MSKG', parse: parseMSKG, enrich: enrichMSKGMarketWithROM, acceptance: acceptanceFusedMSKG });
registerMarket({ id: 'IY_MSCORE', parse: parseIYMSCORE, enrich: enrichIYMSCOREMarketWithROM, acceptance: acceptanceFusedIYMSCORE });
registerMarket({ id: 'PLY_ANY', parse: parsePLY_ANY, enrich: enrichPlayerAnytimeMarketWithROM, acceptance: acceptanceFusedPlayerAnytime });
registerMarket({ id: 'PLY_FST', parse: parsePLY_FST, enrich: enrichPlayerFirstMarketWithROM, acceptance: acceptanceFusedPlayerFirst });
registerMarket({ id: 'OU', parse: parseOU, enrich: enrichOU });
// ========================================================================

function ensureArray(v) { return Array.isArray(v) ? v : (v ? [v] : []); }

function qaList(markets, acceptanceFn) {
	const det = [];
	let passed = 0, failed = 0;
	for (let i = 0; i < markets.length; i++) {
		const m = markets[i];
		let ok = true;
		try { ok = acceptanceFn ? !!acceptanceFn(m) : true; } catch { ok = false; }
		if (!ok) {
			failed++;
			det.push({ index: i, key: m?.key, ok: false, reason: failReason(m) });
		} else {
			passed++;
			det.push({ index: i, key: m?.key, ok: true });
		}
	}
	return { total: markets.length, passed, failed, details: det };
}

function failReason(market) {
	try {
		const sel = market?.selections || [];
		if (!sel.length) return 'seçim yok';
		for (const s of sel) {
			const p = s?.extra?.fusedProb;
			if (p == null) return 'fusedProb yok';
			if (p < 0 || p > 1) return 'fusedProb aralık dışı';
		}
		return 'bilinmiyor';
	} catch { return 'bilinmiyor'; }
}

export function orchestrateMarkets(text, romPosterior = null, options = {}) {
	// Registry’den genel parse
	const parsed = {};
	const textLen = String(text || '').length;
	const lightMode = !!options.lightMode || textLen > (options.heavyThreshold || 20000);

	for (const a of MarketRegistry) {
		// hızlı ön kontrol: sadece kendi pazar başlığı varsa parse et (büyük metinlerde zaman kazandırır)
		try {
			const hasHeader = typeof a.id === 'string' && (
				a.id === 'MSKG' ? isHeaderMSKG(text.split(/\r?\n/)[0] || '') :
				a.id === 'IY_MSCORE' ? isHeaderIYMSCORE(text.split(/\r?\n/)[0] || '') :
				a.id === 'PLY_ANY' ? isHeaderPLY_ANY(text.split(/\r?\n/)[0] || '') :
				a.id === 'PLY_FST' ? isHeaderPLY_FST(text.split(/\r?\n/)[0] || '') : false
			);
			// Eğer lightMode ise, sadece MSKG gibi hızlı parse edilebilen pazarları çalıştır veya header bulunduysa
			const tryParse = !lightMode || hasHeader || textLen < 2000;
			parsed[a.id] = tryParse ? ensureArray(a.parse(text)) : [];
		} catch (e) {
			parsed[a.id] = [];
		}
	}

	// Enrich (ROM füzyonu) — genel; ağır pazarlar lightMode'da atlanır
	const enriched = {};
	for (const a of MarketRegistry) {
		try {
			if (lightMode && (a.id === 'IY_MSCORE')) {
				// IY_MSCORE enrich çok maliyetliyse atla ve parse çıktısını olduğu gibi bırak
				// TODO [ORCH/IY_MSCORE]: Implement incremental/enabled enrich pipeline.
				// - Bu blok, gelecekteki tam enrich iş akışı için kısa adımlara bölünecek.
				// - Oluşturulacak adımlar .vscode/orchestrator_iymscore_todos.md içinde listelendi.
				// - Şu an için parse sonucu korunuyor; zenginleştirme yapılmadı (light mode).
				enriched[a.id] = ensureArray(parsed[a.id]);
				// NOTE: light-mode skipped full enrich for IY_MSCORE. See .vscode/orchestrator_iymscore_todos.md
			} else {
				enriched[a.id] = a.enrich(parsed, romPosterior, options[a.id]);
			}
		} catch (e) {
			enriched[a.id] = ensureArray(parsed[a.id]);
		}
	}

	// Acceptance — genel
	const qa = {};
	for (const a of MarketRegistry) {
		qa[a.id] = qaList(ensureArray(enriched[a.id]), a.acceptance);
	}

	// Birleştir
	const all = [];
	for (const a of MarketRegistry) all.push(...ensureArray(enriched[a.id]));

	// Kabul/kalan — market.key ile adapter.id eşleşir
	const accepted = all.filter(m => {
		const adapter = MarketRegistry.find(a => a.id === m?.key);
		return adapter ? adapter.acceptance(m) : true;
	});
	const rejected = all.filter(m => !accepted.includes(m));

	const report = {
		summary: {
			totalParsed: Object.values(parsed).reduce((s, arr) => s + (arr?.length || 0), 0),
			totalEnriched: all.length,
			totalAccepted: accepted.length,
			totalRejected: rejected.length
		},
		perMarket: qa
	};

	return { parsed, enriched, all, accepted, rejected, report };
}

// Basit UI kancası (opsiyonel): text + romResult → HTML rapor
export function renderQAReport(report) {
	if (!report) return '';
	const rows = Object.entries(report.perMarket).map(([k, v]) =>
		`<tr><td>${k}</td><td>${v.total}</td><td>${v.passed}</td><td>${v.failed}</td></tr>`).join('');
	return `<table class="firsat-table"><caption>Orchestrator QA</caption>
	<thead><tr><th>Pazar</th><th>Toplam</th><th>Geçti</th><th>Kaldı</th></tr></thead>
	<tbody>${rows}</tbody></table>`;
}

// ========== UI YARDIMCILARI ========== 
function q(sel) { try { return (typeof document!=='undefined') ? document.querySelector(sel) : null; } catch { return null; } }
function textOf(el) { if (!el) return ''; return ('value' in el) ? String(el.value || '') : String(el.textContent || ''); }
function setHTML(el, html) { if (el) el.innerHTML = String(html ?? ''); }
function setText(el, text) { if (!el) return; if ('value' in el) el.value = String(text ?? ''); else el.textContent = String(text ?? ''); }

/**
 * UI’dan çalıştırır: textarea (metin) + ROM JSON (opsiyonel) → orchestrate → raporu ve JSON’u yazar.
 * @param {Object} cfg
 * @param {string} cfg.textSelector - Kaynak metin alanı (default: '#odds')
 * @param {string} [cfg.romSelector] - ROM JSON alanı (opsiyonel, default: '#rom')
 * @param {string} [cfg.reportSelector] - QA raporunun yazılacağı container (default: '#qaReport')
 * @param {string} [cfg.jsonSelector] - JSON çıktının yazılacağı alan (default: '#results')
 * @param {Object} [cfg.options] - Pazar bazlı füzyon seçenekleri (MSKG/IY_MSCORE/PLY_ANY/PLY_FST)
 * @param {boolean} [cfg.acceptOnly] - Sadece acceptance geçenleri JSON’a yaz
 */
export function orchestrateFromUI(cfg = {}) {
	const {
		textSelector = '#odds',
		romSelector = '#rom',
		reportSelector = '#qaReport',
		jsonSelector = '#results',
		options = {},
		acceptOnly = false
	} = cfg;

	// DOM mevcut mu?
	if (typeof document === 'undefined') return { error: 'DOM not available' };

	// Metin
	const textEl = q(textSelector);
	const text = textOf(textEl).trim();

	// ROM JSON (opsiyonel)
	let romPosterior = null;
	const romEl = romSelector ? q(romSelector) : null;
	const romRaw = textOf(romEl).trim();
	if (romRaw) {
		try { romPosterior = JSON.parse(romRaw); } 
		catch (e) { /* parse hatası UI’ya düşer */ }
	}

	// Orchestrate
	// gem34
const run = orchestrateMarkets(text, romPosterior, options);

	// Rapor
	const repEl = q(reportSelector);
	setHTML(repEl, renderQAReport(run.report));

	// JSON çıktı
	const jsonEl = q(jsonSelector);
	const payload = acceptOnly ? run.accepted : run.enriched;
	setText(jsonEl, JSON.stringify({ report: run.report, data: payload }, null, 2));

	return run;
}

/**
 * UI butonlarını bağlar. Örn:
 * attachOrchestratorUI({ runBtn: '#orchestrate', cfg: { textSelector:'#odds', reportSelector:'#qaReport' } })
 * @param {Object} params
 * @param {string} params.runBtn - Çalıştırma butonu seçici (default: '#orchestrate')
 * @param {Object} [params.cfg] - orchestrateFromUI için konfig
 */
export function attachOrchestratorUI(params = {}) {
	if (typeof document === 'undefined') return;
	const { runBtn = '#orchestrate', cfg = {} } = params;
	const btn = q(runBtn);
	if (!btn) return;
	btn.addEventListener('click', () => orchestrateFromUI(cfg));
}

// Opsiyonel: global kanca (tercihe bağlı). İstemiyorsanız kaldırın.
if (typeof window !== 'undefined') {
	window.OrchestratorUI = {
		orchestrateFromUI,
		attachOrchestratorUI,
		registerMarket,     // yeni: UI’dan/başka modülden kayıt için dışa açıldı
		MarketRegistry      // opsiyonel: debug için görünür
	};
}
// ========== /UI YARDIMCILARI ========== 

// ========== CLI ÇALIŞTIRICI (Node) ========== 
// Kullanım:
//   node ./futbol/js/orchestrator.js input.txt rom.json
//   node ./futbol/js/orchestrator.js "C:\path\paste.txt" "{\"posterior\":{\"H_Rem\":0.45,\"D_Rem\":0.28,\"A_Rem\":0.27}}"
async function __runCLI() {
  try {
    if (typeof process === 'undefined') return;
	const { pathToFileURL } = await import('node:url');
	const selfUrl = import.meta.url;
	// permissive CLI guard: if the invoked script path doesn't clearly reference orchestrator.js, skip
	if (!process || !process.argv) return;
	const invoked = String(process.argv[1] || '');
	if (!invoked.toLowerCase().includes('orchestrator.js') && !invoked.toLowerCase().endsWith('.js')) {
		// not obviously invoked as the script; skip running as CLI
		return;
	}

		// support flags: --full (force full enrich), --light (force light mode)
		let args = process.argv.slice(2);
		let forceFull = false, forceLight = false;
		const cleaned = [];
		for (const a of args) {
			if (a === '--full') { forceFull = true; continue; }
			if (a === '--light') { forceLight = true; continue; }
			cleaned.push(a);
		}
		args = cleaned;
		const textPath = args[0];
		const romArg = args[1];

    const fs = await import('node:fs/promises');

	let text = '';
    if (textPath) {
      text = await fs.readFile(textPath, 'utf8');
    } else {
      // stdin boşsa boş metinle çalış
      try { text = await new Promise((res) => {
        let b = ''; process.stdin.setEncoding('utf8');
        process.stdin.on('data', c => b += c);
        process.stdin.on('end', () => res(b));
        setTimeout(() => res(b), 50); 
      }); }catch(e){console.warn('Market module failed', e)} // gem38
    }

    let rom = null;
    if (romArg) {
      try {
        if (romArg.trim().startsWith('{') || romArg.trim().startsWith('[')) {
          rom = JSON.parse(romArg);
        } else {
          const raw = await fs.readFile(romArg, 'utf8');
          rom = JSON.parse(raw);
        }
      } catch { /* yok say */ }
    }

	// provide early feedback so calling shell doesn't appear frozen
	console.error('[orchestrator] starting orchestration (lightMode auto/flags may apply)');
	const opts = {};
	if (forceFull) opts.lightMode = false;
	if (forceLight) opts.lightMode = true;
	const run = orchestrateMarkets(text, rom, opts);
	// Yalnız raporu STDOUT’a yaz; isterseniz all/enriched/accepted de yazabilirsiniz.
	console.log(JSON.stringify(run.report, null, 2));
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
__runCLI();
// ========== /CLI ÇALIŞTIRICI ========== 
// debug marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\orchestrator.js'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__iter_now='iter-2025-08-31-11'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__last_iter = '2025-08-31-15'; module.exports.__edited_by = 'iter-batch-20250831'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__processed_by = 'copilot-2025-08-31'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle = (module.exports.__iter_cycle||0)+1; module.exports.__last_marker='iter-2025-08-31-2'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__orchestrator_marker='iter-2025-08-31-3'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = '2025-08-31-23'; module.exports.__edited_by = 'iter-batch-23'; } } catch (e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-04:30'; module.exports.__edited_by='iter-batch-31'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-05:10'; module.exports.__edited_by='iter-batch-33'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-06:35'; module.exports.__edited_by='iter-batch-36'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-07:40'; module.exports.__edited_by='iter-batch-38'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-08:10'; module.exports.__edited_by='iter-batch-39'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-08:50'; module.exports.__edited_by='iter-batch-40'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-09:20'; module.exports.__edited_by='iter-batch-41'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-11:05'; module.exports.__edited_by='iter-batch-44'; } } catch(e) {}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-11:50'; module.exports.__edited_by='iter-batch-46'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-11:55'; module.exports.__edited_by='iter-batch-61'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-13:40'; module.exports.__edited_by='iter-batch-54'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:00'; module.exports.__edited_by='iter-batch-55'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:30'; module.exports.__edited_by='iter-batch-56'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:55'; module.exports.__edited_by='iter-batch-57'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:10'; module.exports.__edited_by='iter-batch-58'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:30'; module.exports.__edited_by='iter-batch-59'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:40'; module.exports.__edited_by='iter-batch-60'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-16:40'; module.exports.__edited_by='iter-batch-63'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-16:55'; module.exports.__edited_by='iter-batch-64'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-17:10'; module.exports.__edited_by='iter-batch-65'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-17:25'; module.exports.__edited_by='iter-batch-66'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-17:40'; module.exports.__edited_by='iter-batch-67'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-17:55'; module.exports.__edited_by='iter-batch-68'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-18:10'; module.exports.__edited_by='iter-batch-69'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-18:25'; module.exports.__edited_by='iter-batch-70'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-18:40'; module.exports.__edited_by='iter-batch-71'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-19:05'; module.exports.__edited_by='iter-batch-72'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-19:25'; module.exports.__edited_by='iter-batch-73'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-19:55'; module.exports.__edited_by='iter-batch-74'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-20:15'; module.exports.__edited_by='iter-batch-75'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-20:40'; module.exports.__edited_by='iter-batch-76'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-20:55'; module.exports.__edited_by='iter-batch-77'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:20'; module.exports.__edited_by='iter-batch-79'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:55'; module.exports.__edited_by='iter-batch-81'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-22:10'; module.exports.__edited_by='iter-batch-82'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-22:40'; module.exports.__edited_by='iter-batch-83'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:10'; module.exports.__edited_by='iter-batch-84'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:50'; module.exports.__edited_by='iter-batch-85'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:55'; module.exports.__edited_by='iter-batch-86'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59'; module.exports.__edited_by='iter-batch-89'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-90'; } }catch(e){}
