#!/usr/bin/env node
// Minimal local server to accept UI triggers and run the ANAX pipeline in small steps.
const http = require('http');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const PORT = process.env.ANAX_SERVER_PORT || 8099;
const ROOT = path.resolve(__dirname, '..');
// Correct run script path: it's under scripts/.vscode/TASKS/...
const RUN_SCRIPT = path.join(ROOT, 'scripts', '.vscode', 'TASKS', 'workflow', 'analiz-butonu', 'run_anax_pipeline.js');

function respond(res, code, body){ res.writeHead(code, {'Content-Type':'application/json'}); res.end(JSON.stringify(body||{})); }

const server = http.createServer((req,res)=>{
  if(req.method==='POST' && req.url === '/run'){
    let body=''; req.on('data', c=> body+=c.toString()); req.on('end', ()=>{
      try{ const payload = JSON.parse(body||'{}');
        // run one-step: pass START_INDEX from checkpoint or 0, and MAX_STEPS=1
        const checkpointPath = path.join(ROOT, 'checkpoint.json');
        let startIdx = 0; try{ const cp = JSON.parse(fs.readFileSync(checkpointPath,'utf8')||'{}'); startIdx = (cp.lastCompletedIndex||0); startIdx = Math.max(0, startIdx+1); }catch{}
        const env = Object.assign({}, process.env, { ANAX_AUTO_YES: '1', ANAX_START_INDEX: String(startIdx), ANAX_MAX_STEPS: '1' });
        const node = process.execPath;
        // spawn and capture output; guard missing script
        if(!fs.existsSync(RUN_SCRIPT)){
          const msg = `run script not found: ${RUN_SCRIPT}`;
          fs.appendFileSync(path.join(ROOT, 'scripts','.anax_server.log'), `[${new Date().toISOString()}] ERROR: ${msg}\n`);
          return respond(res, 500, { ok:false, error: msg });
        }
        const child = spawn(node, [RUN_SCRIPT], { env, stdio: ['ignore','pipe','pipe'] });
        let out=''; child.stdout.on('data', d=> out+=d.toString()); child.stderr.on('data', d=> out+=d.toString());
        child.on('error', err=>{
          fs.appendFileSync(path.join(ROOT, 'scripts','.anax_server.log'), `[${new Date().toISOString()}] spawn error idx=${startIdx} err=${String(err)}\n`+out+"\n\n");
          return respond(res, 500, { ok:false, error: String(err) });
        });
        child.on('close', code=>{
          fs.appendFileSync(path.join(ROOT, 'scripts','.anax_server.log'), `[${new Date().toISOString()}] run idx=${startIdx} code=${code}\n`+out+"\n\n");
          respond(res, 200, { ok: true, startedAt: new Date().toISOString(), idx: startIdx, exit: code });
        });
      }catch(e){ respond(res, 500, { ok:false, error: String(e) }); }
    });
    return;
  }
  if(req.method==='GET' && req.url === '/health'){ respond(res,200,{ok:true,ts:new Date().toISOString()}); return; }
  respond(res,404,{ok:false});
});

server.listen(PORT, ()=> console.log('ANAX server listening on', PORT));
