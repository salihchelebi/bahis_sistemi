#!/usr/bin/env node
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');

(async function(){
  try{
    const vscodeDir = path.join(__dirname, '..');
    const tasksRoot = path.join(vscodeDir, 'TASKS');
    await fsp.mkdir(tasksRoot, { recursive: true });

    const entries = await fsp.readdir(vscodeDir, { withFileTypes: true });
    const log = [];

    for (const e of entries) {
      if (!e.isFile()) continue;
      if (!e.name.toLowerCase().endsWith('.json')) continue;
      const src = path.join(vscodeDir, e.name);
      // skip our scripts folder
      if (src.includes(path.join('.vscode','scripts'))) continue;
      // read file
      let raw;
      try { raw = await fsp.readFile(src, 'utf8'); }
      catch (err) { log.push({ file: e.name, ok: false, reason: 'read-failed' }); continue; }
      let parsed = null;
      try { parsed = JSON.parse(raw); } catch (err) { parsed = null; }

      // heuristics: treat as task if has top-level "tasks" array OR is array of objects with label OR filename contains "task"
      let isTask = false;
      if (parsed && typeof parsed === 'object'){
        if (Array.isArray(parsed) && parsed.length>0 && parsed.every(it=>it && typeof it === 'object' && ('label' in it || 'task' in it))) isTask = true;
        if ('tasks' in parsed && Array.isArray(parsed.tasks)) isTask = true;
        if ('version' in parsed && 'tasks' in parsed) isTask = true;
      }
      if (!isTask && /task/i.test(e.name)) isTask = true;

      if (!isTask) { log.push({ file: e.name, ok: false, reason: 'not-task' }); continue; }

      // destination folder name based on filename without ext
      const base = path.basename(e.name, '.json');
      const destDir = path.join(tasksRoot, base);
      await fsp.mkdir(destDir, { recursive: true });
      const dest = path.join(destDir, e.name);

      // if dest exists, append timestamp
      let finalDest = dest;
      try {
        await fsp.access(finalDest);
        const t = Date.now();
        finalDest = path.join(destDir, `${base}.${t}.json`);
      } catch (e) { /* not exists */ }

      await fsp.rename(src, finalDest);
      log.push({ file: e.name, ok: true, dest: path.relative(vscodeDir, finalDest) });
    }

    const logPath = path.join(tasksRoot, 'move_log.json');
    await fsp.writeFile(logPath, JSON.stringify({ moved: log }, null, 2), 'utf8');
    console.log('Move complete. Log:', logPath);
    console.log(JSON.stringify(log, null, 2));
  }catch(err){
    console.error('Error:', err);
    process.exit(1);
  }
})();
