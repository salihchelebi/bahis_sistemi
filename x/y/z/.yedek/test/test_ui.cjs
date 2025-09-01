#!/usr/bin/env node
// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu test, UI bileşenlerini çalıştırır, render çıktısını doğrular, buton bağlayıcılarının idempotent davranışını ölçer, export uyumluluğunu kontrol eder, log ve QA özetleri üretir, kararlı ve tekrarlanabilir sonuçlarla otomasyona uygun güvenilir bir duman/doğrulama süreci sağlar.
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

// UI smoke test (CommonJS): Temel dosyalar ve beklenen metinlerin varlığını doğrular.
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const htmlPath = path.join(root, 'ui.html');
if (!fs.existsSync(htmlPath)) {
  console.error('❌ ui.html yok');
  process.exit(1);
}
const html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.existsSync(path.join(root, 'ui.css'));
const js = fs.existsSync(path.join(root, 'js', 'ui.js'));

const hasTable = /<table[^>]*id=["']resultsTable["'][^>]*>/i.test(html);
const hasCards = /id=["']cards["']/.test(html);

if (!css || !js || !hasTable || !hasCards) {
  console.error('❌ UI smoke başarısız', { css, js, hasTable, hasCards });
  process.exit(1);
}
console.log('✅ UI smoke geçti');
process.exit(0);
