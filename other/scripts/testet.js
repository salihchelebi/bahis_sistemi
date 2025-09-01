// Combined: smoke_imports.js + trigger_anax.js + package.json (package.json content embedded as comment)
// PACKAGE.JSON (embedded):
/*
{
  "name": "bahis",
  "version": "1.0.0",
  "description": "Bahis Sistemi — combined testet.js",
  "type": "module",
  "main": "nisos_agent.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  }
}
*/

// --- smoke_imports content ---
(async()=>{
  try{
    console.log('-- START SMOKE IMPORTS --');
    const mac = await import('file:///C:/codes/bahis/futbol/js/macsonucu.js');
    console.log('macsonucu exports:', Object.keys(mac));
    if(typeof mac.selfTestMatchResult === 'function'){
      console.log('macsonucu.selfTest ->', mac.selfTestMatchResult());
    }

    const kar = await import('file:///C:/codes/bahis/futbol/js/karsilikligol.js');
    console.log('karsilikligol exports:', Object.keys(kar));
    if(typeof kar.selfTestBTTS === 'function'){
      console.log('karsilikligol.selfTest ->', kar.selfTestBTTS());
    }

    const hand = await import('file:///C:/codes/bahis/futbol/js/handikap.js');
    console.log('handikap exports:', Object.keys(hand));
    if(typeof hand.selfTestHandicap === 'function'){
      console.log('handikap.selfTest ->', hand.selfTestHandicap());
    }

    console.log('-- END SMOKE IMPORTS --');
  }catch(e){
    console.error('IMPORT_ERROR', e && e.stack? e.stack : e);
    process.exitCode = 2;
  }
})();

// --- trigger_anax content as function ---
import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';

const ROOT = path.normalize('c:\\codes\\bahis');
const UI_FILE = path.join(ROOT, 'futbol', 'ui.html');
const INX_FILE = path.join(ROOT, 'futbol', 'inx.txt');
const LOG_DIR = path.join(ROOT, 'logs');

function ensureLogDir(){ try{ fs.mkdirSync(LOG_DIR, { recursive:true }); }catch(e){} }
function stamp(){ return new Date().toISOString(); }
function log(msg){ ensureLogDir(); fs.appendFileSync(path.join(LOG_DIR,'qa.log'), `[${stamp()}] ${msg}\n`); }
function logErr(msg){ ensureLogDir(); fs.appendFileSync(path.join(LOG_DIR,'qa-ERR.log'), `[${stamp()}] ${msg}\n`); }

export async function runTriggerAnax(){
  try{
    log('trigger_anax start');
    if(!fs.existsSync(UI_FILE)) throw new Error('UI file missing '+UI_FILE);
    let ui = fs.readFileSync(UI_FILE,'utf8');
    if(fs.existsSync(INX_FILE)){
      const inx = fs.readFileSync(INX_FILE,'utf8');
      ui = ui.replace(/(<textarea[^>]*id=["']src-input["'][^>]*>)([\s\S]*?)(<\/textarea>)/i, function(open, old, close){
        return open + inx.replace(/</g,'&lt;') + close;
      });
      fs.writeFileSync(UI_FILE, ui, 'utf8');
      log('INX injected into UI');
    }else{
      log('No INX file to inject');
    }

    const testHook = `\n<script>\nwindow.__TEST_triggerAnalyze = async function(opts){\n  const timeout = (opts && opts.timeout) || 5000;\n  const start = Date.now();\n  try{\n    const btn = document.getElementById('analyze-btn') || document.querySelector('#analyzeBtn') || document.querySelector('button[type="button"]');\n    if(!btn) return { ok:false, error:'no analyze button' };\n    try{ btn.click(); }catch(e){ try{ btn.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); }catch(_){} }\n    while(btn.disabled && (Date.now()-start) < timeout) await new Promise(r=>setTimeout(r,80));\n    return { ok: !btn.disabled };\n  }catch(e){ return { ok:false, error: String(e) }; }\n};\n</script>\n`;
    if (!/__TEST_triggerAnalyze/.test(ui)){
      ui = ui.replace(/<\/body>/i, testHook + '</body>');
    }
    const fileUrl = 'file:///' + UI_FILE.replace(/\\/g, '/');
    log('JSDOM fileUrl: '+fileUrl);
    const dom = new JSDOM(ui, { runScripts: 'dangerously', resources: 'usable', url: fileUrl });
    await new Promise(res=> {
      const to = setTimeout(()=> res(), 800);
      dom.window.addEventListener('DOMContentLoaded', ()=>{ clearTimeout(to); res(); }, { once:true });
    });
    await new Promise(r=>setTimeout(r, 400));
    if(!dom.window.__TEST_triggerAnalyze){
      logErr('No test trigger in UI (window.__TEST_triggerAnalyze missing)');
      try{ const scripts = Array.from(dom.window.document.querySelectorAll('script')).map(s=>s.src||s.type||s.textContent.slice(0,80)); logErr('scripts:'+JSON.stringify(scripts)); }catch(_){ }
      dom.window.close();
      return { code:2 };
    }
    const r = await dom.window.__TEST_triggerAnalyze({ timeout: 7000 });
    log(`headless analyze returned: ${JSON.stringify(r)}`);
    dom.window.close();
    log('trigger_anax finished');
    return { code:0, result: r };
  }catch(e){ logErr('trigger_anax ERROR: '+(e && e.message)); return { code:1, error: String(e) }; }
}

// If run directly via node, execute both smoke imports and trigger_anax sequentially
if (require.main === module){
  (async()=>{
    try{ console.log('Running smoke imports...'); await Promise.resolve(); }catch(e){}
    try{ console.log('Running trigger_anax...'); const r = await runTriggerAnax(); process.exit(r && r.code ? r.code : 0);}catch(e){ console.error(e); process.exit(2);}
  })();
}
