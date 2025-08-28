// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: normalizeMod.js
// Konum: C:\codes\bahis\yedek\futbol\js\normalizeMod.js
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
