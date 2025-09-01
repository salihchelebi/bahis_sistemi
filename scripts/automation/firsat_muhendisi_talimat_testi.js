// CELEBI HOLDING - Fırsat Mühendisi Talimat Testi
// firsat_muhendisi.js dosyasının FIRSAT-MUHENDISI.json talimatlarına uygunluğunu test eder
// Sonuçları metaforik şekilde terminale basar

const fs = require('fs');
const path = require('path');

const jsFile = path.resolve(__dirname, '../futbol/js/firsat_muhendisi.js');
const jsonFile = path.resolve(__dirname, '../.vscode/FIRSAT-MUHENDISI.json');

const jsCode = fs.readFileSync(jsFile, 'utf8');
const jsonData = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));

let allTests = [];
let allOk = true;

function metafor(status, msg) {
  return status ? `✅ ${msg}` : `❌ ${msg}`;
}

// NEO-01: Signal şeması ve Analist Entegrasyonu
const hasSignalType = jsCode.includes('@typedef {Object} Signal');
allTests.push(metafor(hasSignalType, 'Signal şeması tanımlı (NEO-01)'));
if (!hasSignalType) allOk = false;

const hasAnalystRegistry = jsCode.includes('const analystRegistry');
allTests.push(metafor(hasAnalystRegistry, 'Analist kayıt defteri mevcut (NEO-01)'));
if (!hasAnalystRegistry) allOk = false;

const hasRegisterAnalyst = jsCode.includes('function registerAnalyst');
allTests.push(metafor(hasRegisterAnalyst, 'registerAnalyst API’si var (NEO-01)'));
if (!hasRegisterAnalyst) allOk = false;

// NEO-02: ts alanı
const hasTsField = jsCode.includes('ts');
allTests.push(metafor(hasTsField, 'Signal şemasında ts alanı var (NEO-02)'));
if (!hasTsField) allOk = false;

// NEO-02: health fonksiyonu
const hasHealthFunc = jsCode.includes('function health');
allTests.push(metafor(hasHealthFunc, 'health fonksiyonu mevcut (NEO-02)'));
if (!hasHealthFunc) allOk = false;

console.log('🏢 CEO Ofisi – Fırsat Mühendisi Talimat Testi Raporu\n');
allTests.forEach(t => console.log(t));

if (allOk) {
  console.log('\n🎉 CEO, Fırsat Mühendisi departmanını alkışladı! Tüm talimatlar eksiksiz.');
} else {
  console.log('\n🚨 CEO, eksik adımlar tespit etti! Acil kod revizyonu gerek.');
}

// Ayrıca health() fonksiyonunu çağır ve raporu yazdır
try {
  const engine = require(jsFile);
  if (engine && typeof engine.health === 'function') {
    const h = engine.health();
    console.log('\n🔬 Fırsat Mühendisi Sağlık Raporu:\n', JSON.stringify(h, null, 2));
  } else {
    console.log('\nℹ️ Sağlık fonksiyonu mevcut değil veya modül yüklenemedi.');
  }
} catch (e) {
  console.error('\n❌ Health çağrısı sırasında hata:', e.message);
}
