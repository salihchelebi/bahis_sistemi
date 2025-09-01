#!/usr/bin/env node
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');

(async function(){
  try{
    const vscodeDir = path.join(__dirname, '..');
    const repoRoot = path.join(vscodeDir, '..');

    const map = [
      { name: '.env', from: path.join(vscodeDir, '.env'), to: path.join(repoRoot, '.env') },
      { name: 'basarili-basarisiz.md', from: path.join(vscodeDir, 'basarili-basarisiz.md'), to: path.join(vscodeDir, 'mds','tasks','basarili-basarisiz.md') },
      { name: 'orchestrator_iymscore_todos.md', from: path.join(vscodeDir, 'orchestrator_iymscore_todos.md'), to: path.join(vscodeDir, 'mds','todos','orchestrator_iymscore_todos.md') },
      { name: 'organizasyon_semasi.md', from: path.join(vscodeDir, 'organizasyon_semasi.md'), to: path.join(vscodeDir, 'mds','notes','organizasyon_semasi.md') },
      { name: 'rules.md', from: path.join(vscodeDir, 'rules.md'), to: path.join(vscodeDir, 'mds','rules','rules.md') },
      { name: 'yapilanlar-kalanlar.md', from: path.join(vscodeDir, 'yapilanlar-kalanlar.md'), to: path.join(vscodeDir, 'mds','notes','yapilanlar-kalanlar.md') },
      { name: 'extensions.json', from: path.join(vscodeDir, 'extensions.json'), to: path.join(vscodeDir, 'extensions.json'), keep: true },
      { name: 'launch.json', from: path.join(vscodeDir, 'launch.json'), to: path.join(vscodeDir, 'launch.json'), keep: true },
      { name: 'settings.json', from: path.join(vscodeDir, 'settings.json'), to: path.join(vscodeDir, 'settings.json'), keep: true }
    ];

    const log = [];
    for (const m of map) {
      try{
        await fsp.access(m.from);
      }catch(e){ log.push({ name: m.name, ok: false, reason: 'missing' }); continue; }

      if (m.keep) { log.push({ name: m.name, ok: true, action: 'kept-in-place', path: path.relative(vscodeDir, m.from) }); continue; }

      await fsp.mkdir(path.dirname(m.to), { recursive: true });
      let finalTo = m.to;
      try{ await fsp.access(finalTo); finalTo = path.join(path.dirname(finalTo), path.basename(finalTo, path.extname(finalTo)) + '.' + Date.now() + path.extname(finalTo)); }catch(e){}
      await fsp.rename(m.from, finalTo);
      log.push({ name: m.name, ok: true, from: path.relative(vscodeDir, m.from), to: path.relative(vscodeDir, finalTo) });
    }

    // Move logs folder (if exists) to repo root logs/
    const logsFrom = path.join(vscodeDir, 'logs');
    const logsTo = path.join(repoRoot, 'logs');
    try{
      const st = await fsp.stat(logsFrom);
      if (st && st.isDirectory()){
        // if destination exists, merge by moving subitems
        try{ await fsp.access(logsTo);
          const children = await fsp.readdir(logsFrom);
          for(const c of children){
            const src = path.join(logsFrom, c);
            const dest = path.join(logsTo, c);
            let finalDest = dest;
            try{ await fsp.access(finalDest); finalDest = dest + '.' + Date.now(); }catch(e){}
            await fsp.rename(src, finalDest);
            log.push({ name: 'logs/'+c, ok:true, from: path.relative(repoRoot, src), to: path.relative(repoRoot, finalDest) });
          }
          // remove the now-empty logsFrom
          await fsp.rmdir(logsFrom);
        }catch(e){
          // dest doesn't exist, move whole folder
          await fsp.rename(logsFrom, logsTo);
          log.push({ name: 'logs', ok:true, from: path.relative(repoRoot, logsFrom), to: path.relative(repoRoot, logsTo) });
        }
      }
    }catch(e){ /* no logs folder */ }

    // Ensure scripts, TASKS, mds folders remain in .vscode (do nothing)

    // write an md move log
    const mdLogPath = path.join(vscodeDir, 'mds', 'move_md_log.json');
    await fsp.mkdir(path.dirname(mdLogPath), { recursive: true });
    let prev = { moves: [] };
    try{ prev = JSON.parse(await fsp.readFile(mdLogPath,'utf8')); }catch(e){}
    prev.moves.push({ time: new Date().toISOString(), moves: log });
    await fsp.writeFile(mdLogPath, JSON.stringify(prev, null, 2), 'utf8');

    console.log('Move script finished. Summary:');
    console.log(JSON.stringify(log, null, 2));
  }catch(err){
    console.error('Error:', err);
    process.exit(1);
  }
})();
