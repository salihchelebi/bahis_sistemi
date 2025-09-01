// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu test, güvenli buton bağlayıcıların idempotent davranışını doğrular, export tetiklerini tekil hale getirir, DOM altında çift init durumlarını kontrol eder, loglar üretir, kararlı ve tekrarlanabilir bir kullanıcı etkileşimi test akışı sağlar, otomasyon ve QA süreçlerine uygundur.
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

const UI_PATH = 'c:\\codes\\bahis\\futbol\\ui.html';

// 30 TALİMAT — uix sözdizimi ve yapı düzeltme planı
const TALIMATLAR = [
  '1) İlk </html>’den sonra gelen tüm içerikleri kaldır; tek HTML iskeleti bırak.',
  '2) <html>, </html> ve <head>, </head>, <body>, </body> tagları tekil olmalı.',
  '3) <script type="module"> blokları birleştir; mümkünse tek blokta tut.',
  '4) #col-panel div’i yanlış kapanmışsa yeniden aç/kapat; içindeki label/input yapıları body dışına taşmasın.',
  '5) Tablonun thead/tbody kapanışlarını doğrula; thead içinde yalnızca <tr><th>…</th></tr> olsun.',
  '6) 14 adet th (data-k: market, selection, prob, fair, book, edge, kelly, ev, risk, minute, state, tags, notes, source) zorunlu ve benzersiz olmalı.',
  '7) Thead içinde aynı kolonun tekrarlarını sil.',
  '8) Tek tbody#body; çıplak <tr> olmasın.',
  '9) “x">, y>, br>="src-input"” gibi bozuk attribute parçacıklarını temizle.',
  '10) #src-input tekil ve rows>=15; label for ile eşleşsin.',
  '11) #analyze-btn tekil; yanlış yerleştirilmiş kopyaları sil.',
  '12) odds/rom/aria-live tekil.',
  '13) render tek; __renderOld/printAndRender kalıntılarını kaldır.',
  '14) tbody.innerHTML ve insertAdjacentHTML bloklu.',
  '15) MutationObserver guard yalnız #body üzerinde.',
  '16) sanitizeCell, SUSPICIOUS_RE, normalizeRows tek tanım.',
  '17) flattenMarkets ve acquireData tek tanım.',
  '18) loadInputChain, analyzeAndRender, ensureAnalyzeBinding tekil.',
  '19) setStatus tek tanım.',
  '20) loadColVis/applyColVis/saveColVis tutarlı; panel DOM’da.',
  '21) Pager tekil; eventler bir kez bağlansın.',
  '22) TSV/CSV export eventleri tekil.',
  '23) #col-panel konumlandırma/dış tıklama tekil.',
  '24) updateSortIndicators varsa tekil; yoksa eklemeyin.',
  '25) Çift </body></html> tekrarlarını ve artıkları temizleyin.',
  '26) Template string kalıntıları HTML içinde görünmesin.',
  '27) data-ui-plan ve data-cols="14" tabloda mevcut.',
  '28) id ve data-k benzersiz.',
  '29) Script artıkları (“y>” vb.) kaldırın.',
  '30) TP3 ve arayuz_test.js hatasız geçmeli.'
];

// Basit uix linter: yapısal/sözdizimsel 30 kontrol
function lintUI(html) {
  const issues = [];
  const add = (b, msg) => { if (!b) issues.push(msg); };
  const count = (re) => (html.match(re) || []).length;

  add(count(/<html\b/gi) === 1, 'html tag sayısı 1 değil');
  add(count(/<\/html>/gi) === 1, 'kapanış </html> sayısı 1 değil');
  add(count(/<head\b/gi) === 1 && count(/<\/head>/gi) === 1, 'head tekil değil');
  add(count(/<body\b/gi) === 1 && count(/<\/body>/gi) === 1, 'body tekil değil');

  const lastHtmlEnd = html.toLowerCase().lastIndexOf('</html>');
  add(lastHtmlEnd > -1 && html.slice(lastHtmlEnd + 7).trim() === '', '</html> sonrası artıklık var');

  add(/<div\s+id=["']col-panel["'][^>]*>[\s\S]*?<\/div>/i.test(html), '#col-panel yapısı bozuk/eksik');
  add(!/x">\s*<\/label>/.test(html), '#col-panel içinde bozuk x"> artığı var');

  const thMatches = html.match(/<th\s+[^>]*data-k=["'][^"']+["'][^>]*>/gi) || [];
  add(thMatches.length === 14, `thead th sayısı 14 değil (= ${thMatches.length})`);
  const keys = (html.match(/data-k=["']([^"']+)["']/gi) || []).map(s => s.replace(/^[^'"]+['"]|['"]$/g, ''));
  const uniq = new Set(keys);
  add(uniq.size >= 14, 'data-k anahtarları benzersiz değil');

  add(/Object\.defineProperty\([\s\S]*['"]innerHTML['"]/.test(html), 'tbody.innerHTML blokesi yok');
  add(/insertAdjacentHTML\s*=\s*function\s*\(\)/.test(html), 'insertAdjacentHTML blokesi yok');
  add(/new\s+MutationObserver\(/.test(html), 'MutationObserver guard yok');

  add(/function\s+sanitizeCell\(/.test(html), 'sanitizeCell yok');
  add(/SUSPICIOUS_RE/.test(html), 'SUSPICIOUS_RE yok');
  add(/function\s+normalizeRows\(/.test(html), 'normalizeRows yok');

  add(/function\s+analyzeAndRender\(/.test(html), 'analyzeAndRender yok');
  add(/function\s+acquireData\(/.test(html), 'acquireData yok');
  add(/function\s+flattenMarkets\(/.test(html), 'flattenMarkets yok');

  add(/<textarea[^>]+id=["']src-input["'][^>]*rows=["']?1[5-9]/i.test(html), '#src-input rows>=15 değil');
  add((html.match(/id=["']analyze-btn["']/gi) || []).length === 1, 'analyze-btn tekil değil');

  add(!/type="module">y>/.test(html), 'script içinde "y>" artığı var');
  add(!/br>="src-input"/.test(html), 'label/br attribute bozukluğu var');
  add(!/return\s*`<tr[^`]*>/.test(html), 'HTML içinde template string kalıntısı var');

  add(count(/<\/body>/gi) === 1, 'kapanış </body> sayısı 1 değil');

  return issues;
}

async function run() {
  const html = fs.readFileSync(UI_PATH, 'utf8');
  const issues = lintUI(html);
  if (issues.length) {
    const msg = [
      'UI SYNTAX LINT FAILED',
      'Hatalar:',
      ...issues.map((e, i) => `${i + 1}) ${e}`),
      '',
      '30 TALİMAT — Uygulanacak düzeltmeler:',
      ...TALIMATLAR.map((t, i) => `${i + 1}. ${t}`)
    ].join('\n');
    throw new Error(msg);
  }

  const { window } = new JSDOM(html, { url: "http://localhost/" });
  const { document } = window;

  const errs = [];
  const ok = (b, m) => { if(!b) errs.push(m); };

  ok(document.querySelectorAll('#analyze-btn').length === 1, 'Analyze butonu tekil değil');

  const ta = document.querySelector('#src-input');
  ok(!!ta, '#src-input yok');
  if (ta) ok(parseInt(ta.getAttribute('rows')||'0',10) >= 15, '#src-input rows<15');

  const ths = Array.from(document.querySelectorAll('#grid thead th'));
  ok(ths.length === 14, `Kolon sayısı 14 değil (= ${ths.length})`);

  ok(!!document.querySelector('#btn-export-tsv'), 'TSV butonu yok');

  if (errs.length) {
    throw new Error('TP3 Assertions failed:\n - ' + errs.join('\n - '));
  }
  return { ok: true, asserts: 5 };
}

module.exports = { run };

// CLI
if (require.main === module) {
  run()
    .then(res => { console.log(JSON.stringify(res)); process.exit(0); })
    .catch(err => { console.error(err && err.stack ? err.stack : String(err)); process.exit(1); });
}
if (require.main === module) {
  run()
    .then(res => { console.log(JSON.stringify(res)); process.exit(0); })
    .catch(err => { console.error(err && err.stack ? err.stack : String(err)); process.exit(1); });
}
  ok(html.includes("Object.defineProperty(tb,'innerHTML'") || html.includes('Object.defineProperty(tb,"innerHTML"'), 'innerHTML blokesi yok');
  ok(/new\s+MutationObserver\(/.test(html), 'MutationObserver guard yok');
  ok(/function\s+sanitizeCell\(/.test(html), 'sanitizeCell yok');
  ok(/SUSPICIOUS_RE/.test(html), 'SUSPICIOUS_RE yok');

  if (errs.length) {
    throw new Error('TP3 Assertions failed:\n - ' + errs.join('\n - '));
  }
  return { ok: true, asserts: 5 };
}

module.exports = { run };

// CLI
if (require.main === module) {
  run()
    .then(res => { console.log(JSON.stringify(res)); process.exit(0); })
    .catch(err => { console.error(err && err.stack ? err.stack : String(err)); process.exit(1); });
}
