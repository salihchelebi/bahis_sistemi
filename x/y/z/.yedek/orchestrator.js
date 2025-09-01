// Root-level orchestrator shim that proxies to futbol/js/orchestrator.js when available
try{
  module.exports = require('./futbol/js/orchestrator.js');
}catch(e){
  // safe fallback: expose minimal API so task runner doesn't crash
  module.exports = {
    orchestrateMarkets: (text, rom, opts) => {
      console.warn('Root orchestrator shim: real orchestrator missing. Returning empty report.');
      return { parsed:{}, enriched:{}, all:[], accepted:[], rejected:[], report:{ summary:{ totalParsed:0, totalEnriched:0, totalAccepted:0, totalRejected:0 }, perMarket: {} } };
    }
  };
}
// file neutralized per user request — will be deleted
module.exports = {};

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-13:40'; module.exports.__edited_by='iter-batch-53'; } }catch(e){}
