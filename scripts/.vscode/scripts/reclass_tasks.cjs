#!/usr/bin/env node
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');

(async function(){
  try{
    const vscodeDir = path.join(__dirname, '..');
    const tasksRoot = path.join(vscodeDir, 'TASKS');
    const entries = await fsp.readdir(tasksRoot, { withFileTypes: true });

    // gather candidate folders (directories only, ignore files)
    const folders = entries.filter(e => e.isDirectory()).map(d => d.name);
    // skip special folder names that are category folders already (heuristic): if folder contains multiple subfolders
    const candidates = [];
    for(const f of folders) {
      // skip category-ish folders we will detect later: if folder has subdirs then maybe already categorized
      const full = path.join(tasksRoot, f);
      const children = await fsp.readdir(full, { withFileTypes: true });
      const hasMany = children.filter(c=>c.isDirectory()).length > 0;
      if (hasMany) continue; // skip already grouped
      candidates.push(f);
    }

    if (candidates.length === 0) {
      console.log('No candidate task folders to reclassify.');
      return;
    }

    // Heuristic category mapping based on file names/content
    const keywordMap = [
      { cat: 'workflow', keys: ['task','tasks','anax','analiz','run','orchestrator'] },
      { cat: 'ui', keys: ['ui','arayuz','ui_task','arayuz'] },
      { cat: 'design', keys: ['tasarim','tablo','design','layout'] },
      { cat: 'data', keys: ['data','txt','sample','sdx','sampleData'] },
      { cat: 'misc', keys: ['xyz','xyz-task','xyz-task','xyz'] }
    ];

    const assignments = {};
    const counts = {};

    for (const d of candidates) {
      const dirPath = path.join(tasksRoot, d);
      const files = (await fsp.readdir(dirPath)).filter(n=>n.toLowerCase().endsWith('.json'));
      let content = '';
      for(const f of files){
        try{ content += '\n' + await fsp.readFile(path.join(dirPath,f),'utf8'); }catch(e){}
      }
      const nameLower = d.toLowerCase();
      let chosen = null;
      for (const km of keywordMap){
        for (const k of km.keys){
          if (nameLower.includes(k.toLowerCase()) || content.toLowerCase().includes(k.toLowerCase())){
            chosen = km.cat; break;
          }
        }
        if (chosen) break;
      }
      if (!chosen) chosen = 'misc';
      assignments[d] = chosen;
      counts[chosen] = (counts[chosen]||0) + 1;
    }

    // If more than 3 categories, keep top 2 and collapse rest into 'other'
    const cats = Object.keys(counts);
    let finalCats = cats;
    if (cats.length > 3) {
      const sorted = Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
      const keep = sorted.slice(0,2);
      finalCats = [...keep, 'other'];
      // remap assignments
      for (const d of Object.keys(assignments)){
        if (!keep.includes(assignments[d])) assignments[d] = 'other';
      }
    }

    // Ensure category folders exist
    for (const c of finalCats) {
      const p = path.join(tasksRoot, c);
      await fsp.mkdir(p, { recursive: true });
    }

    // Move each candidate dir into its category folder
    const moveLog = [];
    for (const d of candidates) {
      const cat = assignments[d] || 'misc';
      const from = path.join(tasksRoot, d);
      const toDir = path.join(tasksRoot, cat, d);
      // if dest exists, append timestamp
      let finalTo = toDir;
      try { await fsp.access(finalTo); finalTo = path.join(path.dirname(finalTo), d + '.' + Date.now()); } catch(e){}
      await fsp.rename(from, finalTo);
      moveLog.push({ folder: d, category: cat, dest: path.relative(tasksRoot, finalTo) });
    }

    // update move_log.json
    const logPath = path.join(tasksRoot, 'move_log.json');
    let oldLog = { moved: [] };
    try{ oldLog = JSON.parse(await fsp.readFile(logPath,'utf8')); }catch(e){}
    oldLog.reclass = oldLog.reclass || [];
    oldLog.reclass.push({ time: new Date().toISOString(), moves: moveLog });
    await fsp.writeFile(logPath, JSON.stringify(oldLog, null, 2), 'utf8');

    console.log('Reclassification complete. Summary:');
    console.log(JSON.stringify(moveLog, null, 2));
  }catch(err){
    console.error('Error during reclass:', err);
    process.exit(1);
  }
})();
