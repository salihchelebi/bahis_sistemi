// opportunity_engine.js
// Lightweight opportunity engine used by task pipeline.
// Provides ingest(rows) and analyze(rows) helpers and a simple in-memory store.
const store = { rows: [] };

async function ingest(rows, opts = {}) {
  if (!Array.isArray(rows)) return { ok: false, reason: 'rows_not_array' };
  store.rows.push(...rows);
  return { ok: true, added: rows.length };
}

function analyzeTopEV(limit = 10) {
  const rows = (store.rows || []).slice();
  rows.sort((a, b) => (b.ev || 0) - (a.ev || 0));
  return rows.slice(0, limit);
}

function clear() { store.rows = []; }

function getStore(){ return { ...store }; }

// CommonJS exports and CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = (module.exports.__iter||0)+1; module.exports.__note='iter-2025-08-31-batch'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle = (module.exports.__iter_cycle||0)+1; module.exports.__last_marker='iter-2025-08-31-2'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-21:55'; module.exports.__edited_by='iter-batch-81'; } } catch(e) {}

if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('opportunity_engine.js')){
  // simple demo when run directly
  (async ()=>{
    console.log('opportunity_engine demo: ingesting sample rows');
    await ingest([{ market:'MS', selection:'1', ev:0.1 }, { market:'OU', selection:'Over 2.5', ev:1.2 }]);
    console.log('top EV ->', analyzeTopEV(5));
  })();
}
