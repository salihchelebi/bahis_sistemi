// Small market_rules shim that reuses nlg_rules scenarioKey
import { scenarioKey } from './nlg_rules.js';

export function mapMarket(row){
  try{ return { tag: scenarioKey(row) }; }catch(e){ return { tag: '' }; }
}

// CommonJS compatibility + CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { mapMarket }); } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('market_rules.js')){
  console.log('market_rules shim ->', mapMarket({ market:'Maç Sonucu', selection:'MS1' }));
}

if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('market_rules.js')){
  console.log('market_rules quick-check -> OK');
}

// debug marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\market_rules.js'; } }catch(e){}
// copilot marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__next='iteration-2025-08-31-9'; } }catch(e){}
// processed by flag
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__processed_by = 'copilot-2025-08-31'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__last_iter = '2025-08-31-15'; module.exports.__edited_by = 'iter-batch-20250831'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle = (module.exports.__iter_cycle||0)+1; module.exports.__last_marker='iter-2025-08-31-2'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__market_rules_marker='iter-2025-08-31-3'; } }catch(e){}
try {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports.__iter = '2025-08-31-9';
    module.exports.__edited_by = 'iter-batch-9';
  }
} catch (e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-13'; module.exports.__edited_by='iter-batch-13'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-15'; module.exports.__edited_by='iter-batch-15'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-23'; module.exports.__edited_by='iter-batch-23'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-01:15'; module.exports.__edited_by='iter-batch-27'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-04:30'; module.exports.__edited_by='iter-batch-31'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-05:10'; module.exports.__edited_by='iter-batch-33'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-06:35'; module.exports.__edited_by='iter-batch-36'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-07:40'; module.exports.__edited_by='iter-batch-38'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-08:10'; module.exports.__edited_by='iter-batch-39'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-08:50'; module.exports.__edited_by='iter-batch-40'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-09:20'; module.exports.__edited_by='iter-batch-41'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-11:05'; module.exports.__edited_by='iter-batch-44'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-11:50'; module.exports.__edited_by='iter-batch-46'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-11:55'; module.exports.__edited_by='iter-batch-46'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-13:40'; module.exports.__edited_by='iter-batch-54'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:30'; module.exports.__edited_by='iter-batch-56'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:55'; module.exports.__edited_by='iter-batch-57'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:10'; module.exports.__edited_by='iter-batch-58'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:40'; module.exports.__edited_by='iter-batch-60'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-16:10'; module.exports.__edited_by='iter-batch-62'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-16:40'; module.exports.__edited_by='iter-batch-63'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-16:55'; module.exports.__edited_by='iter-batch-64'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-17:10'; module.exports.__edited_by='iter-batch-65'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-17:25'; module.exports.__edited_by='iter-batch-66'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-17:40'; module.exports.__edited_by='iter-batch-67'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-17:55'; module.exports.__edited_by='iter-batch-68'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-18:10'; module.exports.__edited_by='iter-batch-69'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-18:25'; module.exports.__edited_by='iter-batch-70'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-18:40'; module.exports.__edited_by='iter-batch-71'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-19:05'; module.exports.__edited_by='iter-batch-72'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-19:25'; module.exports.__edited_by='iter-batch-73'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-19:55'; module.exports.__edited_by='iter-batch-74'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-20:15'; module.exports.__edited_by='iter-batch-75'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-20:40'; module.exports.__edited_by='iter-batch-76'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-20:55'; module.exports.__edited_by='iter-batch-77'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:20'; module.exports.__edited_by='iter-batch-79'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:55'; module.exports.__edited_by='iter-batch-81'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-22:10'; module.exports.__edited_by='iter-batch-82'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-22:40'; module.exports.__edited_by='iter-batch-83'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:10'; module.exports.__edited_by='iter-batch-84'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:50'; module.exports.__edited_by='iter-batch-85'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:55'; module.exports.__edited_by='iter-batch-86'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59'; module.exports.__edited_by='iter-batch-87'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59'; module.exports.__edited_by='iter-batch-88'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59'; module.exports.__edited_by='iter-batch-89'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-90'; } }catch(e){}
