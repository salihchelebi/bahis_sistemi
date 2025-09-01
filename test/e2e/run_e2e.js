const path = require('path');
const { chromium } = require('playwright');

(async ()=>{
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE:', msg.type(), msg.text()));
    // start a tiny static server so page can fetch local assets via http
    const http = require('http');
    const fs2 = require('fs');
    const serveRoot = path.resolve(__dirname, '..', '..');
    const port = 8123;
    const server = http.createServer((req, res) => {
      try{
        let p = decodeURIComponent(req.url.split('?')[0]);
        if(p === '/' ) p = '/futbol/ui.html';
        const filePath = path.join(serveRoot, p);
        if(!filePath.startsWith(serveRoot)) return res.writeHead(403) && res.end('Forbidden');
        if(fs2.existsSync(filePath) && fs2.statSync(filePath).isFile()){
          const stream = fs2.createReadStream(filePath);
          res.writeHead(200);
          stream.pipe(res);
        } else {
          res.writeHead(404); res.end('Not Found');
        }
      }catch(err){ res.writeHead(500); res.end('Err'); }
    }).listen(port);
    const fileUrl = `http://localhost:${port}/futbol/ui.html`;
    console.log('Opening', fileUrl);
    await page.goto(fileUrl, { waitUntil: 'load' });
    // ensure screenshots dir
    const shotsDir = path.resolve(__dirname, 'screenshots');
    try{ require('fs').mkdirSync(shotsDir, { recursive: true }); }catch(e){}
    await page.screenshot({ path: path.join(shotsDir, 'before.png'), fullPage: true }).catch(()=>{});
  // inject analyze script if not already present
  const analyzeScript = require('fs').readFileSync(path.resolve(__dirname,'..','..','js','analyze_local_bind.js'),'utf8');
    const preHasTbody = await page.evaluate(()=>!!document.getElementById('oppAggTbody')).catch(()=>false);
    console.log('PRE_HAS_TBODY:', preHasTbody);
  await page.addScriptTag({ content: analyzeScript });
  // also inject optional anax_button_bind if exists
  try{ const btnScript = require('fs').readFileSync(path.resolve(__dirname,'..','..','js','anax_button_bind.js'),'utf8'); await page.addScriptTag({ content: btnScript }); }catch(e){}
  // ensure elements exist
  const taSelector = '#src-input, textarea[name="oranMetni"], #oranMetni, textarea';
  await page.waitForSelector(taSelector, { timeout: 3000 });
  // fill sample data
  const sample = 'BÇS|Team A vs Team B|1.75|League1\nBYG|Team C vs Team D|2.10|League2\nbad line without enough';
  await page.fill('#src-input', sample).catch(async ()=>{
    // fallback to any textarea
    const ta = await page.$('textarea'); if(ta) await ta.fill(sample);
  });
  // click analyze (button id 'anax' in ui.html) or call trigger directly
  try{
    await page.click('button#anax, button#analyzeBtn');
  }catch(e){ /* ignore */ }
  // try direct trigger if available
  try{ await page.evaluate(()=>{ if(window.__anax_trigger) window.__anax_trigger(); }); }catch(e){}
  const postHasTbody = await page.evaluate(()=>!!document.getElementById('oppAggTbody')).catch(()=>false);
  console.log('POST_HAS_TBODY:', postHasTbody);
  // debug: check if trigger exists and textarea content
  const hasTrigger = await page.evaluate(() => !!window.__anax_trigger).catch(()=>false);
  const taContent = await page.$eval('#src-input', el => el.value).catch(()=>null);
  console.log('DEBUG_HAS_TRIGGER:', hasTrigger, 'DEBUG_TA_LEN:', taContent ? taContent.length : 0);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shotsDir, 'heartbeat.png'), fullPage: false }).catch(()=>{});
  // wait for heartbeat
  let hbVisible = false;
  try{
    await page.waitForSelector('#anax-heartbeat', { state: 'visible', timeout: 3000 }); hbVisible = true;
  }catch(e){ hbVisible = false }
  console.log('HEARTBEAT_VISIBLE:', hbVisible);
  // wait for it to be removed (up to 7s)
  let hbRemoved = false;
  try{
    await page.waitForSelector('#anax-heartbeat', { state: 'detached', timeout: 7000 }); hbRemoved = true;
  }catch(e){ hbRemoved = false }
  console.log('HEARTBEAT_REMOVED:', hbRemoved);
  // read table rows and QA counters
  const rows = await page.$$eval('#oppAggTbody tr', trs => trs.length).catch(()=>0);
  const passed = await page.$eval('#qa-passed', el => el.textContent).catch(()=>null);
  const failed = await page.$eval('#qa-failed', el => el.textContent).catch(()=>null);
  // debug dump
  const tbHtml = await page.$eval('#oppAggTbody', el => el.innerHTML).catch(()=>null);
  const reportHtml = await page.$eval('#qaReport', el => el.innerHTML).catch(()=>null);
  console.log('DEBUG_TBODY_HTML_SNIPPET:', tbHtml ? tbHtml.slice(0,200) : 'NULL');
  console.log('DEBUG_REPORT_HTML_SNIPPET:', reportHtml ? reportHtml.slice(0,200) : 'NULL');
  console.log('ROWS:', rows, 'PASSED:', passed, 'FAILED:', failed);
  await page.screenshot({ path: path.join(shotsDir, 'after.png'), fullPage: true }).catch(()=>{});
  await browser.close();
    server.close();
  // simple exit code logic
  const ok = hbVisible && hbRemoved && rows>=1;
  console.log('E2E_RESULT_OK=', ok);
  process.exit(ok?0:2);
})();
