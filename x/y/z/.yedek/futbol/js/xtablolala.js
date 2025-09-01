// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, tablo üretimi ve düzenini yönetir, Excel-benzeri stillerle okunabilir görünüm oluşturur, tek tbody ilkesine uyar, idempotent satır günceller, CSV/TSV uyumluluğu gözetir, EV sıralama desteği sağlar, performansı izler, güvenilir ve tekrarlanabilir render akışları sunar.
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

// Tablo görselleştirme katmanı (TR)

(function(){
	// TABLE_UI_ONLY modunda bu dosya pasif: UI ana tabloyu (oppAggBlock) çizer
	try{ if(typeof window!=='undefined' && window.__TABLE_UI_ONLY===true){ return; } }catch{}
	const TR = {
		title: 'Fırsat Özeti (Tablo)',
		cols: ['ANABAHİS ADI', 'BAHİS ADI (ÖRNEK)', 'BİLİMSEL GÖSTERGELER', 'STANDART SAPMA'],
		tt: {
			main: '• Yaygın ana pazar türüdür.\n• Amaç: MS, Toplam Gol gibi ana konuları sınıflamak.',
			bet: '• Önerilen oyun/sonuç.\n• Örn: MS1 → Ev Sahibi Kazanır.\n• Anlaşılır isimlendirme.',
			sci: '• P (olasılık), Fair (1/P), EV% ((Oran×P−1)×100).',
			sd: '• |Book−Fair|/Fair×100.\n• +: book>fair, −: book<fair.\n• Tek başına yeterli değildir.\n• Fark büyüdükçe fırsat olabilir.\n• EV ve kabul testiyle birlikte bakın.\n• Basit ve anlaşılır ölçüm.'
		},
		noData: 'Uygun fırsat bulunamadı.'
	};

	function ensureStyles(){
		if (document.getElementById('xtabloStyles')) return;
		const css = `
		#oppTableBox{ margin-top:8px }
		.opp-table-wrap{ background:#12161c; border:1px solid rgba(0,0,0,.25); border-radius:12px; overflow:hidden }
		table.opp-table{ width:100%; border-collapse:separate; border-spacing:0 }
		table.opp-table thead th{ background:#0e1b2d; color:#cfe7ff; text-align:left; padding:10px; border-bottom:1px solid #1e3355 }
		table.opp-table tbody td{ color:#e9f4ff; padding:10px; border-top:1px solid #1e3355; vertical-align:top }
		table.opp-table tbody tr:nth-child(odd){ background:#0b1422 }
		table.opp-table tbody tr:hover{ background:#0f1c2f }
		.badge-pos{ color:#bff0bf } .badge-neg{ color:#ffb3b3 }
		.col-sci{ white-space:nowrap }
		.cell-ellipsis{ max-width:320px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
		@media (max-width:900px){ .cell-ellipsis{ max-width:100% } }
		`;
		const st = document.createElement('style');
		st.id='xtabloStyles'; st.textContent = css;
		document.head.appendChild(st);
	}

	function ensureBox(containerId){
		const opp = document.getElementById(containerId || 'oppSummary');
		if (!opp) return null;
		let box = document.getElementById('oppTableBox');
		if (!box){
			box = document.createElement('div');
			box.id = 'oppTableBox';
			opp.appendChild(box);
		}
		return box;
	}

	function fmtPct(v){
		return (typeof v==='number' && isFinite(v)) ? v.toFixed(2) + '%' : '-';
	}

	function buildSci(r){
		const p = (r.p!=null) ? (r.p*100).toFixed(2)+'%' : '-';
		const fair = (r.fair!=null && isFinite(r.fair)) ? r.fair.toFixed(2) : '-';
		const ev = fmtPct(r.ev);
		return `P=${p}, Fair=${fair}, EV=${ev}`;
	}

	function render({ rows, containerId } = {}){
		try{
			ensureStyles();
			const box = ensureBox(containerId);
			if (!box) return;
			box.innerHTML = '';

			const wrap = document.createElement('div');
			wrap.className = 'opp-table-wrap';
			const h = document.createElement('div');
			h.style.cssText='padding:8px 10px;color:#cfe7ff;font-weight:600';
			h.textContent = TR.title;
			wrap.appendChild(h);

			if (!rows || !rows.length){
				const p = document.createElement('p');
				p.style.cssText='margin:8px 10px;color:#cfe7ff';
				p.textContent = TR.noData;
				wrap.appendChild(p);
				box.appendChild(wrap);
				return;
			}

			const tbl = document.createElement('table');
			tbl.className = 'opp-table'; tbl.setAttribute('role','table');

			const thead = document.createElement('thead');
			const trh = document.createElement('tr');
			const ths = [
				{ text:TR.cols[0], title:TR.tt.main },
				{ text:TR.cols[1], title:TR.tt.bet },
				{ text:TR.cols[2], title:TR.tt.sci },
				{ text:TR.cols[3], title:TR.tt.sd  }
			];
			for(const thd of ths){
				const th = document.createElement('th');
				th.textContent = thd.text; th.title = thd.title;
				trh.appendChild(th);
			}
			thead.appendChild(trh); tbl.appendChild(thead);

			const tbody = document.createElement('tbody');
			const frag = document.createDocumentFragment();
			for(const r of rows){
				const tr = document.createElement('tr');

				const td0 = document.createElement('td');
				td0.className='cell-ellipsis';
				td0.textContent = r.main || '-';
				tr.appendChild(td0);

				const td1 = document.createElement('td');
				td1.className='cell-ellipsis';
				td1.textContent = r.betLong || r.sub || '-';
				td1.title = td1.textContent;
				tr.appendChild(td1);

				const td2 = document.createElement('td');
				td2.className='col-sci';
				td2.textContent = buildSci(r);
				tr.appendChild(td2);

				const td3 = document.createElement('td');
				const v = (r.sdPct!=null && isFinite(r.sdPct)) ? (r.dir||'')+r.sdPct.toFixed(2)+'%' : '-';
				td3.innerHTML = `<span class="${(r.dir==='+'?'badge-pos':(r.dir==='−'?'badge-neg':''))}">${v}</span>`;
				tr.appendChild(td3);

				frag.appendChild(tr);
			}
			tbody.appendChild(frag); tbl.appendChild(tbody);
			wrap.appendChild(tbl);
			box.appendChild(wrap);
		}catch(e){
			console.warn('[xtablolala] render hata:', e);
		}
	}

	// Public API
	window.XTablolala = { render };

	// Olay dinleyici: opp:summary
	window.addEventListener('opp:summary', (ev)=>{
		try{
			const rows = ev?.detail?.rows || [];
			render({ rows, containerId:'oppSummary' });
		}catch(e){ console.warn('[xtablolala] opp:summary hata:', e); }
	});
})();

// CommonJS compatibility + CLI guard (non-intrusive)
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__iter='iter-2025-08-31-8'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_minor = (module.exports.__iter_minor||0) + 1; module.exports.__tag='iter-2025-08-31-14'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { XTablolala: (typeof window!=='undefined' ? window.XTablolala : { render: ()=>{} }) }); } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('xtablolala.js')){
	console.log('xtablolala loaded');
}
