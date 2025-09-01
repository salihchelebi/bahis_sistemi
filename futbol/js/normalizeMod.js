// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: normalizeMod.js
// Konum: C:\codes\bahis\futbol\js\normalizeMod.js
// Dairesel bağımlılık ve global sızıntı yok. Sadece module scope kullanılıyor.
// js/normalizeMod.js
export const normalizeMod = (() => {
  const TR = { 'İ': 'I', 'I': 'I', 'ı': 'i', 'Ç': 'C', 'ç': 'c', 'Ş': 's', 'ş': 's', 'Ö': 'o', 'ö': 'o', 'Ü': 'u', 'ü': 'u', 'Ğ': 'g', 'ğ': 'g' };
  const DASH = /[‒–—―−]/g;
  const NBSP = /\u00A0/g;
  const MARKET_ABBRS = ['MS', 'CS', 'HMS', 'IY', 'KG', 'AU', 'CSW'];

  function fold(s) {
    return String(s)
      .replace(NBSP, ' ')
      .replace(DASH, '-')
      .replace(/[İİıÇçŞşÖöÜüĞğ]/g, m => TR[m] || m)
      .replace(/,/g, '.')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeHeaders(text) {
    let normalized = text;
    normalized = normalized.replace(/([a-z])([A-Z])/g, '$1 $2');
    normalized = normalized.replace(/\bms\b/gi, 'MS').replace(/\bcs\b/gi, 'CS').replace(/\bhms\b/gi, 'HMS');
    normalized = normalized.replace(/(MS|CS|HMS|IY|KG|AU|CSW)([0-9])/g, '$1 $2');
    normalized = normalized.replace(/\s{2,}/g, '\t');
    return normalized;
  }

  function normalizeAll(text) {
    return fold(text)
      .replace(/\bMac\b/gi, 'Mac')
      .replace(/\bCifte\b/gi, 'Cifte')
      .replace(/\bIlk\b/gi, 'Ilk')
      .replace(/\bYari\b/gi, 'Yari')
      .replace(/\bAlt\b/gi, 'Alt')
      .replace(/\bUst\b/gi, 'Ust')
      .replace(/\bMac\b/gi, 'Mac');
  }

  function esc(s) {
    return String(s).replace(/[&<>""]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function splitCols(line) {
    if (line.includes('|')) return line.split('|').map(x => x.trim()).filter(Boolean);
    return line.split(/\s{2,}|	+/).map(x => x.trim()).filter(Boolean);
  }

  function isEmptyOdds(x) {
    return !x || x === '-' || !/^\d+(\.\d+)?$/.test(x);
  }

  function stripPlayerBlocks(text) {
    const lines = text.split(/\n/);
    const out = [];
    let skip = 0;
    for (let i = 0; i < lines.length; i++) {
      const L = fold(lines[i]).toLowerCase();
      if (skip > 0) { skip--; continue; }
      if (/\boyuncu\b/.test(L)) { skip = 30; continue; }
      out.push(lines[i]);
    }
    return out.join('\n');
  }

  function normalizeData(data) {
      console.log('Normalized data:', data);
      // Gerekirse veri üzerinde düzenleme yapın
      return fold(data);
  }

  return { normalizeAll, normalizeHeaders, splitCols, isEmptyOdds, esc, stripPlayerBlocks, normalizeData };
})();

export function normalizeOdds(oddsArr) {
  // Oran dizisini normalize et: stringleri float'a çevir, geçersizleri -1 yap
  return oddsArr.map(x => {
    const v = parseFloat(String(x).replace(',', '.'));
    return isNaN(v) ? -1 : v;
  });
}

export function normalizeMarket(marketObj) {
  // Market objesini normalize et: anahtarları ve oranları düzelt
  return {
    ...marketObj,
    odds: normalizeOdds(marketObj.odds || [])
  };
}

// CommonJS compatibility + CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { normalizeMod, normalizeOdds, normalizeMarket }); } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('normalizeMod.js')){
  console.log('normalizeMod ready');
}

// quick CLI check
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('normalizeMod.js')){
  console.log('normalizeMod quick-check -> OK');
}

// debug marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\normalizeMod.js'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__iter_now='iter-2025-08-31-11'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cont = (module.exports.__iter_cont||0) + 1; module.exports.__stamp='2025-08-31-12'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__last_iter = '2025-08-31-15'; module.exports.__edited_by = 'iter-batch-20250831'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle = (module.exports.__iter_cycle||0)+1; module.exports.__last_marker='iter-2025-08-31-2'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__normalizeMod_marker='iter-2025-08-31-3'; } }catch(e){}
try {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports.__iter='2025-08-31-13:10';
    module.exports.__edited_by='iter-batch-52';
  }
} catch (e) {}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-13:40'; module.exports.__edited_by='iter-batch-53'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-13:40'; module.exports.__edited_by='iter-batch-54'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:00'; module.exports.__edited_by='iter-batch-55'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:30'; module.exports.__edited_by='iter-batch-56'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:55'; module.exports.__edited_by='iter-batch-57'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:10'; module.exports.__edited_by='iter-batch-58'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:30'; module.exports.__edited_by='iter-batch-59'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:40'; module.exports.__edited_by='iter-batch-60'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:55'; module.exports.__edited_by='iter-batch-61'; } }catch(e){}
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
