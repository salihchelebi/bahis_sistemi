// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, kökte basit bir çalıştırıcı olarak futbol/js/regex_test.js betiğini ESM import ile çağırır; okuma, indeksleme ve otomatik analiz akışını tetikler, hataları yakalayıp süreç kodunu sıfırdan değiştirmeden test amaçlı çalıştırmayı kolaylaştırır. idempotent, güvenli, hızlı, izlenebilir, standart
// [ID:REGEX-RUNNER] [ROLE:RUNNER] [INPUT:PATH] [OUTPUT:EXITCODE] [SAFE:GUARDS]
// [MODEL:N/A] [PARSER:N/A] [RENDER:N/A] [QA:SMOKE] [LOG:STDERR]
// [STATE:CLI] [CFG:ESM] [CACHE:NONE] [RETRY:NONE] [FALLBACK:NONE]
// [HOOK:UI:N] [HOOK:CLI:Y] [TEST:SMOKE] [METRIC:TIME] [EXPORT:N/A]
// [DEP:JS] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Kökte kolay çalıştırıcı: futbol/js/regex_test.js'i çağırır
import('./futbol/js/regex_test.js').catch(e=>{
  console.error('[regex_test runner] Hata:', e);
  process.exitCode = 1;
});
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-04:45'; module.exports.__edited_by='iter-batch-32'; } } catch(e) {}
