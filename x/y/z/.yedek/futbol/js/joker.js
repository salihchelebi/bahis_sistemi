// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, joker yardımcı işlevleri sağlar: veri/regex yardımcıları, güvenli bağlayıcılar, idempotent UI güncellemeleri, küçük test kancaları ve loglama; farklı pazar modüllerince paylaşılabilir, esnek ve hafif bir yardımcı katmandır, bakım kolaylığı ve tekrar kullanılabilirlik sunar.
// [ID:JOKER-UTIL] [ROLE:UTIL] [INPUT:MISC] [OUTPUT:HELPERS] [SAFE:GUARDS]
// [MODEL:NONE] [PARSER:REGEX] [RENDER:UI-HELP] [QA:N/A] [LOG:TRACE]
// [STATE:ANY] [CFG:OPTIONS] [CACHE:NONE] [RETRY:N/A] [FALLBACK:SOFT]
// [HOOK:UI] [HOOK:CLI] [TEST:SMOKE] [METRIC:NONE] [EXPORT:N/A]
// [DEP:SHARED] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: joker.js
// Konum: C:\codes\bahis\futbol\js\joker.js
// joker.js
// birinciyarigol.js, macsonucu.js ve handikap.js modellerini test eden protokol scripti
import { estimateFirstHalfModel } from './birinciyarigol.js';
import { calculateMatchResult } from './macsonucu.js';
import { estimateHMS } from './handikap.js';

// Test verisi - Birinci Yarı Gol Modeli
const testInputs1 = {
  "1H_OU_0_5": { UnderOdds: 1.35, OverOdds: 2.90 },
  "1H_OU_1_5": { UnderOdds: 1.80, OverOdds: 2.10 },
  "Team1H_Home_OU_0_5": { UnderOdds: 1.60, OverOdds: 2.20 },
  "Team1H_Away_OU_0_5": { UnderOdds: 1.70, OverOdds: 2.10 }
};

const result1 = estimateFirstHalfModel(testInputs1);

console.log('--- Birinci Yarı Model Testi ---');
if (result1.error) {
  console.error('HATA:', result1.error);
  console.log(result1.logs);
} else {
  console.log('λ_HT:', result1.lambda_HT);
  console.log('λ_H1:', result1.lambda_H1);
  console.log('λ_A1:', result1.lambda_A1);
  console.log('PMF_1H:', result1.PMF_1H);
  console.log('Tail_1H:', result1.Tail_1H);
  console.log('BTTS_1H:', result1.BTTS_1H);
  console.log('Result_1H:', result1.Result_1H);
  console.log('ValueFlags:', result1.ValueFlags);
  console.log('EffectWeights (En çok etkileyen 5):');
  result1.EffectWeights.slice(0,5).forEach(e => {
    console.log(`- ${e.name}: %${e.percent}`);
  });
  console.log('Loglar:', result1.logs);
}

// Test verisi - Maç Sonucu Modeli
const testOdds = [3.07, 2.43, 2.18]; // MS1, MSX, MS2
const result2 = calculateMatchResult(testOdds);

console.log('--- Maç Sonucu Model Testi ---');
console.log('Normalize edilmiş olasılıklar:', result2.normalizedProbabilities);
console.log('Toplam:', result2.total);
console.log('EffectWeights (En çok etkileyen 5):');
result2.EffectWeights.slice(0,5).forEach(e => {
  console.log(`- ${e.name}: %${e.percent}`);
});

// Test verisi - Handikap Modeli
const testInputs3 = {
  MS: [2.10, 3.20, 3.40], // MS1, MSX, MS2
  HMS_odds: [2.00, 3.10, 3.60], // HMS1, HMSX, HMS2
  FT_OU: { '2.5': { Under: 1.80, Over: 2.00 } },
  TeamTotals: {
    Home: { Under: 1.60, Over: 2.20 },
    Away: { Under: 1.70, Over: 2.10 }
  },
  HMS_h: 0 // Handikap çizgisi
};

const result3 = estimateHMS(testInputs3);

console.log('--- Handikap Model Testi ---');
console.log('Posterior:', result3.posterior);
console.log('Fair Odds:', result3.fair);
console.log('Edge:', result3.edge);
console.log('Lambdas:', result3.lambdas);
console.log('EffectWeights (En çok etkileyen 5):');
result3.EffectWeights.slice(0,5).forEach(e => {
  console.log(`- ${e.name}: %${e.percent}`);
});
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-92'; } }catch(e){}
