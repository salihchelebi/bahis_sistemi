#!/usr/bin/env node
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');

(async function(){
  try{
    const repo = path.resolve('C:/codes/bahis');
    const dirs = ['ps1','scripts','test','tests'];
    const otherRoot = path.join(repo,'other');
    await fsp.mkdir(otherRoot, { recursive: true });

    const criticalKeywords = ['orchestrator','run_bahx_sequence','testekekibi','build_ui','nisos','orchestrator.js','run_tasks','smoke','trigger','backup','nightly','schedule','nisos_agent','futbol','task','qa','build_efutbol','test_ui','TP1-InjectSampleData','TP2-RenderExcelTable','TP3-ButtonBindings','xx-bahis-oranlari.txt'];

    const moved = [];
    const kept = [];

    for (const d of dirs){
      const dirPath = path.join(repo, d);
      try{
        const entries = await fsp.readdir(dirPath, { withFileTypes: true });
        for (const e of entries){
          if (e.isDirectory()) continue;
          const name = e.name;
          const full = path.join(dirPath, name);
          // always keep xx-bahis-oranlari.txt in place
          if (name.toLowerCase() === 'xx-bahis-oranlari.txt'.toLowerCase()) { kept.push({file: full, reason: 'important-file'}); continue; }

          let txt = '';
          try{ txt = await fsp.readFile(full,'utf8'); }catch(e){ /* binary or unreadable */ txt = ''; }
          const hay = (name + '\n' + txt).toLowerCase();
          let isCritical = false;
          for (const kw of criticalKeywords){ if (hay.indexOf(kw.toLowerCase()) !== -1){ isCritical = true; break; } }

          if (isCritical){ kept.push({file: full, reason: 'matches-keyword'}); continue; }

          // move to other preserving relative dir
          const rel = path.relative(repo, full);
          const dest = path.join(otherRoot, rel);
          await fsp.mkdir(path.dirname(dest), { recursive: true });
          // if dest exists and sizes differ, append timestamp
          try{
            await fsp.access(dest);
            const sSrc = (await fsp.stat(full)).size;
            const sDst = (await fsp.stat(dest)).size;
            if (sSrc === sDst){ // same, skip moving
              kept.push({file: full, reason: 'dest-exists-same'});
              continue;
            } else {
              const newDest = dest + '.' + Date.now();
              await fsp.rename(full, newDest);
              moved.push({from: full, to: newDest, reason: 'moved-different-size'});
              continue;
            }
          }catch(e){
            // dest doesn't exist
          }
          await fsp.rename(full, dest);
          moved.push({from: full, to: dest, reason: 'moved'});
        }
      }catch(err){ /* dir missing -> skip */ }
    }

    const logPath = path.join(repo, 'other_move_log.json');
    const now = new Date().toISOString();
    const log = { time: now, moved, kept };
    await fsp.writeFile(logPath, JSON.stringify(log, null, 2), 'utf8');
    console.log('Done. Summary:');
    console.log('Moved:', moved.length, 'Kept:', kept.length);
    console.log('Log:', logPath);
  }catch(err){
    console.error('Error:', err);
    process.exit(1);
  }
})();
