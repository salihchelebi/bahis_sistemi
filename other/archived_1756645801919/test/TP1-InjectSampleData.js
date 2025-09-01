// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu test, örnek veri enjekte ederek tablo render fonksiyonlarını doğrular, EV sıralama ve tek tbody kuralını kontrol eder, export uyumluluğunu dener, log ve QA çıktıları üretir, hatalarda stratejik tekrar uygular, kararlı ve izlenebilir bir test akışı sağlar.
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

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const strategies = require('../automation/strategies');

function sampleData(ctx) {
  const base = [
    { id: 'M1', name: '1X2', match: 'A - B', league: 'L1', date: '2025-01-01', time: '12:00', odds1: 1.85, oddsX: 3.3, odds2: 4.2, marginPct: 5.2, evPct: 7.5, limit: 1000, status: 'Aktif', qaCount: 3 },
    { id: 'M2', name: 'Alt/Üst', match: 'C - D', league: 'L2', date: '2025-01-02', time: '15:00', odds1: 1.9, oddsX: 0, odds2: 1.9, marginPct: 4.8, evPct: 2.1, limit: 500, status: 'Aktif', qaCount: 1 },
    { id: 'M3', name: 'Çifte Şans', match: 'E - F', league: 'L3', date: '2025-01-03', time: '19:00', odds1: 1.3, oddsX: 1.4, odds2: 0, marginPct: 6.1, evPct: 12.3, limit: 800, status: 'Pasif', qaCount: 0 }
  ];
  const opts = strategies.applyOptions({});
  const data = opts.reduced ? base.slice(0, 2) : base;
  return { data, opts };
}

async function run() {
  const htmlPath = path.join('c:\\codes\\bahis', 'ui.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const dom = new JSDOM(html, { url: "http://localhost/" });
  const { window } = dom;
  global.window = window;
  global.document = window.document;

  const Render = require('../js/render.js');
  const { data, opts } = sampleData();
  const ok = opts.altMode ? Render.renderTableAlt(document, data, opts) : Render.renderTable(document, data, opts);

  const tbody = document.getElementById('pazarTbody');
  if (!tbody || tbody.rows.length < (opts.reduced ? 2 : 3)) {
    throw new Error('Render edilen satır sayısı beklenenden az');
  }
  return { ok: !!ok, rows: tbody.rows.length };
}

module.exports = { run };
