// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: test_full_pipeline.js
// Konum: C:\codes\bahis\futbol\js\test_full_pipeline.js
// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, tam uçtan uca test hattını çalıştırır, veri hazırlama ve parse aşamalarını yürütür, modelleme ile render adımlarını doğrular, log ve rapor üretir, hatalara karşı stratejik tekrarlar uygular, idempotent sonuç verir, otomasyonla bütünleşik raporlar üretir.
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

import { SampleData } from './sampleData.js';
import {
  parseAllMarkets, calculateImplied, removeVig, solveMuTotal, solveMuHome, solveMuAway,
  calculateMSModel, calculateEV, calculateFairOdds, computeSignals, generateCards
} from './eFootball.js';

const logger = (...args) => console.log('[FULL]', ...args);

const markets = parseAllMarkets(SampleData.text, msg => logger(msg));

const impliedMS = calculateImplied(markets.ms.odds, logger);
const vigMS = removeVig(impliedMS.raw, logger);

const impliedOU = calculateImplied(markets.ou.odds, logger);
const vigOU = removeVig(impliedOU.raw, logger);

const impliedTT = calculateImplied(markets.tt.odds, logger);
const vigTT = removeVig(impliedTT.raw, logger);

const pOver25 = vigOU.p_vigfree[1];
const pEv2 = vigTT.p_vigfree[1];

const mu_total = solveMuTotal(pOver25, logger);
const mu_home = solveMuHome(pEv2, logger);
const mu_away = solveMuAway(mu_total, mu_home, logger);

const model = calculateMSModel(mu_home, mu_away, logger);
const EVs = calculateEV([model.P_H, model.P_X, model.P_A], markets.ms.odds, logger);
const fairs = calculateFairOdds([model.P_H, model.P_X, model.P_A], logger);

const signals = computeSignals(pOver25, mu_home, logger);
const cards = generateCards(EVs, [model.P_H, model.P_X, model.P_A], signals, logger);

logger('Rendered cards (html snippets):');
cards.forEach((c,i) => { logger(`CARD ${i+1} TYPE=${c.type}`); logger(c.html); });

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_minor = (module.exports.__iter_minor||0) + 1; module.exports.__tag='iter-2025-08-31-14'; } }catch(e){}
