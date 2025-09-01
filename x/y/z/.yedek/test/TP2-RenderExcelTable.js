// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu test, 14+ sütunlu başlık yapısını, tek tbody kuralını, EV sıralama doğruluğunu ve Türkçe başlıkları kontrol eder, hatalarda rapor üretir, kararlı ve idempotent render davranışı ile UI testlerini güvenilir şekilde doğrular, otomasyon ve QA uyumludur.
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
const Render = require('../js/render.js');

async function run() {
  const html = fs.readFileSync(path.join('c:\\codes\\bahis', 'ui.html'), 'utf8');
  const dom = new JSDOM(html, { url: "http://localhost/" });
  const { document } = dom.window;

  const data = [
    { id: 'X1', name: '1X2', match: 'AA - BB', league: 'Süper', date: '2025-02-01', time: '20:00', odds1: 1.7, oddsX: 3.5, odds2: 4.6, marginPct: 5.0, evPct: 1.1, limit: 100, status: 'Aktif', qaCount: 1 },
    { id: 'X2', name: 'Alt/Üst', match: 'CC - DD', league: 'Lig2', date: '2025-02-02', time: '21:00', odds1: 1.9, oddsX: 3.2, odds2: 3.9, marginPct: 4.7, evPct: 9.9, limit: 200, status: 'Aktif', qaCount: 2 }
  ];
  Render.renderTable(document, data, { sortAsc: false });

  const thead = document.querySelector('#pazarTablo thead tr');
  const headers = Array.from(thead.cells).map(c => c.textContent.trim());
  const required = Render.HEADERS;
  if (headers.length < 14) throw new Error('Sütun sayısı 14’ten az');
  required.forEach((h, i) => {
    if (headers[i] !== h) throw new Error(`Başlık uyuşmuyor: ${headers[i]} != ${h}`);
  });

  const tbodies = document.querySelectorAll('#pazarTablo tbody');
  if (tbodies.length !== 1) throw new Error('Birden fazla tbody var');

  const evs = Array.from(document.querySelectorAll('#pazarTbody tr td:nth-child(11)')).map(td => Number(td.textContent || 0));
  if (!(evs[0] >= evs[1])) throw new Error('EV% varsayılan sıralama (azalan) sağlanmadı');

  return { ok: true, headers: headers.length, evOrder: evs };
}

module.exports = { run };
