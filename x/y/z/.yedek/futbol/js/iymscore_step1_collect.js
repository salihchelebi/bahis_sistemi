#!/usr/bin/env node
// Small helper: collect up to 50 parse samples from a given text file and write counts.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const file = process.argv[2] || path.join(__dirname, '..', 'txt', 'xx-bahis-oranlari.txt');
const out = process.argv[3] || path.join(__dirname, '..', '..', 'artifacts', 'örnek_count.txt');

try{
  const txt = fs.readFileSync(file,'utf8');
  const lines = txt.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  const samples = [];
  for(let i=0;i<lines.length && samples.length<50;i++){
    const l = lines[i];
    if (/^İlk\s*Yarı\s*\/\s*Maç\s*Skor[uü]$/i.test(l)){
      // take next 4 lines as sample block
      samples.push(lines.slice(i, i+4).join('\n'));
    }
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `samples=${samples.length}\n\n` + samples.join('\n---\n'));
  console.log('wrote', out);
} catch(e){ console.error(e); process.exit(1); }
