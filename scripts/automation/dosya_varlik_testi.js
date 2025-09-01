// CELEBI HOLDING - Dosya Varlık Testi
// Her dosyanın varlığını ve okunabilirliğini kontrol eder
// Sonuçları metaforik şekilde terminale basar

const fs = require('fs');
const path = require('path');

const files = [
  {
    file: path.resolve(__dirname, '../.vscode/mds/CELEBI-BAHIS-FIRMASI.md'),
    metafor: '📚 Şirket Rehberi'
  },
  {
    file: path.resolve(__dirname, '../.vscode/organizasyon_semasi.md'),
    metafor: '📊 Organizasyon Şeması'
  },
  {
    file: path.resolve(__dirname, '../futbol/js/firsat_muhendisi.js'),
    metafor: '🧑‍💼 Fırsat Mühendisi'
  },
  {
    file: path.resolve(__dirname, '../.vscode/FIRSAT-MUHENDISI.json'),
    metafor: '📝 Fırsat Mühendisi Talimatları'
  }
];

let allOk = true;

files.forEach(({ file, metafor }) => {
  try {
    fs.accessSync(file, fs.constants.R_OK);
    console.log(`✅ ${metafor} dosyası bulundu ve okunabilir: ${file}`);
  } catch (err) {
    allOk = false;
    console.log(`❌ ${metafor} dosyası eksik veya okunamıyor: ${file}`);
  }
});

if (allOk) {
  console.log('\n🎉 Tüm departmanlar sabah toplantısına eksiksiz katıldı!');
} else {
  console.log('\n🚨 Eksik departmanlar var, CEO toplantıyı iptal etti!');
}
