/**
Ana Başlık (40 cümle)
Testekekibi.js bu sistemin gizli kahramanıdır çünkü her aşamanın sonunda yapılan işleri inceleyerek hataları tespit eder ve gerekli düzeltmeleri sağlar. Bu ekip 25 kişiden oluşur ve her biri farklı uzmanlıklara sahiptir. Bazıları veritabanı uzmanıdır, bazıları regex testçisidir, bazıları kullanıcı deneyimi testçisidir. Hepsi bir araya gelerek sistemin hatasız çalışmasını garanti eder. Testekekibi.js aslında bir yazılım dosyası olsa da metaforik olarak bir kalite kontrol departmanı gibidir. Üretim bandında her ürün nasıl kalite kontrolünden geçiyorsa, bu sistemde de her veri test ekibinden geçmeden halka açılmaz. Testekekibi.js özellikle inx alanına enjekte edilen verilerin doğruluğunu kontrol eder. Bahx dosyasından gelen veriler doğru mu? Eğer değilse sdx veya sampleData devreye giriyor mu? Aynı veriler tekrar mı gösteriliyor? Bunların hepsi test ekibinin kontrol alanına girer. Ayrıca anax butonunun varlığını ve işlevselliğini kontrol ederler. Çünkü anax çalışmazsa tüm analiz süreci çöker. Regex kontrolleri yapılabiliyor mu? eFootball.js verileri yakalayabiliyor mu? parseMod.js verileri doğru şekilde parçalayabiliyor mu? orchestrator.js süreci yönetebiliyor mu? Tüm bunlar test ekibinin sorumluluğundadır. Test ekibi aynı zamanda Türkçe Öğretmeni’nin açıklamalarını da kontrol eder. Kullanıcı gerçekten anlayabiliyor mu? Tooltipler düzgün çalışıyor mu? Eğer kullanıcı deneyiminde sorun varsa, test ekibi rapor hazırlar. CEO’ya bu rapor sunulur. CEO.js bu raporları değerlendirir ve onay vermezse sistem ilerlemez. Bu yüzden test ekibi sistemin omurgasıdır. Onlar olmazsa sistem güvenilirliğini kaybeder. Test ekibinin her üyesi farklı senaryoları test eder. Örneğin bazıları mobil cihazlarda deneme yapar, bazıları masaüstünde, bazıları çok kötü bağlantılarda. Böylece sistemin her koşulda çalışması garanti altına alınır. Testekekibi.js ayrıca performans ölçümleri yapar. Yani sadece doğruluk değil hız da test edilir. Eğer bir işlem çok uzun sürüyorsa bu raporlanır. Sistem her 4 aşamadan sonra bu ekibe uğrar. Ekip testleri çalıştırır, hataları bulursa düzeltme ister. Hatalar düzeltildikten sonra tekrar test yapılır. Ta ki her şey kusursuz olana kadar. Bu sayede halka çıkan her veri güvenilirdir. Test ekibinin görevi sadece sorun bulmak değil, aynı zamanda öneriler sunmaktır. Eğer daha iyi bir yöntem varsa CEO’ya rapor ederler. CEO da bu önerileri değerlendirdikten sonra sisteme uygular. Böylece sistem sadece hatasız değil, aynı zamanda sürekli gelişen bir yapı haline gelir. Testekekibi.js aslında bir sigortadır. Sistem ne kadar büyük olursa olsun, her adımın sonunda bu ekibin kontrolü olduğunda güven hep yüksektir. Onlar olmazsa sistem çöker. Bu yüzden test ekibi şirketin göz bebeğidir.
*/

// 15 Maddelik Talimatlar (her biri ~25 kelime)
const TALIMATLAR15 = [
  'Her 4 aşamadan sonra otomatik testleri başlat, tüm işlemleri incele, doğru çalışıp çalışmadığını kontrol et, hatalı sonuç varsa raporla ve ardından düzeltme sonrası yeniden test et.',
  'inx alanına enjekte edilen verileri denetle, bahx, sdx veya sampleData’dan gelen tekrarları engelle, aynı kaynak metnini yalnızca bir kez göster, önceliği kullanıcı girdisine ver.',
  'Anax butonunun varlık ve işlevselliğini test et, kullanıcı tıklamasında tüm iş akışını tetiklediğini doğrula, orchestrator ve regex yolları çalışmazsa hatayı açıkça kaydet.',
  'eFootball.js regex işlemlerini çalıştır, gerçek örneklerle verileri yakalayıp yakalayamadığını test et, başarısız durum oluşursa ayrıntılı rapor hazırla ve düzeltme talep et.',
  'parseMod.js ayrıştırmasını denetle, çıktının alanlara doğru dağıtıldığını doğrula, anlamsız veya kayıp alan tespit edilirse hatayı sınıflandırıp raporla ve çözüme eşlik et.',
  'orchestrator.js süreci uçtan uca yönetiyor mu kontrol et, adımların doğru sıralandığını ve accepted sonuçlarının üretildiğini doğrula, kaos sezilirse süreci güvenli biçimde durdur.',
  'turkceci.js açıklamalarını test et, kullanıcıların anlamasını ölç, tooltip ve yardım metinlerinin çalıştığını doğrula, anlaşılırlık düşükse revizyon önerileri üret ve bildir.',
  'CEO.js onay mekanizmasını dene, onaysız bilginin halka açılmadığını doğrula, herhangi bir ihlal algılanırsa acil durum raporu üret ve yayılımı engelle.',
  'Kullanıcı deneyimini mobil, tablet ve masaüstünde test et, farklı ekran boyutları ve yönelimlerde davranışı ölç, kritik bozulmaları tekrarlanabilir senaryolarla raporla.',
  'Performans testleri yap, veri yükleme ve render sürelerini ölç, yavaşlık eşikleri aşılırsa profil çıkart, darboğazları işaretle ve optimizasyon önerileri sun.',
  'Veri bütünlüğünü kontrol et, her adımda kayıp veya bozuk veri olup olmadığını tespit et, tutarsızlıkları kaynakla ilişkilendirip ayrıntılı raporla.',
  'Filtre ve sıralama fonksiyonlarını test et, beklenen sonuçları verdiğini örnek veriyle doğrula, tutarsız sıralama veya filtre hatalarını ayrıntılı kanıtla raporla.',
  'İndirme (CSV/TSV) butonlarını test et, indirilen dosyalarda başlıklar ve satır sayısını doğrula, kayıp satır veya bozuk sütun tespit edilirse rapor oluştur.',
  'Tüm test sonuçlarını kronolojik log dosyalarına kaydet, zaman damgası ve sonuç durumlarını yaz, geriye dönük denetimler için raporları arşivle.',
  'Tarafsızlık ilkesine uy, veriyi manipüle etme, yalnızca doğruluk ve kaliteyi ölç, güvenilirliği artırmak için şeffaf ve tekrarlanabilir testler yürüt.'
];

// 25 kişilik ekip şablonu (roller)
const EKIP25 = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  name: `QA-${String(i + 1).padStart(2, '0')}`,
  role: [
    'regex', 'ux', 'perf', 'data', 'orchestrator',
    'parser', 'export', 'security', 'a11y', 'mobile',
    'desktop', 'network', 'storage', 'render', 'lint',
    'doc', 'report', 'i18n', 'qa-lead', 'triage',
    'tooling', 'setup', 'ops', 'review', 'owner'
  ][i]
}));

// Basit UI kontrol seti (uix’te temel imzalar)
import path from 'path';
import fs from 'fs';

const ROOT = 'c:\\codes\\bahis';
const UI = path.join(ROOT, 'futbol', 'ui.html');
const LOG_DIR = path.join(ROOT, 'logs');

function ensureDir(p){ try{ fs.mkdirSync(p, { recursive:true }); }catch{} }
function stamp(){ return new Date().toISOString(); }

function logLine(file, msg){
  try{
    ensureDir(LOG_DIR);
    fs.appendFileSync(path.join(LOG_DIR, file), `[${stamp()}] ${msg}\n`);
  }catch(e){ console.error(`log fail: ${e.message}`); }
}

function checkUI(){
  const content = fs.readFileSync(UI, 'utf8');
  const checks = [
    /id="inx"/,
    /id="anax"/,
    /id="tabx"/,
    /id="filx"/,
  ];
  const missing = checks.filter(rx => !rx.test(content));
  if(missing.length > 0){
    logLine('qa-ERR.log', `UI check failed. Missing: ${missing.map(rx=>rx.source).join(', ')}`);
    return false;
  }
  logLine('qa.log', 'UI check passed.');
  return true;
}

// --- Data injection helpers (bahx -> inx simulated) ---
function loadBahxToInx(){
  // canonicalized location for extracted betting data
  const BAHX = path.join('c:', 'codes', 'bahis', 'futbol', 'txt', 'xx-bahis-oranlari.txt');
  try{
    if (fs.existsSync(BAHX)){
      const txt = fs.readFileSync(BAHX, 'utf8');
      // write to futbol/ui.html's src-input textarea placeholder area: emulate by writing to a temp inx file
      const INX_FILE = path.join('c:', 'codes', 'bahis', 'futbol', 'inx.txt');
      fs.writeFileSync(INX_FILE, txt, 'utf8');
      logLine('qa.log', 'Bahx loaded into INX emulation');
      return true;
    }
    logLine('qa.log', 'Bahx not found');
    return false;
  }catch(e){ logLine('qa-ERR.log', 'Bahx load error: '+e.message); return false; }
}

async function tryFallbacks(){
  // If bahx missing, run sd.js; if sd yields no fixtures, run sampleData.js
  const ok = loadBahxToInx();
  if (ok) return 'bahx';

  logLine('qa.log', 'Attempting Sdx fallback');
  try{
    const sd = await import(pathToFileURL(path.join(ROOT, 'futbol', 'js', 'sd.js')).href);
    if (sd && sd.SampleData && sd.SampleData.text){
      const INX_FILE = path.join('c:', 'codes', 'bahis', 'futbol', 'inx.txt');
      fs.writeFileSync(INX_FILE, sd.SampleData.text, 'utf8');
      logLine('qa.log', 'Sdx loaded into INX emulation');
      return 'sdx';
    }
  }catch(e){ logLine('qa-ERR.log', 'Sdx import error: '+e.message); }

  logLine('qa.log', 'Attempting sampleData fallback');
  try{
    const samp = await import(pathToFileURL(path.join(ROOT, 'futbol', 'js', 'sampleData.js')).href);
    if (samp && samp.SampleData && samp.SampleData.text){
      const INX_FILE = path.join('c:', 'codes', 'bahis', 'futbol', 'inx.txt');
      fs.writeFileSync(INX_FILE, samp.SampleData.text, 'utf8');
      logLine('qa.log', 'sampleData loaded into INX emulation');
      return 'sampleData';
    }
  }catch(e){ logLine('qa-ERR.log', 'sampleData import error: '+e.message); }

  return 'none';
}

import { pathToFileURL } from 'url';
// optional headless DOM test using jsdom
let _haveJsdom = false;
try{
  // defer require to runtime; if not installed this will throw
  const { JSDOM } = await import('jsdom').then(m=>m).catch(()=>({}));
  if (JSDOM) _haveJsdom = true;
}catch(e){ /* no jsdom available */ }

async function runSequence(){
  ensureDir(LOG_DIR);
  logLine('qa.log', 'runSequence start');
  const provider = await tryFallbacks();
  logLine('qa.log', `runSequence provider: ${provider}`);
  // explicit marker for easy grep
  logLine('qa.log', `SEQ_PROVIDER: ${provider}`);
  // write INX into UI file textarea so UI reflects injected data (emulation)
  try{
    const INX_FILE = path.join('c:', 'codes', 'bahis', 'futbol', 'inx.txt');
    const UI_FILE = path.join('c:', 'codes', 'bahis', 'futbol', 'ui.html');
    if (fs.existsSync(INX_FILE) && fs.existsSync(UI_FILE)){
      let ui = fs.readFileSync(UI_FILE, 'utf8');
      const inxText = fs.readFileSync(INX_FILE, 'utf8');
      // replace textarea content between <textarea id="src-input" ...>...</textarea>
      ui = ui.replace(/(<textarea[^>]*id=["']src-input["'][^>]*>)([\s\S]*?)(<\/(?:textarea)\>)/i, function(_, open, old, close){
        return open + inxText.replace(/</g,'&lt;') + close;
      });
      fs.writeFileSync(UI_FILE, ui, 'utf8');
      logLine('qa.log', 'UI file src-input updated from INX');
    }
  }catch(e){ logLine('qa-ERR.log','UI inject error:'+e.message); }
  const uiOk = checkUI();
  // If jsdom is available, run a headless analyze invocation using the injected UI file
  let headlessAnalyzeOk = false;
  if (_haveJsdom){
    try{
      const { JSDOM } = await import('jsdom');
      const html = fs.readFileSync(UI_FILE, 'utf8');
      const dom = new JSDOM(html, { runScripts: 'dangerously', resources: 'usable' });
      // wait for DOMContentLoaded
      await new Promise(res=> dom.window.addEventListener('DOMContentLoaded', ()=> res(), { once:true }));
      // expose minimal fetch implementation for loadInputChain if needed
      if (!dom.window.fetch) dom.window.fetch = async ()=> ({ ok:false, text: async ()=>'' });
      // wait briefly for scripts to initialize
      await new Promise(r=>setTimeout(r,250));
      if (typeof dom.window.__TEST_triggerAnalyze === 'function'){
        const r = await dom.window.__TEST_triggerAnalyze({ timeout: 3000 });
        headlessAnalyzeOk = !!(r && r.ok);
      }
      dom.window.close();
    }catch(e){ logLine('qa-ERR.log','headless analyze error:'+e.message); }
  }
  logLine('qa.log', `UI check result: ${uiOk}`);
  logLine('qa.log', `Headless analyze result: ${headlessAnalyzeOk}`);
  logLine('qa.log', 'runSequence finished');
  try{
    fs.writeFileSync(path.join(LOG_DIR,'last_sequence.json'), JSON.stringify({ provider, uiOk, ts: new Date().toISOString() }, null, 2), 'utf8');
  }catch(e){ logLine('qa-ERR.log','last_sequence write error:'+e.message); }
  return { provider, uiOk };
}

if (import.meta.url.startsWith('file:') && process.argv[1] === new URL(import.meta.url).pathname) {
    (async function(){
      ensureDir(LOG_DIR);
      logLine('qa.log', 'QA Suite Started');
      try{
        const res = await runSequence();
        logLine('qa.log', `Sequence result: provider=${res.provider} uiOk=${res.uiOk}`);
        console.log('testekekibi quick UI check ->', res.uiOk ? 'OK' : 'MISSING');
      }catch(e){
        logLine('qa-ERR.log', 'runSequence exception: '+(e.message||e));
        console.error(e);
      }
      logLine('qa.log', 'QA Suite Finished');
    })();
}


export {
  checkUI,
  TALIMATLAR15,
  EKIP25
};

// CommonJS compatibility + CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { checkUI, TALIMATLAR15, EKIP25 }); } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('testekekibi.js')){
  (async function(){
    try{
      const res = await runSequence();
      console.log('testekekibi quick UI check ->', res.uiOk ? 'OK' : 'MISSING');
    }catch(e){
      logLine('qa-ERR.log','CLI runSequence exception:'+ (e && e.message? e.message: String(e)) );
      console.error('testekekibi quick UI check -> ERROR');
    }
  })();
}

// Consolidated debug marker (idempotent)
try {
  if (typeof module !== 'undefined' && module.exports) {
    Object.assign(module.exports, module.exports || {}, {
      __file: 'c:\\codes\\bahis\\futbol\\js\\testekekibi.js',
      __copilot_marker: true,
      __copilot_iter: (module.exports.__copilot_iter || 0) + 1,
      __iter_now: 'iter-2025-08-31-20:55',
      __last_iter: (module.exports.__last_iter || '2025-08-31-15'),
      __edited_by: 'iter-batch-merged'
    });
  }
} catch (e) { /* ignore */ }
