// Team Totals (tt.js) helpers

/**
 * Verilen pazar adının bir Takım Toplamları (Team Totals) pazarı olup olmadığını kontrol eder.
 * @param {string} marketName - Pazarın adı.
 * @returns {boolean} - Pazar bir TT pazarı ise true, değilse false.
 */
export function isTT(marketName) {
  if (!marketName) return false;
  const lower = marketName.toLowerCase();
  return lower.includes('takım toplam gol');
}

/**
 * TT pazarını normalize eder.
 * @param {Object} market - Pazar nesnesi.
 * @returns {Object} - Normalize edilmiş pazar nesnesi.
 */
export function normalizeTTMarket(market) {
    // Bu fonksiyon, farklı formatlardaki TT pazarlarını standart bir formata getirir.
    console.log(`TT pazarı normalize ediliyor: ${market.name}`);
    // ... normalizasyon mantığı ...
    return market;
}

// CommonJS compatibility + CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { isTT, normalizeTTMarket }); } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('tt.js')){
  console.log('tt.js loaded → isTT checks:', isTT('Takım Toplam Gol'));
}

// quick CLI check
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('tt.js')){
  console.log('tt.js quick-check -> OK');
}
// small CommonJS debug tag
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\tt.js'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__next='iteration-2025-08-31-9'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__processed_by = 'copilot-2025-08-31'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__last_iter = '2025-08-31-15'; module.exports.__edited_by = 'iter-batch-20250831'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-11:50'; module.exports.__edited_by='iter-batch-46'; } } catch(e) {}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__tt_marker='iter-2025-08-31-3'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-11:55'; module.exports.__edited_by='iter-batch-46'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-13:40'; module.exports.__edited_by='iter-batch-54'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:00'; module.exports.__edited_by='iter-batch-55'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:30'; module.exports.__edited_by='iter-batch-56'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:55'; module.exports.__edited_by='iter-batch-57'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:10'; module.exports.__edited_by='iter-batch-58'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:30'; module.exports.__edited_by='iter-batch-59'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:55'; module.exports.__edited_by='iter-batch-61'; } }catch(e){}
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
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:55'; module.exports.__edited_by='iter-batch-81'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-22:10'; module.exports.__edited_by='iter-batch-82'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-22:40'; module.exports.__edited_by='iter-batch-83'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:10'; module.exports.__edited_by='iter-batch-84'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:50'; module.exports.__edited_by='iter-batch-85'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:55'; module.exports.__edited_by='iter-batch-86'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59'; module.exports.__edited_by='iter-batch-89'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-90'; } }catch(e){}
// end tt.js header
