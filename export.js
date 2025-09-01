// export.js - CSV/TSV export helper shim
import fs from 'fs';
import path from 'path';

function toCSV(rows){
  if (!Array.isArray(rows) || rows.length === 0) return '';
  const keys = Object.keys(rows[0]);
  const lines = [keys.join(',')];
  for (const r of rows){
    lines.push(keys.map(k => String(r[k] ?? '')).join(','));
  }
  return lines.join('\n');
}

function saveCSV(rows, file='export.csv'){
  const csv = toCSV(rows);
  try{ fs.writeFileSync(path.resolve(file), csv, 'utf8'); return { ok:true, file: path.resolve(file) }; }catch(e){ return { ok:false, error: String(e) }; }
}

export { toCSV, saveCSV };

