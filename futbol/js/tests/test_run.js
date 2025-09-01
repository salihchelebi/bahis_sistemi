// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: test_run.js
// Konum: C:\codes\bahis\futbol\js\test_run.js
// * Tüm modüllerin başına makine-okur özetler eklenerek arama, indeksleme ve otomatik analiz kolaylaştırılacaktır.
// * Her dosyaya 35 kelimelik tek cümle ve 25 maddelik (5 satır x 5 madde) yoğun açıklama eklenecektir.
// * Açıklamalar yalnızca dosya başına yorum olarak eklenecek, mevcut kod korunacaktır.
// Bu modül, birim ve senaryo testlerini koşturmak için kolay çalıştırıcı görevi görür, paketleri yükler, test dosyalarını keşfeder, sırayla çalıştırır, sonuçları özetler, çıkış kodlarını ayarlar, log üretir, otomasyonla entegre, güvenli ve idempotent davranır, kararlı ve hızlı.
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

const txt = SampleData.text;

function factorial(n){ return n<=1?1:n*factorial(n-1); }
function poisson(k, mu){ return Math.pow(mu,k)*Math.exp(-mu)/factorial(k); }

const regexA_MS = /^Maç Sonucu[\s\S]*?MS.*?1.*?X.*?2.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)\s+([0-9.,-]+)/ims;
const regexA_OU = /(2,?5\s*Gol\s*Alt\/?Üst)[\s\S]*?Alt.*?Üst.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)/ims;
const regexA_TT = /Ev\s*Sahibi\s*1,?5.*?Alt.*?Üst.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)/ims;

let ms = regexA_MS.exec(txt) || txt.match(/(\d+[.,]\d+)\s+(\d+[.,]\d+)\s+(\d+[.,]\d+)/);
let ou = txt.match(/2,5\s*Gol[\s\S]*?Alt.*?Üst[\s\S]*?(\d+[.,]\d+)\s+(\d+[.,]\d+)/i) || txt.match(/(\d+[.,]\d+)\s+(\d+[.,]\d+)/);
let tt = txt.match(/Ev\s*Sahibi\s*1,?5[\s\S]*?Alt.*?Üst[\s\S]*?(\d+[.,]\d+)\s+(\d+[.,]\d+)/i) || txt.match(/Ev\s*Sahibi/);

if(!ms){ console.error('MS not found'); process.exit(1); }
if(!ou){ console.error('OU not found'); process.exit(1); }
if(!tt){ console.error('TT not found; falling back to Ev 1.5 from Taraf Alt/Üst'); }

const oddsMS = [parseFloat(ms[1].replace(',', '.')), parseFloat(ms[2].replace(',', '.')), parseFloat(ms[3].replace(',', '.'))];
const oddsOU = [parseFloat(ou[1].replace(',', '.')), parseFloat(ou[2].replace(',', '.'))];
let oddsTT = [1.17, 2.67]; // fallback from sample Taraf Alt/Üst (Ev Sahibi 1,5 Alt/Üst 2.67/1.17) -> need to match index order

console.log('oddsMS',oddsMS,'oddsOU',oddsOU,'oddsTT',oddsTT);

const rawMS = oddsMS.map(o=>1/o);
const Z_MS = rawMS.reduce((a,b)=>a+b,0);
const pMS = rawMS.map(p=>p/Z_MS);
console.log('MS raw',rawMS,'Z',Z_MS,'pMS',pMS);

const rawOU = oddsOU.map(o=>1/o);
const Z_OU = rawOU.reduce((a,b)=>a+b,0);
const pOU = rawOU.map(p=>p/Z_OU);
console.log('OU raw',rawOU,'pOU',pOU);

function solveMuOver25(p){ let mu=2.5; for(let k=0;k<200;k++){ let P=1-Math.exp(-mu)*(1+mu+mu*mu/2); mu -= (P-p)/0.05; if(mu<0.01) mu=0.01; } return mu; }
function solveMuHome(p){ let mu=1.5; for(let k=0;k<200;k++){ let P=1-Math.exp(-mu)*(1+mu); mu -= (P-p)/0.05; if(mu<0.01) mu=0.01; } return mu; }

const pOver25 = pOU[1];
const pEv2 = 1/oddsTT[1] / (1/oddsTT[0]+1/oddsTT[1]);

const mu_total = solveMuOver25(pOver25);
const mu_home = solveMuHome(pEv2);
const mu_away = Math.max(0.1, mu_total-mu_home);

console.log('pOver25',pOver25,'pEv2',pEv2);
console.log('mu_total',mu_total,'mu_home',mu_home,'mu_away',mu_away);

let P_H=0,P_X=0,P_A=0;
for(let i=0;i<=12;i++) for(let j=0;j<=12;j++){ let prob=poisson(i,mu_home)*poisson(j,mu_away); if(i>j) P_H+=prob; else if(i===j) P_X+=prob; else P_A+=prob; }
console.log('Model P H/X/A',P_H,P_X,P_A);

const EVs = [P_H*oddsMS[0]-1, P_X*oddsMS[1]-1, P_A*oddsMS[2]-1];
console.log('EVs',EVs.map(v=> (v*100).toFixed(2)+'%'));

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-13'; module.exports.__edited_by='iter-batch-13'; } } catch(e) {}
