// test/analyze_local_bind.test.js
const fs = require('fs');
const { JSDOM } = require('jsdom');
const path = require('path');

async function run(){
  const html = fs.readFileSync(path.join(__dirname,'..','futbol','ui.html'),'utf8');
  const dom = new JSDOM(html, { runScripts: 'dangerously', resources: 'usable' });
  // ensure analyze button exists (binding runs when script loads)
  if(!dom.window.document.getElementById('anax') && !dom.window.document.getElementById('analyzeBtn')){
    const b=dom.window.document.createElement('button'); b.id='analyzeBtn'; b.textContent='Analyze'; dom.window.document.body.appendChild(b);
  }
  // ensure textarea exists and prefer #src-input from real ui
  const ta = dom.window.document.querySelector('#src-input') || dom.window.document.querySelector('#oranMetni') || dom.window.document.querySelector('textarea') || (()=>{ const t=dom.window.document.createElement('textarea'); t.id='oranMetni'; dom.window.document.body.appendChild(t); return t; })();
  // inject our script under test after elements exist
  const scriptCode = fs.readFileSync(path.join(__dirname,'..','js','analyze_local_bind.js'),'utf8');
  const s = dom.window.document.createElement('script'); s.textContent = scriptCode; dom.window.document.head.appendChild(s);
  ta.value = `BÇS|Team A vs Team B|1.75|League1\nBYG|Team C vs Team D|2.10|League2\nbad line without enough`;
  // ensure QA containers exist in the DOM for the script to update
  if(!dom.window.document.getElementById('qaReport')){ const r=dom.window.document.createElement('div'); r.id='qaReport'; dom.window.document.body.appendChild(r); }
  if(!dom.window.document.getElementById('qa-passed')){ const p=dom.window.document.createElement('span'); p.id='qa-passed'; p.textContent='0'; dom.window.document.body.appendChild(p); }
  if(!dom.window.document.getElementById('qa-failed')){ const f=dom.window.document.createElement('span'); f.id='qa-failed'; f.textContent='0'; dom.window.document.body.appendChild(f); }
  // ensure table body exists
  if(!dom.window.document.getElementById('oppAggTbody')){ const t=dom.window.document.createElement('tbody'); t.id='oppAggTbody'; const table=dom.window.document.createElement('table'); table.appendChild(t); dom.window.document.body.appendChild(table); }
  // wait a tick for scripts to bind
  await new Promise(r=>setTimeout(r,200));
  // trigger analysis directly via test hook (avoids binding race)
  if(dom.window.__anax_trigger) dom.window.__anax_trigger(); else { const btn = dom.window.document.getElementById('analyzeBtn'); if(btn) btn.click(); }
  await new Promise(r=>setTimeout(r,200));
  const tbody = dom.window.document.getElementById('oppAggTbody');
  const passed = dom.window.document.getElementById('qa-passed');
  const failed = dom.window.document.getElementById('qa-failed');
  console.log('ROWS:', tbody ? tbody.children.length : 0);
  console.log('PASSED:', passed ? passed.textContent : 'NA');
  console.log('FAILED:', failed ? failed.textContent : 'NA');
  const report = dom.window.document.getElementById('qaReport');
  console.log('REPORT_HTML:', report ? report.innerHTML.slice(0,200).replace(/\n/g,'') : '');
  // check heartbeat exists shortly after
  const hb = dom.window.document.getElementById('anax-heartbeat');
  console.log('HEARTBEAT:', hb ? 'present' : 'missing');
  // wait 6 seconds and verify heartbeat removed
  await new Promise(r=>setTimeout(r,6000));
  const hb2 = dom.window.document.getElementById('anax-heartbeat');
  console.log('HEARTBEAT_AFTER_6S:', hb2 ? 'still present' : 'removed');
  // simple asserts
  let ok=true; if(!(tbody && tbody.children.length===2)){ console.error('Expected 2 rows'); ok=false;} 
  if(!(passed && passed.textContent=='2')){ console.error('Expected passed=2'); ok=false;} 
  if(!(failed && parseInt(failed.textContent,10)>=1)){ console.error('Expected failed>=1'); ok=false;} 
  process.exit(ok?0:2);
}
run().catch(e=>{ console.error(e); process.exit(3); });
