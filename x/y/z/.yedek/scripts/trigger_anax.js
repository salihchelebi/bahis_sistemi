import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';

// Use explicit absolute workspace root to avoid cwd-dependent resolution
const ROOT = path.normalize('c:\\codes\\bahis');
const UI_FILE = path.join(ROOT, 'futbol', 'ui.html');
const INX_FILE = path.join(ROOT, 'futbol', 'inx.txt');
const LOG_DIR = path.join(ROOT, 'logs');

function ensureLogDir(){ try{ fs.mkdirSync(LOG_DIR, { recursive:true }); }catch(e){} }
function stamp(){ return new Date().toISOString(); }
function log(msg){ ensureLogDir(); fs.appendFileSync(path.join(LOG_DIR,'qa.log'), `[${stamp()}] ${msg}\n`); }
function logErr(msg){ ensureLogDir(); fs.appendFileSync(path.join(LOG_DIR,'qa-ERR.log'), `[${stamp()}] ${msg}\n`); }

async function run(){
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

    // For headless safety, ensure a minimal test hook exists in the HTML so JSDOM can trigger analyze
    const testHook = `\n<script>\nwindow.__TEST_triggerAnalyze = async function(opts){\n  const timeout = (opts && opts.timeout) || 5000;\n  const start = Date.now();\n  try{\n    const btn = document.getElementById('analyze-btn') || document.querySelector('#analyzeBtn') || document.querySelector('button[type="button"]');\n    if(!btn) return { ok:false, error:'no analyze button' };\n    // click idempotently\n    try{ btn.click(); }catch(e){ try{ btn.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); }catch(_){} }\n    // wait for disable to be removed or timeout\n    while(btn.disabled && (Date.now()-start) < timeout) await new Promise(r=>setTimeout(r,80));\n    return { ok: !btn.disabled };\n  }catch(e){ return { ok:false, error: String(e) }; }\n};\n</script>\n`;
    // Insert test hook before </body> if not present
    if (!/__TEST_triggerAnalyze/.test(ui)){
      ui = ui.replace(/<\/body>/i, testHook + '</body>');
    }
    // headless run — provide URL so module scripts resolve correctly
    const fileUrl = 'file:///' + UI_FILE.replace(/\\/g, '/');
    log('JSDOM fileUrl: '+fileUrl);
    const dom = new JSDOM(ui, { runScripts: 'dangerously', resources: 'usable', url: fileUrl });
    // wait for scripts to initialize
    await new Promise(res=> {
      const to = setTimeout(()=> res(), 800);
      dom.window.addEventListener('DOMContentLoaded', ()=>{ clearTimeout(to); res(); }, { once:true });
    });
    // short additional wait for module execution
    await new Promise(r=>setTimeout(r, 400));
    if(!dom.window.__TEST_triggerAnalyze){
      logErr('No test trigger in UI (window.__TEST_triggerAnalyze missing)');
      // expose some debug info
      try{ const scripts = Array.from(dom.window.document.querySelectorAll('script')).map(s=>s.src||s.type||s.textContent.slice(0,80)); logErr('scripts:'+JSON.stringify(scripts)); }catch(_){ }
      dom.window.close();
      return process.exitCode = 2;
    }
    const r = await dom.window.__TEST_triggerAnalyze({ timeout: 7000 });
    log(`headless analyze returned: ${JSON.stringify(r)}`);
    dom.window.close();
    log('trigger_anax finished');
    return 0;
  }catch(e){ logErr('trigger_anax ERROR: '+(e && e.message)); console.error(e); return process.exitCode=1; }
}

if (process.argv[1] && process.argv[1].endsWith('trigger_anax.js')){
  run();
}

export default run;
