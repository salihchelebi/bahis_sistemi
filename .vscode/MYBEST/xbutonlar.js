// xbutonlar.js — Tüm UI butonları için garanti bağlayıcı (fallback orchestrator UI)

import { orchestrateFromUI } from '../../futbol/js/orchestrator.js';

// sd.js opsiyonel: varsa örnek veri ve yardımcıları kullan
let SD = null;
try {
	SD = await import('../../futbol/js/sd.js');
} catch {
	console.warn('[xbutonlar] sd.js bulunamadı; örnek veri/yardımcılar atlanacak.');
}

const Q = sel => document.querySelector(sel);
const QA = sel => Array.from(document.querySelectorAll(sel));
const OUR = new WeakMap(); // element -> {type -> Set(fns)} (kendi handlerlarımız)
const DGM_MAP = (typeof window !== 'undefined' && window.__DGMLISTENERS__) || null;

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
	// önce kendi eski handlerlarımızı kaldır
	for (const oldFn of Array.from(set)) {
		try { el.removeEventListener(type, oldFn); } catch {}
		set.delete(oldFn);
	}
	el.addEventListener(type, fn, { passive: true });
	set.add(fn);
}

function setStatus(msg) { const s = Q('#status'); if (s) s.textContent = msg; }
function logLine(msg) { const lg = Q('#log'); if (lg) lg.textContent += (lg.textContent ? '\n' : '') + String(msg); }

function ensureUI() {
	// QA rapor konteyneri
	if (!Q('#qaReport')) {
		const holder = document.createElement('div');
		holder.id = 'qaReport';
		holder.setAttribute('aria-label', 'QA Raporu');
		(Q('#results') || Q('#panel-analiz') || document.body).appendChild(holder);
	}
	// ROM alanı (opsiyonel)
	if (!Q('#rom')) {
		const ta = document.createElement('textarea');
		ta.id = 'rom';
		ta.hidden = true;
		document.body.appendChild(ta);
	}
}

async function onAnalyzeClick() {
	console.log('[xbutonlar] analyze çalıştı');
	try {
		ensureUI();
		const run = orchestrateFromUI({
			textSelector: '#odds',
			romSelector: '#rom',
			reportSelector: '#qaReport',
			jsonSelector: '#results',
			acceptOnly: false,
			options: {}
		});
		setStatus('Analiz tamamlandı');
		logLine('[xbutonlar] Analiz çalıştı.');
		// results Section ise düz yazı yerine <pre>
		const out = Q('#results');
		if (out && out.firstChild && out.firstChild.nodeType === Node.TEXT_NODE) {
			const pre = document.createElement('pre');
			pre.textContent = out.textContent;
			out.textContent = '';
			out.appendChild(pre);
		}
	} catch (e) {
		console.warn('[xbutonlar] analyze hata:', e);
		setStatus('Analiz başarısız');
	}
}

async function onLoadSampleClick() {
	console.log('[xbutonlar] sample çalıştı');
	try {
		const ta = Q('#odds');
		if (!ta) { console.error('Eksik input: #odds'); return; }
		const sampleText =
			(SD && (SD.SampleData?.text || SD.sampleText)) ||
			'Maç Sonucu ve Karşılıklı Gol\nMS1 Var MSX Var MS2 Var\n1.95 3.60 3.90\nMS1 Yok MSX Yok MS2 Yok\n2.80 4.10 2.35';
		ta.value = sampleText;
		// reactive yapılar için input olayı
		ta.dispatchEvent(new Event('input', { bubbles: true }));
		setStatus('Örnek veri yüklendi');
		logLine('[xbutonlar] sd.js örnek/metin yazıldı.');
	} catch (e) {
		console.warn('[xbutonlar] sample hata:', e);
	}
}

async function onCopyClick() {
	console.log('[xbutonlar] copy çalıştı');
	try {
		const content = (Q('#results')?.innerText || '').trim();
		await navigator.clipboard.writeText(content);
		setStatus('Sonuçlar kopyalandı');
	} catch (e) {
		console.warn('[xbutonlar] copy hata:', e);
		setStatus('Kopyalama başarısız');
	}
}

function onConvertClick() {
	console.log('[xbutonlar] convert çalıştı');
	try {
		const val = Number(Q('#realMinute')?.value || 0);
		const minute = isFinite(val) ? Math.max(0, Math.min(120, val)) : 0;
		const remain = Math.max(0, 90 - minute);
		const convOut = Q('#conversionResult');
		if (convOut) {
			// output etiketi için textContent
			convOut.textContent = `Dakika=${minute}, kalan≈${remain} dk`;
		}
		setStatus('Dakika dönüştürüldü');
	} catch (e) {
		console.warn('[xbutonlar] convert hata:', e);
	}
}

function bindButtons(scope = document) {
	const ids = ['analyzeBtn', 'loadSampleBtn', 'copyBtn', 'convertBtn'];
	for (const id of ids) {
		const el = scope.getElementById ? scope.getElementById(id) : Q('#' + id);
		if (!el) { console.error('Eksik buton:', id); continue; }
		if (inEspor(el) || el.disabled || !isVisible(el)) continue;
		tagDGM(el); // görünmez etiket

		switch (id) {
			case 'analyzeBtn':
				safeOn(el, 'click', onAnalyzeClick);
				break;
			case 'loadSampleBtn':
				safeOn(el, 'click', onLoadSampleClick);
			 break;
			case 'copyBtn':
				safeOn(el, 'click', onCopyClick);
				break;
			case 'convertBtn':
				safeOn(el, 'click', onConvertClick);
				break;
			default:
				// genişletme alanı
				break;
		}
		// dinleyicisi yoksa (bizim dışımızda), uyarı yaz
		try {
			const hasForeign = !!(DGM_MAP && DGM_MAP.get(el) && DGM_MAP.get(el).size);
			if (!hasForeign) {
				// bizim handler var; yine de bilgi ver
				console.log('[xbutonlar] bağlandı:', id);
			}
		} catch {}
	}
}

function observeNewButtons() {
	const mo = new MutationObserver(muts => {
		for (const m of muts) {
			for (const node of Array.from(m.addedNodes || [])) {
				if (!(node instanceof HTMLElement)) continue;
				if (node.tagName === 'BUTTON') bindButtons(node.ownerDocument || document);
				// içinde buton barındırıyorsa
				const btns = node.querySelectorAll ? node.querySelectorAll('button') : [];
				if (btns && btns.length) bindButtons(document);
			}
		}
	});
	mo.observe(document.body, { childList: true, subtree: true });
}

export function initializeUIEvents() {
	try {
		ensureUI();
		// ID’ler gerçekten var mı kontrol et
		['odds', 'analyzeBtn', 'loadSampleBtn', 'copyBtn', 'convertBtn'].forEach(id => {
			if (!Q('#' + id)) console.error('Eksik öğe:', id);
		});
		bindButtons(document);
		observeNewButtons();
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

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:40'; module.exports.__edited_by='iter-batch-80'; } }catch(e){}
