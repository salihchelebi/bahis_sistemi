// tabx.js - Table artist shim for task pipeline (root-level)
function renderTable(rows){
  console.log('tabx.renderTable called with', Array.isArray(rows) ? rows.length : 'no rows');
}

function sortByEV(rows){
  return (rows||[]).slice().sort((a,b)=> (b.ev||0)-(a.ev||0));
}

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = (module.exports.__iter||0)+1; module.exports.__note='iter-2025-08-31-batch'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle = (module.exports.__iter_cycle||0)+1; module.exports.__last_marker='iter-2025-08-31-2'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-21:40'; module.exports.__edited_by='iter-batch-80'; } } catch(e) {}

if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('tabx.js')){
  console.log('tabx shim active');
}
// file neutralized per user request — will be deleted
module.exports = {};
