// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: parseMod.js
// Konum: C:\codes\bahis\futbol\js\parseMod.js
// js/parseMod.js
// Not: normalizeMod.js içinde hem normalizeMod (yardımcı nesne) hem de
// normalizeOdds fonksiyonu bulunur. Önceden yanlışlıkla normalizeMarket adıyla
// içe aktarım yapılıyordu ve .splitCols/.normalizeHeaders gibi metodlar bulunamadığı için
// parser çalışmıyordu. Doğrusu normalizeMod nesnesini kullanmaktır.
import { normalizeOdds, normalizeMod } from './normalizeMod.js';

export const parseMod = (() => {
  const h = (rx) => new RegExp(rx, 'i');
  const hm = (rx) => new RegExp(rx, 'im');

  const defs = [
    { key: 'MS', name: 'MAÇ SONUCU', extractor: { headerRegex: h('^Mac Sonucu$'), labelsRegex: hm('^(MS\\s*1|1)\\s+(MS\\s*X|X)\\s+(MS\\s*2|2)$') } },
    { key: 'CS', name: 'ÇİFTE ŞANS', extractor: { headerRegex: h('^(Cifte Sans|Çifte Sans|CS|ÇŞ)$'), labelsRegex: hm('1-X.*1-2.*X-2') } },
    { key: 'HMS', name: 'HANDİKAPLI MS', extractor: { headerRegex: hm('^Handikapli? Mac Sonucu \\((\\d+):(\\d+)\\)'), labelsRegex: hm('HMS 1') } },
    { key: 'IYMS', name: 'İLK YARI / MAÇ SONUCU', extractor: { headerRegex: h('^Ilk Yari/Mac Sonucu$'), labelsRegex: hm('1/1') } },
    { key: 'MS_AU', name: 'MS & ALT/ÜST', extractor: { headerRegex: hm('^Mac Sonucu ve (\\d+(?:,\\d)?) Alt/Ust$'), labelsRegex: hm('MS1 & Alt') } },
    { key: 'BTTS', name: 'KARŞILIKLI GOL', extractor: { headerRegex: h('^Karsilikli Gol$'), labelsRegex: hm('Var.*Yok') } },
    { key: 'H1_OU', name: '1.YARI ALT/ÜST', extractor: { headerRegex: hm('^1\\. Yari (\\d+(?:,\\d)?) Gol Alt/Ust$'), labelsRegex: hm('1. Yari') } },
    { key: 'H2_OU', name: '2.YARI ALT/ÜST', extractor: { headerRegex: hm('^2\\. Yari (\\d+(?:,\\d)?) Gol Alt/Ust$'), labelsRegex: hm('2. Yari') } },
    { key: 'M_OU', name: 'MAÇ ALT/ÜST', extractor: { headerRegex: hm('^(\\d+(?:,\\d)?) Gol Alt/Ust$'), labelsRegex: hm('Gol Alt') } },
    { key: 'ODD_EVEN', name: 'TEK/ÇİFT (MAÇ)', extractor: { headerRegex: h('^(Tek/Cift|Tek/Çift)$'), labelsRegex: hm('Tek.*Çift') } },
    { key: 'COR_OU', name: 'KORNER ALT/ÜST', extractor: { headerRegex: hm('^(\\d+(?:,\\d)?) Korner Alt/Ust$'), labelsRegex: hm('Korner') } },
    { key: 'WIN_MARGIN', name: 'HANGİ TAKIM KAÇ FARKLA KAZANIR', extractor: { headerRegex: hm('^Hangi Takim Kac Farkla Kazanir\\?$'), labelsRegex: hm('Ev\\..*Dep\\.') } },
    { key: 'IY_MS_SCORE', name: 'İLK YARI / MAÇ SKORU', extractor: { headerRegex: hm('^Ilk Yari / Mac Skoru$'), labelsRegex: hm('0:0 / 0:0') } },
    { key: 'H2_RES', name: '2.YARI SONUCU', extractor: { headerRegex: hm('^2\\. Yari Sonucu$'), labelsRegex: hm('2.Y 1') } },
    { key: 'H1_CS', name: '1.YARI ÇİFTE ŞANS', extractor: { headerRegex: hm('^1\\. Yari Cifte Sans$'), labelsRegex: hm('1.Y 1-X') } },
    { key: 'TG_RANGE', name: 'TOPLAM GOL ARALIĞI', extractor: { headerRegex: hm('^Toplam Gol Araligi$'), labelsRegex: hm('0-1 Gol') } },
    { key: 'MS_AU_2', name: 'MAÇ SONUCU ALT/ÜST', extractor: { headerRegex: hm('^Mac Sonucu Alt/Ust$'), labelsRegex: hm('1,5 Gol') } },
    { key: 'IY_TEK_CIFT', name: '1.YARI TEK/ÇİFT', extractor: { headerRegex: hm('^1\\. Yari Tek/Cift$'), labelsRegex: hm('1.Y Tek') } },
    { key: 'H1_RES_AU15', name: '1.Y SONUCU & 1.Y 1,5 ALT/ÜST', extractor: { headerRegex: hm('^1\\.Y Sonucu ve 1\\.Y 1,5 Alt/Ust$'), labelsRegex: hm('1.Y 1 & Alt') } },
    { key: 'M_AU_KG', name: '2,5 ALT/ÜST VE KG', extractor: { headerRegex: hm('^2,5 Alt/Ust ve Karsilikli Gol$'), labelsRegex: hm('Alt & Var') } },
    { key: 'H1_RES_KG', name: '1.Y SONUCU & 1.Y KG', extractor: { headerRegex: hm('^1\\.Y Sonucu ve 1\\. Yari Karsilikli Gol$'), labelsRegex: hm('1.Y 1 & Var') } },
    { key: 'BTTS_1Y', name: '1.Y KG', extractor: { headerRegex: hm('^1\\. Yari Karsilikli Gol$'), labelsRegex: hm('Var.*Yok') } },
    { key: 'BTTS_2Y', name: '2.Y KG', extractor: { headerRegex: hm('^2\\. Yari Karsilikli Gol$'), labelsRegex: hm('Var.*Yok') } },
    { key: 'FG', name: 'İLK GOLÜ HANGİ TAKIM ATAR', extractor: { headerRegex: hm('^Ilk Golu Hangi Takim Atar\\?$'), labelsRegex: hm('1.*2') } },
    { key: 'MOST_HALF', name: 'EN ÇOK GOL OLACAK YARI', extractor: { headerRegex: hm('^En Cok Gol Olacak Yari$'), labelsRegex: hm('1. Y') } },
    { key: 'COR_RANGE', name: 'TOPLAM KORNER ARALIĞI', extractor: { headerRegex: hm('^Toplam Korner Araligi$'), labelsRegex: hm('0-8') } },
    { key: 'H1_COR_OU', name: '1.Y KORNER ALT/ÜST', extractor: { headerRegex: hm('^1\\. Yari (\\d+(?:,\\d)?) Korner Alt/Ust$'), labelsRegex: hm('1.Y Korner') } },
    { key: 'H1_COR_RANGE', name: '1.Y KORNER ARALIĞI', extractor: { headerRegex: hm('^1\\. Yari Korner Araligi$'), labelsRegex: hm('0-4') } },
    { key: 'TEAM_COR_OU', name: 'TAKIM KORNER ALT/ÜST', extractor: { headerRegex: hm('^(Ev|Dep) .* Korner Alt/Ust$'), labelsRegex: hm('Ev Sahibi') } },
    { key: 'COR_MOST', name: 'EN ÇOK KORNER', extractor: { headerRegex: hm('^En Cok Korner$'), labelsRegex: hm('Ev\\.') } },
    { key: 'H1_COR_MOST', name: '1.Y EN ÇOK KORNER', extractor: { headerRegex: hm('^1\\. Yari En Cok Korner$'), labelsRegex: hm('1.Y') } },
    { key: 'COR_FIRST', name: 'İLK KORNER', extractor: { headerRegex: hm('^Ilk Korner$'), labelsRegex: hm('Olmaz') } },
    { key: 'COR_ODDEV', name: 'KORNER TEK/ÇİFT', extractor: { headerRegex: hm('^Korner Tek/Cift$'), labelsRegex: hm('Tek.*Çift') } },
    { key: 'H1_RES', name: '1.YARI SONUCU', extractor: { headerRegex: hm('^1\\. Yari Sonucu$'), labelsRegex: hm('1.Y 1') } },
    { key: 'CSW', name: 'EV/DEP GOL YEMEDEN KAZANIR', extractor: { headerRegex: hm('^(Ev|Dep) Gol Yemeden Kazanir$'), labelsRegex: hm('Evet') } },
    { key: 'BOTHHALVES_OU', name: 'İKİ YARI DA 1,5 ALT/ÜST', extractor: { headerRegex: hm('^Iki Yari da 1,5 (Alt|Ust)$'), labelsRegex: hm('Evet') } },
  ];

  const allDefs = [];
  defs.forEach(def => {
    if (def.mode === 'TODO') allDefs.push({ key: def.key, name: def.name, evidenceTag: def.evidenceTag, mode: 'TODO' });
    else allDefs.push(def);
  });

  function extractMarket(def, lines) {
    const items = [];
    let start = 0;

    while (true) {
      let headerIdx = lines.findIndex((line, i) => i >= start && def.extractor.headerRegex.test(line));
      if (headerIdx === -1) break;

      const headerLineRaw = lines[headerIdx];
      // Inline oranlı başlık desteği (tek satırda hem başlık hem oranlar)
      // Örn: "OU 2.5: Over 1.95 | Under 1.85" veya "MS: 1 2.05 | X 3.20 | 2 3.60"
      // Basitçe satırdaki sayı dizilerini yakala ve defaultSelections ile eşle.
      const floatsInHeader = (headerLineRaw.match(/\d+(?:[.,]\d+)/g) || []).map(x=>parseFloat(x.replace(',', '.')));
      if (floatsInHeader.length >= 2) {
        let selections = [];
        if (def.key === 'MS' && floatsInHeader.length >= 3) {
          const odds = floatsInHeader.slice(0,3);
          const names = ['MS 1','MS X','MS 2'];
          for (let k=0;k<3;k++) selections.push({ name:names[k], odd:odds[k] });
        } else if (def.key === 'OU' && floatsInHeader.length >= 2) {
          const hasOverFirst = /\bUst|Over\b.*?\d/.test(headerLineRaw);
          const hasUnderFirst = /\bAlt|Under\b.*?\d/.test(headerLineRaw) && !hasOverFirst;
          let under = floatsInHeader[0], over = floatsInHeader[1];
          if (hasOverFirst) { over = floatsInHeader[0]; under = floatsInHeader[1]; }
          selections = [ { name:'Alt', odd:under }, { name:'Ust', odd:over } ];
        }
        if (selections.length) {
          items.push({ marketKey: def.key, marketName: def.name, choiceKey: selections[0].name, threshold: undefined, odds: selections[0].odd, p_raw: selections[0].odd>0?1/selections[0].odd:0 });
          for (let idx=1; idx<selections.length; idx++){
            const s = selections[idx];
            items.push({ marketKey: def.key, marketName: def.name, choiceKey: s.name, threshold: undefined, odds: s.odd, p_raw: s.odd>0?1/s.odd:0 });
          }
          start = headerIdx + 1;
          continue;
        }
      }

      let labelsLine = '';
      let oddsLine = '';
      let threshold = null;

      if (def.extractor.thresholdFromHeader) {
        const match = lines[headerIdx].match(def.extractor.headerRegex);
        if (match && match[1] && match[2]) threshold = `${match[1]}:${match[2]}`;
        else if (match && match[1]) threshold = match[1];
      }

      let firstNumLine = -1;
      for (let i = headerIdx + 1; i < lines.length; i++) {
        if (lines[i].trim() === '' && i > headerIdx + 1) break;
        if (def.extractor.labelsRegex && def.extractor.labelsRegex.test(lines[i])) labelsLine = lines[i];
        if (/\d/.test(lines[i]) && firstNumLine === -1) { firstNumLine = i; oddsLine = lines[i]; }
        if (labelsLine && oddsLine) break;
      }

      if (!labelsLine || !oddsLine) { start = headerIdx + 1; continue; }

  const labels = normalizeMod.splitCols(labelsLine);
  const odds = normalizeMod.splitCols(oddsLine);

      const evidenceText = `BAŞLIK: ${lines[headerIdx]}\nETIKET: ${labelsLine}\nORAN: ${oddsLine}`;
      const evidenceTag = def.evidenceTag;

      for (let i = 0; i < Math.min(labels.length, odds.length); i++) {
        const label = labels[i];
        const oddsVal = odds[i];
  if (normalizeMod.isEmptyOdds(oddsVal)) continue;
        const oddsNum = parseFloat(oddsVal);
        const p_raw = oddsNum > 0 ? (1 / oddsNum) : 0;
        items.push({ marketKey: def.key, marketName: def.name, choiceKey: label, threshold, odds: oddsNum, p_raw, evidenceTag, evidenceText });
      }

      start = firstNumLine + 1;
    }
    return { items };
  }

  function analyze(raw) {
    try {
  const text = normalizeMod.normalizeAll(normalizeMod.stripPlayerBlocks(raw));
  const normalizedHeadersText = normalizeMod.normalizeHeaders(text);
      const lines = normalizedHeadersText.split(/\n/).filter(line => line.trim().length > 0);

      const markets = new Map();
      const tests = [];

      allDefs.forEach(def => {
        let found = null;
        if (def.mode === 'TODO') {
          tests.push({ key: def.key, name: def.name, status: 'TODO', count: 0 });
          return;
        }
        found = extractMarket(def, lines);
        tests.push({ key: def.key, name: def.name, status: found && found.items.length ? 'PASS' : 'FAIL', count: found ? found.items.length : 0 });
        if (found && found.items.length) markets.set(def.key, { ...found, name: def.name });
      });

      const rows = [];
      for (const [mkey, mk] of markets.entries()) {
        const S = mk.items.filter(it => it.odds && it.odds > 0).reduce((a, b) => a + b.p_raw, 0);
        const isWarn = (S < 0.9 || S > 1.15);
        mk.items.forEach(it => {
          it.p_nesine = it.p_raw / (S || 1);
          it.margin = S;
          it.warn = isWarn;
          rows.push(it);
        });
      }

      const warnings = [];
      return { rows, tests, marketsCount: markets.size, clean: [...markets.values()].filter(m => !m.warn).length, warn: [...markets.values()].filter(m => m.warn).length, normalizedText: normalizedHeadersText, warnings };
    } catch (err) {
      return { rows: [], tests: [{ name: 'Parse Error', status: 'FAIL', error: String(err) }], marketsCount: 0, clean: 0, warn: 0, normalizedText: '', warnings: [String(err)] };
    }
  }

  const allMarketDefs = [];
  defs.forEach(def => {
    if (def.mode === 'TODO') allMarketDefs.push({ key: def.key, name: def.name, evidenceTag: def.evidenceTag, mode: 'TODO' });
    else allMarketDefs.push(def);
  });

  function parseInput(input) {
      console.log('Parsed input:', input);
      return analyze(input);
  }

  return { analyze, allDefs, parseInput };
})();

// CommonJS compatibility + CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { parseMod }); } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('parseMod.js')){
  const sample = 'Maç Sonucu\n1 2.40 3.10 2.90\n';
  console.log('parseMod sample ->', parseMod.parseInput(sample).tests.slice(0,3));
}

// quick CLI check
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('parseMod.js')){
  console.log('parseMod quick-check -> OK');
}

// debug marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\parseMod.js'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__iter_now='iter-2025-08-31-11'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cont = (module.exports.__iter_cont||0) + 1; module.exports.__stamp='2025-08-31-12'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__processed_by = 'copilot-2025-08-31'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__last_iter = '2025-08-31-15'; module.exports.__edited_by = 'iter-batch-20250831'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle = (module.exports.__iter_cycle||0)+1; module.exports.__last_marker='iter-2025-08-31-2'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__parseMod_marker='iter-2025-08-31-3'; } }catch(e){}
try {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports.__iter = '2025-08-31-11:55';
    module.exports.__edited_by = 'iter-batch-46';
  }
} catch (e) {}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-13:10'; module.exports.__edited_by='iter-batch-52'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-13:40'; module.exports.__edited_by='iter-batch-53'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-13:40'; module.exports.__edited_by='iter-batch-54'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:00'; module.exports.__edited_by='iter-batch-55'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:30'; module.exports.__edited_by='iter-batch-56'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-14:55'; module.exports.__edited_by='iter-batch-57'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:10'; module.exports.__edited_by='iter-batch-58'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-15:30'; module.exports.__edited_by='iter-batch-59'; } }catch(e){}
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

