#!/usr/bin/env node
// Simple repository repair runner for ANAX tasks (non-destructive by default).
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

function fileExists(p){ try { return fs.existsSync(p); } catch(e){ return false; } }

function checkPaths(){
  const checks = [
    'futbol/js/orchestrator.js',
    'futbol/js/normalizeMod.js',
    'futbol/js/parseMod.js',
    'futbol/js/opportunity_engine.js'
  ];
  const missing = [];
  checks.forEach(c=>{ const full = path.join(root, c); if (!fileExists(full)) missing.push(c); });
  return missing;
}

function fixModuleExt(){
  // look for tabx.js that should be .cjs
  const candidate = path.join(root,'tabx.js');
  const target = path.join(root,'tabx.cjs');
  if (fileExists(candidate) && !fileExists(target)) {
    console.log('Renaming tabx.js → tabx.cjs');
    fs.copyFileSync(candidate, target);
    return ['tabx.cjs'];
  }
  return [];
}

function checkWritePerms(){
  const testPath = path.join(root,'rapor.txt');
  try {
    fs.appendFileSync(testPath, '\n#anax-perm-check ' + new Date().toISOString());
    return true;
  } catch(e){ console.error('Write check failed:', e.message); return false; }
}

function runLeakTest(){
  // simple grep for known signatures in repo files (non-invasive)
  const sigs = ['BAHX','SampleData','sd.js','sampleData.js','xx-bahis-oranlari.txt'];
  const found = [];
  const walk = (dir)=>{
    const names = fs.readdirSync(dir);
    names.forEach(n=>{
      const p = path.join(dir,n);
      if (fs.statSync(p).isDirectory()) return walk(p);
      try {
        const txt = fs.readFileSync(p,'utf8');
        sigs.forEach(s=>{ if (txt.indexOf(s)>=0) found.push({file:p, sig:s}); });
      } catch(e){}
    });
  };
  walk(root);
  return found;
}

if (require.main === module) {
  console.log('ANAX repair runner');
  console.log('Missing modules:', checkPaths());
  console.log('Applying extension fixers:', fixModuleExt());
  console.log('Write perms ok:', checkWritePerms());
  const leaks = runLeakTest();
  console.log('Leak test hits:', leaks.slice(0,10));
}

module.exports = { checkPaths, fixModuleExt, checkWritePerms, runLeakTest };
