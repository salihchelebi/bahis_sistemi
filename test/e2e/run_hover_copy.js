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
  const port = 8124;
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

  // inject analyze script
  const analyzeScript = require('fs').readFileSync(path.resolve(__dirname,'..','..','js','analyze_local_bind.js'),'utf8');
  await page.addScriptTag({ content: analyzeScript });

  // fill sample data and trigger analysis (same sample as existing runner)
  const sample = 'BÇS|Team A vs Team B|1.75|League1\nBYG|Team C vs Team D|2.10|League2\nbad line without enough';
  await page.fill('#src-input', sample).catch(async ()=>{
    const ta = await page.$('textarea'); if(ta) await ta.fill(sample);
  });
  try{ await page.click('button#anax, button#analyzeBtn'); }catch(e){}
  try{ await page.evaluate(()=>{ if(window.__anax_trigger) window.__anax_trigger(); }); }catch(e){}

  // wait for table rows to be attached to the DOM (more robust than visible)
  try{
    await page.waitForFunction(() => (document.querySelectorAll('#oppAggTbody tr') || []).length > 0, {}, { timeout: 5000 });
  }catch(e){ /* will try to proceed and fail below */ }
  const rows = await page.$$('#oppAggTbody tr');
  console.log('ROWS_COUNT:', rows.length);

  // debug: dump first row outerHTML and data attributes
  const firstHtml = await page.$eval('#oppAggTbody tr', tr => tr.outerHTML).catch(()=>null);
  const firstDataHtml = await page.$eval('#oppAggTbody tr', tr => tr.getAttribute('data-anax-tooltip-html')).catch(()=>null);
  const firstData = await page.$eval('#oppAggTbody tr', tr => tr.getAttribute('data-anax-tooltip')).catch(()=>null);
  console.log('FIRST_ROW_HTML_SNIPPET:', firstHtml ? firstHtml.slice(0,300) : 'NULL');
  console.log('FIRST_ROW_DATA_HTML_PRESENT:', firstDataHtml?true:false, 'LENGTH:', firstDataHtml?firstDataHtml.length:0);
  console.log('FIRST_ROW_DATA_PRESENT:', firstData?true:false, 'LENGTH:', firstData?firstData.length:0);

  // hover the first data row and assert tooltip becomes visible and contains expected snippet
  const firstRow = rows[0];
  // attempt hover; if hover fails, try moving mouse to bounding box center
  try{
    await firstRow.hover();
  }catch(e){
    try{
      const box = await firstRow.boundingBox();
      if(box) await page.mouse.move(box.x + box.width/2, box.y + box.height/2);
    }catch(_){}
  }
  // programmatic fallback: dispatch mouseover and mousemove events with client coords
  try{
    await page.evaluate(async (sel)=>{
      const tr = document.querySelector(sel);
      if(!tr) return false;
      const rect = tr.getBoundingClientRect();
      const cx = rect.left + rect.width/2; const cy = rect.top + rect.height/2;
      const over = new MouseEvent('mouseover', { bubbles: true, clientX: cx, clientY: cy });
      const move = new MouseEvent('mousemove', { bubbles: true, clientX: cx, clientY: cy });
      tr.dispatchEvent(over);
      tr.dispatchEvent(move);
      return true;
    }, '#oppAggTbody tr');
  }catch(e){}
  // wait for tooltip (attached and visible)
  let tooltipVisible = false;
  try{
    await page.waitForSelector('#anax-tooltip', { state: 'visible', timeout: 3000 }); tooltipVisible = true;
  }catch(e){ tooltipVisible = false; }
  console.log('TOOLTIP_VISIBLE:', tooltipVisible);
  const tooltipHtml = await page.$eval('#anax-tooltip', el => el.innerHTML).catch(()=>null);
  console.log('TOOLTIP_HTML_SNIPPET:', tooltipHtml ? tooltipHtml.slice(0,200) : 'NULL');

  // debug: computed style and display
  const tipStyle = await page.$eval('#anax-tooltip', el => ({ display: window.getComputedStyle(el).display, visible: !!(el.offsetWidth || el.offsetHeight) })).catch(()=>null);
  console.log('TIP_COMPUTED:', tipStyle);

  // Basic assertions
  const ok = rows.length>=1 && tooltipVisible && tooltipHtml && tooltipHtml.toLowerCase().includes('team a');
  console.log('HOVER_COPY_OK=', ok);

  await browser.close();
  server.close();
  process.exit(ok?0:3);

})();
