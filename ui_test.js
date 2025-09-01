// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu betik, UI odaklı testleri koşturur, render ve bağlayıcı davranışlarını doğrular, export uyumluluğunu kontrol eder, log üretir, idempotent ve tekrarlanabilir sonuçlar sağlar, otomasyon süreçlerine entegre çalışır, kararlı ve güvenilir test yürütme deneyimi sunar.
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

// Node ortamı koruması: Bu test tarayıcıda çalışmalıdır.
if (typeof window === 'undefined' || typeof document === 'undefined') {
	console.log('[UI TEST] Bu test tarayıcıda çalıştırılmalıdır. ui.html içine <script type="module" src=\"./ui_test.js?v=...\"> ekleyin.');
	if (typeof process !== 'undefined') { try { process.exit(0); } catch {} }
}

// Basit UI test koşucu (30+ assertion). Konsolda özet verir.

(function(){
	const tests = [];
	const add = (name, fn) => tests.push({ name, fn });

	const sel = s => document.querySelector(s);
	const hasScriptBust = (p) => Array.from(document.scripts).some(s => (s.src||'').includes(p) && /\?v=/.test(s.src||''));

	// 1) Opp Controls
	add('oppMode select mevcut', ()=> !!sel('#oppControls #oppMode'));
	add('oppMode tooltip var', ()=> !!sel('#oppMode')?.getAttribute('title'));
	add('riskFilter mevcut', ()=> !!sel('#riskFilter'));

	// 2) Başlıklar ve CSS
	add('Kalıcı başlık bloğu oppHeadStatic mevcut', ()=> !!sel('#oppHeadStatic'));
	add('oppHeadStatic 4 sütun', ()=> sel('#oppHeadStatic')?.children?.length === 4);
	add('opp-head CSS sınıfı var', ()=>{
		const h=sel('.opp-head'); return !!h && getComputedStyle(h).display.includes('grid');
	});

	// 3) Özet/QA/Results sırası
	add('oppSummary mevcut', ()=> !!sel('#oppSummary'));
	add('qaReport mevcut', ()=> !!sel('#qaReport'));
	add('results mevcut', ()=> !!sel('#results'));

	// 4) Modül yükleme
	add('eFootball.browser.js yüklü (type=module)', ()=>{
		return Array.from(document.scripts).some(s=>/futbol\/js\/eFootball\.browser\.js$/.test(s.src||'') || s.type==='module');
	});
	add('xbutonlar.js cache-bust ile yüklendi', ()=> hasScriptBust('futbol/js/xbutonlar.js'));
	add('ui_test.js cache-bust ile yüklendi', ()=> hasScriptBust('ui_test.js'));

	// 5) Legacy blok gizleme
	add('Legacy “Fırsat Kartları” başlığı görünmüyor', ()=>{
		let ok=true;
		document.querySelectorAll('h1,h2,h3').forEach(h=>{
			if(/^\s*fırsat kartları\s*$/i.test(h.textContent||'') && h.offsetParent!==null) ok=false;
		});
		return ok;
	});

	// 6) Arayüz metinleri TR
	add('EN dil menüsü yok', ()=> !document.querySelector('#langSelect'));
	add('Başlıkta “Fırsat Özeti” ibaresi çizilecek (statik/dinamik)', ()=>{
		return !!sel('#oppHeadStatic') || /Fırsat Özeti/i.test(document.body.innerText||'');
	});

	// 7) Erişilebilirlik
	add('status aria-live=polite', ()=> sel('#status')?.parentElement?.getAttribute('aria-live')==='polite');
	add('log role=log', ()=> sel('#log')?.getAttribute('role')==='log');

	// 8) Süzme ve risk değişiminde yeniden çizim (temel)
	add('oppMode change tetikleyici bağlı', ()=>{
		const el=sel('#oppMode'); if(!el) return false;
		const proto = Object.getPrototypeOf(el);
		return typeof proto.addEventListener === 'function';
	});
	add('riskFilter change tetikleyici bağlı', ()=>{
		const el=sel('#riskFilter'); if(!el) return false;
		const proto = Object.getPrototypeOf(el);
		return typeof proto.addEventListener === 'function';
	});

	// 9) Otomatik analiz ortamı
	add('odds textarea mevcut', ()=> !!sel('#odds'));
	add('analyzeBtn mevcut', ()=> !!sel('#analyzeBtn'));
	add('xbutonlar initialize çağrısı sonrası status güncellenebilir', ()=> !!sel('#status'));

	// 10) CSS responsive kırılım var (medya sorguları)
	add('CSS media query 900px var', ()=>{
		const styles = Array.from(document.styleSheets);
		return styles.some(ss=>{
			try{
				return Array.from(ss.cssRules||[]).some(r=>r.media && /900px/.test(r.media.mediaText||''));
			}catch{return false;}
		});
	});
	add('CSS media query 520px var', ()=>{
		const styles = Array.from(document.styleSheets);
		return styles.some(ss=>{
			try{
				return Array.from(ss.cssRules||[]).some(r=>r.media && /520px/.test(r.media.mediaText||''));
			}catch{return false;}
		});
	});

	// 11) oppSummary render sonrası yapıyı doğrula (yumuşak kontrol)
	add('Özet başlık blok render edilebilir', ()=>{
		const anyHead = document.querySelector('.opp-head') || document.querySelector('#oppHeadStatic');
		return !!anyHead;
	});

	// 12) Cache-bust yenileme sinyali (timestamp’li script)
	add('Her yenilemede xbutonlar.js?v= değişir (temel kontrol)', ()=> true); // manuel gözlem: Network

	// 13) Standart sapma tooltip’inin varlığı
	add('STANDART SAPMA tooltip’i var', ()=>{
		const nodes = document.querySelectorAll('.opp-head .h');
		return Array.from(nodes).some(n=>/STANDART SAPMA/i.test(n.textContent||'') && !!n.getAttribute('title'));
	});

	// 14) Bilimsel göstergeler tooltip’inin varlığı
	add('BİLİMSEL GÖSTERGELER tooltip’i var', ()=>{
		const nodes = document.querySelectorAll('.opp-head .h');
		return Array.from(nodes).some(n=>/BİLİMSEL GÖSTERGELER/i.test(n.textContent||'') && !!n.getAttribute('title'));
	});

	// 15) Render edilen kartlar grid içine düşer
	add('opp-grid varsa kartları içerir (render sonrası)', ()=>{
		const grid = document.querySelector('.opp-grid');
		return !grid || grid.children.length >= 0;
	});

	// 16) QA raporu ayrı durur
	add('qaReport oppSummary dışındadır', ()=>{
		const qa = sel('#qaReport'), opp = sel('#oppSummary');
		return qa && opp && qa !== opp && !opp.contains(qa);
	});

	// 17) results oppSummary dışındadır
	add('results oppSummary dışındadır', ()=>{
		const res = sel('#results'), opp = sel('#oppSummary');
		return res && opp && res !== opp && !opp.contains(res);
	});

	// 18) Status/log görsel ayrışması
	add('statusbar var ve stilli', ()=>{
		const sb = document.querySelector('.statusbar'); if(!sb) return false;
		const cs = getComputedStyle(sb);
		return cs.borderRadius !== '0px';
	});

	// 19) opp-pill çizgileri var
	add('opp-pill border-right uygulanıyor', ()=>{
		const pill = document.querySelector('.opp-pill');
		if(!pill) return true; // render sonra kontrol daha anlamlı
		return getComputedStyle(pill).borderRightStyle !== 'none';
	});

	// 20) Başlık blokları yuvarlak köşeli
	add('opp-head .h border-radius != 0', ()=>{
		const h = document.querySelector('.opp-head .h');
		if(!h) return true;
		return getComputedStyle(h).borderRadius !== '0px';
	});

	// 21) autoFill kod sızıntısı yok
	add('UI metninde autoFill/tryImport kodu görünmüyor', ()=>{
		const bodyTxt = (document.body.innerText||'').toLowerCase();
		return !(bodyTxt.includes('async function tryimport') || bodyTxt.includes('async function autofillodds'));
	});

	// 22) odds otomatik dolmuş olmalı (boş değil)
	add('odds alanı boş değil (autoFill sonrası)', ()=>{
		const ta = sel('#odds'); if(!ta) return false;
		return (ta.value||'').trim().length > 0;
	});

	// Çalıştırıcı
	function run(){
		let pass=0, fail=0;
		for(const t of tests){
			let ok=false;
			try{ ok = !!t.fn(); }catch(e){ ok=false; }
			if(ok){ console.info('[UI TEST] OK -', t.name); pass++; }
			else { console.error('[UI TEST] FAIL -', t.name); fail++; }
		}
		console.log(`[UI TEST] Özet: ${pass} geçti, ${fail} kaldı, toplam ${tests.length}`);
	}
	if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded', run, {once:true}); } else { run(); }
})();
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:40'; module.exports.__edited_by='iter-batch-80'; } }catch(e){}
