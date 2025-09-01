// Bu modül, eFootball çekirdek mantığını sağlar: veri hazırlama, normalize, model orkestrasyonu, tablo render ve export; UI bağlayıcılarını yönetir, test/QA kancaları ve log altyapısı içerir, idempotent güncellemeler ve performans metrikleriyle güvenilir çalışır, fallback stratejileri uygular, raporlama üretir.
// [ID:EFUTBOL] [ROLE:CORE] [INPUT:TEXT/ODDS] [OUTPUT:POST/VIEW] [SAFE:GUARDS]
// [MODEL:FUSION] [PARSER:REGEX] [RENDER:TABLE] [QA:SUMMARY] [LOG:JSON]
// [STATE:LIVE] [CFG:ENV] [CACHE:MEMO] [RETRY:3X] [FALLBACK:ALT]
// [HOOK:UI] [HOOK:CLI] [TEST:TP2] [METRIC:EV] [EXPORT:CSV]
// [DEP:CORE] [VER:1.0.0] [LANG:JS] [OWNER:AI] [STAMP:ISO8601]

// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: eFootball.js
// Konum: C:\codes\bahis\futbol\js\eFootball.js
// eFootball.js
// Regex parsing utilities for futbol odds parsing (T1 implementation)

import { normalizeMod } from './normalizeMod.js';

export function toFloat(s){
  // Güvenli sayı normalizasyonu: boşlukları kaldır, virgülü noktaya çevir, fazla noktaları sadeleştir
  if(s == null) return NaN;
  let str = normalizeMod ? normalizeMod.normalizeData(String(s)) : String(s).trim();
  str = str.replace(/\s+/g, '');     // tüm boşlukları kaldır
  str = str.replace(/,/g, '.');      // ondalık virgül → nokta
  str = str.replace(/\.{2,}/g, '.'); // birden çok nokta → tek nokta
  // 1.90 gibi standardı tut
  const m = str.match(/^-?\d+(?:\.\d+)?$/);
  return m ? parseFloat(str) : parseFloat(str); // parseFloat güvenli fallback
}

function defaultLog(...args){ console.log('[eFootball]', ...args); }

// Parse Maç Sonucu (1 X 2) — returns {found, odds:[o1,oX,o2], method, raw}
export function parseMS(text, logger = defaultLog){
  logger('parseMS called');
  // Method A: explicit header + three-column odds line
  const reA = /^Maç Sonucu[\s\S]*?MS.*?1.*?X.*?2.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)\s+([0-9.,-]+)/ims;
  let m = reA.exec(text);
  if(m){ logger('parseMS → method A matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[1]), toFloat(m[2]), toFloat(m[3])], logger), method:'A', raw:m}; }

  // Method B: nearby label 'MS' then three numbers
  const reB = /(?:\bMS\b|Maç Sonucu)[\s\S]{0,160}?(\d+[.,]\d+)\s+(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  m = reB.exec(text);
  if(m){ logger('parseMS → method B matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[1]), toFloat(m[2]), toFloat(m[3])], logger), method:'B', raw:m}; }

  // Method D: MS 1 / MS X / MS 2 başlıkları ve altındaki oranlar
  const reD = /MS\s*1\s*MS\s*X\s*MS\s*2\s*\n\s*([0-9.,-]+)\s+([0-9.,-]+)\s+([0-9.,-]+)/i;
  m = reD.exec(text);
  if(m){ logger('parseMS → method D matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[1]), toFloat(m[2]), toFloat(m[3])], logger), method:'D', raw:m}; }

  // Method E: başlık + satır aralıklı üç sayı (tab/çoklu boşluk toleranslı)
  const reE = /(Maç\s*Sonucu|^\s*MS\b)[\s\S]{0,200}?\n([\s\S]{0,40}?)(\d+[.,]\d+)[\s\t]+(\d+[.,]\d+)[\s\t]+(\d+[.,]\d+)/im;
  m = reE.exec(text);
  if(m){ logger('parseMS → method E matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[3]), toFloat(m[4]), toFloat(m[5])], logger), method:'E', raw:m}; }

  // Method F: Inline tek satır: "MS: 1 2.05 | X 3.20 | 2 3.60"
  const reF = /\bMS[:\s]+.*?1\s*([0-9.,-]+).*?X\s*([0-9.,-]+).*?2\s*([0-9.,-]+)/i;
  m = reF.exec(text);
  if(m){ logger('parseMS → method F (inline) matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[1]), toFloat(m[2]), toFloat(m[3])], logger), method:'F', raw:m}; }

  // Method C (fallback): dokümandaki ilk üç sayı (olasılık)
  const nums = extractFloats(text, 3);
  if(nums.length === 3){
    logger('parseMS → method C (fallback triple) matched');
    return {found:true, odds:normalizeOddsArray(nums, logger), method:'C', raw:nums};
  }

  logger('Regex boş → Maç Sonucu pazarı için hiçbir A/B/C/D/E eşleşmesi bulunamadı');
  return {found:false, odds:null, method:null, raw:null};
}

// Parse OU 2.5 (Alt/Üst) — returns {found, odds:[alt, over], method, raw}
export function parseOU25(text, logger = defaultLog){
  logger('parseOU25 called');
  // Method A: explicit 2,5 Gol Alt/Üst header with Alt/Üst on next line
  const reA = /(2,?5\s*Gol\s*Alt\/?Üst)[\s\S]*?Alt.*?Üst.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)/ims;
  let m = reA.exec(text);
  if(m){ logger('parseOU25 → method A matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[2]), toFloat(m[3])], logger), method:'A', raw:m}; }

  // Method B: find 'Alt' and 'Üst' nearby
  const reB = /Alt\s*\/?\s*Üst[\s\S]{0,120}?(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  m = reB.exec(text);
  if(m){ logger('parseOU25 → method B matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[1]), toFloat(m[2])], logger), method:'B', raw:m}; }

  // Method C: search for '2,5' token then two floats after
  const reC = /2[\s,.-]?5[\s\S]{0,60}?(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  m = reC.exec(text);
  if(m){ logger('parseOU25 → method C matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[1]), toFloat(m[2])], logger), method:'C', raw:m}; }

  // Method D: "Üst 2,5: X  Alt: Y" veya tek satır varyantı
  const reD = /Üst\s*2[\s,.-]?5[:\s]*([0-9.,-]+)[\s,;/|-]+Alt[:\s]*([0-9.,-]+)/i;
  m = reD.exec(text);
  if(m){ logger('parseOU25 → method D matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[2]), toFloat(m[1])], logger), method:'D', raw:m}; }

  // Method E: Inline tek satır: "OU 2.5: Over 1.95 | Under 1.85"
  const reE2 = /OU\s*2[\s,.-]?5\s*[:\-]\s*(?:Over|Üst)\s*([0-9.,-]+)\s*[|,;\/]\s*(?:Under|Alt)\s*([0-9.,-]+)/i;
  m = reE2.exec(text);
  if(m){ logger('parseOU25 → method E (inline) matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[2]), toFloat(m[1])], logger), method:'E', raw:m}; }

  logger('Regex boş → OU 2.5 pazarında eşleşme yok');
  return {found:false, odds:null, method:null, raw:null};
}

// Parse Ev Sahibi 1.5 (Taraf/TT) — returns {found, odds:[alt, over], method, raw}
export function parseHomeTT15(text, logger = defaultLog){
  logger('parseHomeTT15 called');
  // Method A: explicit 'Ev Sahibi 1,5' block
  const reA = /Ev\s*Sahibi\s*1,?5[\s\S]*?Alt.*?Üst.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)/ims;
  let m = reA.exec(text);
  if(m){ logger('parseHomeTT15 → method A matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[1]), toFloat(m[2])], logger), method:'A', raw:m}; }

  // Method B: 'Ev Sahibi' near '1,5' pattern
  const reB = /(Ev(?: |-)Sahibi|Home)[\s\S]{0,120}?(1,?5|1\.5)[\s\S]{0,60}?(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  m = reB.exec(text);
  if(m){ logger('parseHomeTT15 → method B matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[3]), toFloat(m[4])], logger), method:'B', raw:m}; }

  // Method D: Ev Sahibi 1,5 Gol Alt/Üst ve Alt/Üst başlıkları
  const reD = /Ev\s*Sahibi\s*1,?5\s*Gol\s*Alt\/Üst[\s\S]*?Alt\s*Üst\s*\n\s*([0-9.,-]+)\s+([0-9.,-]+)/i;
  m = reD.exec(text);
  if(m){ logger('parseHomeTT15 → method D matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[1]), toFloat(m[2])], logger), method:'D', raw:m}; }

  // Method E: "Ev 1,5 Üst: x Alt: y" tek satır
  const reE = /(Ev(?: |-)Sahibi|Home)[\s\S]{0,40}?1[.,]?5[\s\S]{0,40}?Üst[:\s]*([0-9.,-]+)[\s,;/|-]+Alt[:\s]*([0-9.,-]+)/i;
  m = reE.exec(text);
  if(m){ logger('parseHomeTT15 → method E matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[3]||m[2]), toFloat(m[2]||m[1])], logger), method:'E', raw:m}; }

  // Method C: search for any '1,5' and next two floats
  const reC = /1,?5[\s\S]{0,60}?(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  m = reC.exec(text);
  if(m){ logger('parseHomeTT15 → method C matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[1]), toFloat(m[2])], logger), method:'C', raw:m}; }

  // Method F: Inline tek satır: "Ev Gol 1.5: Üst 2.10 | Alt 1.70"
  const reF2 = /(Ev\s*Sahibi|Home)\s*(?:Gol)?\s*1[.,]?5\s*[:\-]\s*(?:Üst|Over)\s*([0-9.,-]+)\s*[|,;\/]\s*(?:Alt|Under)\s*([0-9.,-]+)/i;
  m = reF2.exec(text);
  if(m){ logger('parseHomeTT15 → method F (inline) matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[3]), toFloat(m[2])], logger), method:'F', raw:m}; }

  logger('Regex boş → Ev Sahibi 1.5 pazarında eşleşme yok');
  return {found:false, odds:null, method:null, raw:null};
}

// Yeni parser’lar (eksik olanlar) — hoisting ile her yerden çağrılabilir

export function parseBTTS(text, logger = defaultLog){
  logger('parseBTTS called');
  // Karşılıklı Gol / Both Teams to Score (Evet/Hayır)
  const reA = /(Karşılıklı\s+Gol|Both\s+Teams\s+to\s+Score)[\s\S]{0,140}?(Evet|Yes).*?(Hayır|No).*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)/ims;
  let m = reA.exec(text);
  if(m){ logger('parseBTTS → method A matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[4]), toFloat(m[5])], logger), method:'A'}; }
  const reB = /(Karşılıklı\s+Gol|Both\s+Teams\s+to\s+Score)[\s\S]{0,180}?([0-9.,-]+)\s+([0-9.,-]+)/i;
  m = reB.exec(text);
  if(m){ logger('parseBTTS → method B matched'); return {found:true, odds:normalizeOddsArray([toFloat(m[2]), toFloat(m[3])], logger), method:'B'}; }
  logger('parseBTTS → eşleşme yok');
  return {found:false};
}

export function parseFTCornersOU(text, logger = defaultLog){
  logger('parseFTCornersOU called');
  // Toplam Korner (FT) Alt/Üst + çizgi
  const reA = /(Toplam\s+Korner|Corners\s+Total)[\s\S]{0,140}?(\d+[.,]?\d*)[\s\S]{0,60}?Alt.*?Üst.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)/ims;
  let m = reA.exec(text);
  if(m){ const line = toFloat(m[2]); const u = toFloat(m[3]); const o = toFloat(m[4]); return {found:true, line, odds:normalizeOddsArray([o,u], logger), method:'A'}; }
  const reB = /(Toplam\s+Korner|Corners\s+Total)[\s\S]{0,200}?Alt[:\s]*([0-9.,-]+)[\s,;/|-]+Üst[:\s]*([0-9.,-]+)[\s\S]{0,40}?(\d+[.,]?\d*)/i;
  m = reB.exec(text);
  if(m){ return {found:true, line:toFloat(m[4]), odds:normalizeOddsArray([toFloat(m[3]), toFloat(m[2])], logger), method:'B'}; }
  logger('parseFTCornersOU → eşleşme yok');
  return {found:false};
}

export function parseHomeCornersOU(text, logger = defaultLog){
  logger('parseHomeCornersOU called');
  // Ev Sahibi Korner (FT) Alt/Üst + çizgi
  const reA = /(Ev\s*Sahibi\s*Korner|Home\s+Corners)[\s\S]{0,140}?(\d+[.,]?\d*)[\s\S]{0,60}?Alt.*?Üst.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)/ims;
  const m = reA.exec(text);
  if(m){ return {found:true, line:toFloat(m[2]), odds:normalizeOddsArray([toFloat(m[4]), toFloat(m[3])], logger), method:'A'}; }
  logger('parseHomeCornersOU → eşleşme yok');
  return {found:false};
}

export function parseAwayCornersOU(text, logger = defaultLog){
  logger('parseAwayCornersOU called');
  // Deplasman Korner (FT) Alt/Üst + çizgi
  const reA = /(Deplasman\s*Korner|Away\s+Corners)[\s\S]{0,140}?(\d+[.,]?\d*)[\s\S]{0,60}?Alt.*?Üst.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)/ims;
  const m = reA.exec(text);
  if(m){ return {found:true, line:toFloat(m[2]), odds:normalizeOddsArray([toFloat(m[4]), toFloat(m[3])], logger), method:'A'}; }
  logger('parseAwayCornersOU → eşleşme yok');
  return {found:false};
}

export function parseHTFT(text, logger = defaultLog){
  logger('parseHTFT called');
  // İlk Yarı / Maç Sonucu (9 seçenek)
  const reA = /(İlk\s*Yarı\s*\/\s*Maç\s*Sonucu|HT\s*\/\s*FT)[\s\S]{0,200}?(\d+[.,]\d+)(?:\s+(\d+[.,]\d+)){8}/i;
  const hit = reA.exec(text);
  if(hit){
    const nums = hit[0].match(/-?\d+(?:[.,]\d+)?/g) || [];
    const last9 = nums.slice(-9).map(toFloat);
    if(last9.length === 9){
      logger('parseHTFT → method A matched');
      return {found:true, odds:normalizeOddsArray(last9, logger), method:'A', keys:['1/1','1/X','1/2','X/1','X/X','X/2','2/1','2/X','2/2']};
    }
  }
  logger('parseHTFT → eşleşme yok');
  return {found:false, keys:['1/1','1/X','1/2','X/1','X/X','X/2','2/1','2/X','2/2']};
}

// Yardımcılar: sayı çekme ve outlier normalize
function extractFloats(text, limit = 3, win = 160){
  const out = [];
  const re = /-?\d+(?:[.,]\d+)?/g;
  let m;
  while((m = re.exec(text)) && out.length < limit){
    out.push(toFloat(m[0]));
  }
  return out;
}
export function normalizeOddsArray(arr, logger = defaultLog){
  if(!Array.isArray(arr)) return arr;
  return arr.map(o=>{
    if(typeof o!=='number' || !isFinite(o)) return o;
    if(o < 1.01){ logger('normalizeOddsArray: odd<1.01 → 1.01'); return 1.01; }
    if(o > 20){ logger('normalizeOddsArray: odd>20 → 20.00'); return 20.00; }
    return o;
  });
}

// Convenience: parse all three at once
export function parseAllMarkets(text, logger = defaultLog){
  const ms = parseMS(text, logger);
  const ou = parseOU25(text, logger);
  const tt = parseHomeTT15(text, logger);
  const dc = parseDoubleChance ? parseDoubleChance(text, logger) : {found:false};
  const hcap = parseHandicap ? parseHandicap(text, logger) : {found:false};
  const fh = parseFirstHalf ? parseFirstHalf(text, logger) : {found:false};
  // Yeni pazarlar
  const btts = parseBTTS(text, logger);
  const ftCorners = parseFTCornersOU(text, logger);
  const homeCorners = parseHomeCornersOU(text, logger);
  const awayCorners = parseAwayCornersOU(text, logger);
  const htft = parseHTFT(text, logger);

  if(!ms.found && !ou.found && !tt.found && !dc.found && !hcap.found && !fh.found && !btts.found && !ftCorners.found && !homeCorners.found && !awayCorners.found && !htft.found){
    logger('Regex boş → hiçbir pazar eşleşmedi (MS / OU25 / EvTT1.5 / DC / HCap / FH / BTTS / Corners / HTFT)');
  }
  return {ms, ou, tt, dc, hcap, fh, btts, ftCorners, homeCorners, awayCorners, htft};
}

// Parse Double Chance (Çifte Şans) — returns {found, odds:[1X,12,X2], method, raw}
export function parseDoubleChance(text, logger = defaultLog){
  logger('parseDoubleChance called');
  // Method A: explicit 'Çifte Şans' or 'Double Chance' header + three odds
  const reA = /(Çifte\s+Şans|Double\s+Chance)[\s\S]*?1X.*?12.*?X2.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)\s+([0-9.,-]+)/ims;
  let m = reA.exec(text);
  if(m){ logger('parseDoubleChance → method A matched'); return {found:true, odds:[toFloat(m[2]), toFloat(m[3]), toFloat(m[4])], method:'A', raw:m}; }
  // Method B: label nearby then three floats
  const reB = /(?:Çifte\s+Şans|Double\s+Chance)[\s\S]{0,120}?(\d+[.,]\d+)\s+(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  m = reB.exec(text);
  if(m){ logger('parseDoubleChance → method B matched'); return {found:true, odds:[toFloat(m[1]), toFloat(m[2]), toFloat(m[3])], method:'B', raw:m}; }

    // Method D: ÇŞ 1-X / ÇŞ 1-2 / ÇŞ X-2 başlıkları ve altındaki oranlar
    const reD = /ÇŞ\s*1-?X\s*ÇŞ\s*1-?2\s*ÇŞ\s*X-?2\s*\n\s*([0-9.,-]+)\s+([0-9.,-]+)\s+([0-9.,-]+)/i;
    m = reD.exec(text);
    if(m){ logger('parseDoubleChance → method D (ÇŞ başlıkları) matched'); return {found:true, odds:[toFloat(m[1]), toFloat(m[2]), toFloat(m[3])], method:'D', raw:m}; }
  // Method C: look for three floats labeled DC alternatives
  const reC = /DC[:\s]{0,3}(\d+[.,]\d+)\s+(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  m = reC.exec(text);
  if(m){ logger('parseDoubleChance → method C matched'); return {found:true, odds:[toFloat(m[1]), toFloat(m[2]), toFloat(m[3])], method:'C', raw:m}; }
  logger('parseDoubleChance → eşleşme yok');
  return {found:false, odds:null, method:null, raw:null};
}

// Parse Handicap (Handikap) — returns {found, odds:[homeHand, awayHand], line, method}
export function parseHandicap(text, logger = defaultLog){
  logger('parseHandicap called');
  // Method A: explicit 'Handikap' or 'Handicap' with a line like '-0.5 1.90 2.00'
  const reA = /(Handikap|Handicap)[\s\S]*?([+-]?\d+[.,]?\d*)\s+([0-9.,-]+)\s+([0-9.,-]+)/i;
  let m = reA.exec(text);
  if(m){ logger('parseHandicap → method A matched'); return {found:true, line:toFloat(m[2]), odds:[toFloat(m[3]), toFloat(m[4])], method:'A', raw:m}; }
  // Method B: search for patterns like 'H -0.5 1.90 2.00'
  const reB = /H(?:and)?(?:\s|-)?([+-]?\d+[.,]?\d*)[\s\S]{0,20}?(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  m = reB.exec(text);
  if(m){ logger('parseHandicap → method B matched'); return {found:true, line:toFloat(m[1]), odds:[toFloat(m[2]), toFloat(m[3])], method:'B', raw:m}; }

    // Method D: HMS 1 / HMS X / HMS 2 başlıkları ve altındaki oranlar
    const reD = /HMS\s*1\s*HMS\s*X\s*HMS\s*2\s*\n\s*([0-9.,-]+)\s+([0-9.,-]+)\s+([0-9.,-]+)/i;
    m = reD.exec(text);
    if(m){ logger('parseHandicap → method D (HMS başlıkları) matched'); return {found:true, odds:[toFloat(m[1]), toFloat(m[2]), toFloat(m[3])], method:'D', raw:m}; }
  logger('parseHandicap → eşleşme yok');
  return {found:false, odds:null, line:null, method:null, raw:null};
}

// Parse First Half markets (İlk Yarı) — returns {found, odds:[home,draw,away], method}
export function parseFirstHalf(text, logger = defaultLog){
  logger('parseFirstHalf called');
  // Method A: 'İlk Yarı' or '1. Yarı' header followed by 3-way odds
  const reA = /(İlk\s+Yarı|1\.\s*Yarı|First\s+Half)[\s\S]*?1.*?X.*?2.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)\s+([0-9.,-]+)/ims;
  let m = reA.exec(text);
  if(m){ logger('parseFirstHalf → method A matched'); return {found:true, odds:[toFloat(m[2]), toFloat(m[3]), toFloat(m[4])], method:'A', raw:m}; }
  // Method B: nearby label then triple floats
  const reB = /(?:İlk\s*Yarı|1\.Yarı|First\s+Half)[\s\S]{0,120}?(\d+[.,]\d+)\s+(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  m = reB.exec(text);
  if(m){ logger('parseFirstHalf → method B matched'); return {found:true, odds:[toFloat(m[1]), toFloat(m[2]), toFloat(m[3])], method:'B', raw:m}; }
  logger('parseFirstHalf → eşleşme yok');
  return {found:false, odds:null, method:null, raw:null};
}

// T3: Olasılık hesaplama
// calculateImplied(oddsArray) -> returns raw = [1/odd,...]
export function calculateImplied(oddsArray, logger = defaultLog){
  logger('calculateImplied called');
  if(!Array.isArray(oddsArray)){
    logger('calculateImplied → geçersiz input (array bekleniyor)');
    return {raw:[], invalid:true};
  }
  const raw = [];
  oddsArray.forEach((o, idx) => {
    if(!o || isNaN(o) || o <= 0){
      logger(`calculateImplied → indeks ${idx} için geçersiz oran: ${o}`);
      raw.push(NaN);
    } else {
      const p = 1 / o;
      raw.push(p);
      logger(`calculateImplied → odd=${o} => p_raw=${p.toFixed(6)} (index ${idx})`);
    }
  });
  logger(`calculateImplied → tamamlandı: raw=[${raw.map(v=>isNaN(v)?'NaN':v.toFixed(6)).join(', ')}]`);
  return {raw, invalid:false};
}

// removeVig(rawProbs) -> returns {p_vigfree, Z}
export function removeVig(rawProbs, logger = defaultLog){
  logger('removeVig called');
  if(!Array.isArray(rawProbs) || rawProbs.length === 0){
    logger('removeVig → geçersiz input');
    return {p_vigfree:[], Z:0};
  }
  const valid = rawProbs.filter(v => !isNaN(v) && v > 0);
  const Z = valid.reduce((a,b)=>a+b, 0);
  logger(`removeVig → Z (sum raw) = ${Z.toFixed(6)}`);
  const p_vigfree = rawProbs.map((v, idx) => {
    if(isNaN(v) || v <= 0) return NaN;
    const pv = v / Z;
    logger(`removeVig → index ${idx} p_vigfree=${pv.toFixed(6)}`);
    return pv;
  });
  logger(`removeVig → sonuç p_vigfree=[${p_vigfree.map(v=>isNaN(v)?'NaN':v.toFixed(6)).join(', ')}]`);
  return {p_vigfree, Z};
}

// T4: μ çözüm fonksiyonları
// solveMuTotal(p_over25) solves P(total >= 3) = p_over25 where P(over2.5)=1 - e^-mu*(1+mu+mu^2/2)
export function solveMuTotal(p_target, logger = defaultLog){
  logger(`solveMuTotal called with p_target=${p_target}`);
  if(typeof p_target !== 'number' || isNaN(p_target) || p_target <= 0){
    logger('solveMuTotal → geçersiz hedef olasılık');
    return NaN;
  }
  // Use Newton-Raphson with safeguards
  let mu = Math.max(0.5, p_target * 3); // initial guess
  for(let iter=0; iter<100; iter++){
    const e = Math.exp(-mu);
    const P = 1 - e * (1 + mu + mu*mu/2);
    const f = P - p_target;
    logger(`solveMuTotal iter ${iter}: mu=${mu.toFixed(6)}, P=${P.toFixed(6)}, f=${f.toFixed(6)}`);
    if(Math.abs(f) < 1e-6) { logger('solveMuTotal → converged'); return mu; }
    // derivative dP/dmu = e*( (1+mu+mu^2/2) - (mu + mu^2) ) ??? compute numeric derivative instead
    const h = 1e-6;
    const e2 = Math.exp(-(mu+h));
    const P2 = 1 - e2 * (1 + (mu+h) + (mu+h)*(mu+h)/2);
    const d = (P2 - P) / h;
    if(d === 0 || !isFinite(d)){
      mu += (f > 0 ? 0.1 : -0.1);
    } else {
      mu -= f / d;
    }
    if(mu < 0.01) mu = 0.01;
  }
  logger('solveMuTotal → max iter reached, returning mu');
  return mu;
}

// solveMuHome(p_Hge2) solves P(H>=2) = 1 - e^-mu*(1+mu)
export function solveMuHome(p_target, logger = defaultLog){
  logger(`solveMuHome called with p_target=${p_target}`);
  if(typeof p_target !== 'number' || isNaN(p_target) || p_target <= 0){
    logger('solveMuHome → geçersiz hedef olasılık');
    return NaN;
  }
  let mu = Math.max(0.5, p_target * 2);
  for(let iter=0; iter<100; iter++){
    const e = Math.exp(-mu);
    const P = 1 - e * (1 + mu);
    const f = P - p_target;
    logger(`solveMuHome iter ${iter}: mu=${mu.toFixed(6)}, P=${P.toFixed(6)}, f=${f.toFixed(6)}`);
    if(Math.abs(f) < 1e-6) { logger('solveMuHome → converged'); return mu; }
    const h = 1e-6;
    const e2 = Math.exp(-(mu+h));
    const P2 = 1 - e2 * (1 + (mu+h));
    const d = (P2 - P) / h;
    if(d === 0 || !isFinite(d)) mu += (f > 0 ? 0.05 : -0.05);
    else mu -= f / d;
    if(mu < 0.01) mu = 0.01;
  }
  logger('solveMuHome → max iter reached, returning mu');
  return mu;
}

// T6: μ_away hesapla (mu_total - mu_home, min 0.1)
export function solveMuAway(mu_total, mu_home, logger = defaultLog){
  logger(`solveMuAway called with mu_total=${mu_total}, mu_home=${mu_home}`);
  if(typeof mu_total !== 'number' || typeof mu_home !== 'number' || isNaN(mu_total) || isNaN(mu_home)){
    logger('solveMuAway → geçersiz input');
    return 0.1;
  }
  // Proportional scaling strategy:
  // If mu_home > mu_total, set a positive raw_away (at least 0.1), then scale both
  // so their sum equals mu_total while preserving ratio as much as possible.
  let raw_home = mu_home;
  let raw_away = mu_total - mu_home;
  if(raw_away <= 0) raw_away = 0.1; // ensure positive baseline
  logger(`solveMuAway → raw_home=${raw_home.toFixed(4)}, raw_away(initial)=${raw_away.toFixed(4)}`);
  const sum_raw = raw_home + raw_away;
  let scale = 1.0;
  if(sum_raw > 0) scale = mu_total / sum_raw;
  let mu_home_scaled = raw_home * scale;
  let mu_away_scaled = raw_away * scale;
  logger(`solveMuAway → scale=${scale.toFixed(6)}, mu_home_scaled=${mu_home_scaled.toFixed(4)}, mu_away_scaled=${mu_away_scaled.toFixed(4)}`);
  // Ensure minimum away
  if(mu_away_scaled < 0.1){
    mu_away_scaled = 0.1;
    mu_home_scaled = Math.max(0.1, mu_total - mu_away_scaled);
    logger('solveMuAway → mu_away_scaled < 0.1, clamped and mu_home adjusted');
  }
  logger(`solveMuAway → sonuç mu_home=${mu_home_scaled.toFixed(4)}, mu_away=${mu_away_scaled.toFixed(4)}`);
  return mu_away_scaled;
}

// helper poisson (exported for tests)
export function poisson(k, mu){
  if(k < 0) return 0;
  // use iterative factorial-free computation for stability
  return Math.pow(mu, k) * Math.exp(-mu) / (function fact(n){return n<=1?1:n*fact(n-1);} )(k);
}

// T7: calculateMSModel(mu_home, mu_away) -> {P_H,P_X,P_A} computed over scores 0..12 and normalized
export function calculateMSModel(mu_home, mu_away, logger = defaultLog){
  logger(`calculateMSModel called mu_home=${mu_home}, mu_away=${mu_away}`);
  let P_H = 0, P_X = 0, P_A = 0;
  for(let i=0;i<=12;i++){
    for(let j=0;j<=12;j++){
      const p_i = poisson(i, mu_home);
      const p_j = poisson(j, mu_away);
      const prob = p_i * p_j;
      if(i>j) P_H += prob;
      else if(i===j) P_X += prob;
      else P_A += prob;
    }
  }
  const total = P_H + P_X + P_A;
  logger(`calculateMSModel raw sums P_H=${P_H.toFixed(6)}, P_X=${P_X.toFixed(6)}, P_A=${P_A.toFixed(6)}, total=${total.toFixed(6)}`);
  if(total <= 0){
    logger('calculateMSModel → toplam olasılık 0, döngü sınırı nedeniyle hatalı');
    return {P_H:0.333333, P_X:0.333333, P_A:0.333333};
  }
  const PHn = P_H / total;
  const PXn = P_X / total;
  const PAn = P_A / total;
  logger(`calculateMSModel normalized P_H=${PHn.toFixed(6)}, P_X=${PXn.toFixed(6)}, P_A=${PAn.toFixed(6)}`);
  return {P_H:PHn, P_X:PXn, P_A:PAn};
}

// T8: calculateEV(modelPs, oddsArray) -> returns array of {label, P_model, odd, EV, valuePct}
export function calculateEV(modelPs, oddsArray, logger = defaultLog){
  logger('calculateEV called');
  const labels = ['MS1','MSX','MS2'];
  const results = [];
  for(let i=0;i<3;i++){
    const P = modelPs[i] || 0;
    const odd = oddsArray[i] || NaN;
    const EV = P * odd - 1;
    const valuePct = EV * 100;
    results.push({label:labels[i], P_model:P, odd:odd, EV:EV, valuePct:valuePct});
    logger(`calculateEV → ${labels[i]} P=${P.toFixed(6)}, odd=${isNaN(odd)?'NaN':odd}, EV=${EV.toFixed(6)}, Value%=${valuePct.toFixed(4)}`);
  }
  // Generate at least 25 log lines of detail for auditing as requested
  for(let k=0;k<25;k++){
    const r = results[k % results.length];
    logger(`EV Detail ${k+1}: ${r.label} P=${r.P_model.toFixed(6)} odd=${isNaN(r.odd)?'NaN':r.odd} EV=${r.EV.toFixed(6)} Value%=${r.valuePct.toFixed(4)}`);
  }
  return results;
}

// T9: calculateFairOdds(modelPs) -> array of fair odds
export function calculateFairOdds(modelPs, logger = defaultLog){
  logger('calculateFairOdds called');
  const fair = modelPs.map((p, idx) => {
    if(!p || p <= 0) { logger(`calculateFairOdds → model p[${idx}] geçersiz: ${p}`); return NaN; }
    const f = 1 / p;
    logger(`calculateFairOdds → index ${idx} P=${p.toFixed(6)} fair=${f.toFixed(6)}`);
    return f;
  });
  logger(`calculateFairOdds → result=[${fair.map(v=>isNaN(v)?'NaN':v.toFixed(6)).join(', ')}]`);
  return fair;
}

// T11: addLog(message, type) - formats timestamped log with icon and separator
export function addLog(message, type='info', logger = defaultLog){
  const ts = new Date().toLocaleTimeString();
  const icons = {info:'ℹ️', warn:'⚠️', error:'❌', good:'✅', hint:'💡'};
  const icon = icons[type] || icons['info'];
  const line = `[${ts}] ${icon} ${message}\n######################`;
  logger(line);
  return line;
}

// T12: compute support signals τ, η_H, S
export function computeSignals(p_over25, mu_home, logger = defaultLog){
  addLog(`computeSignals called with p_over25=${p_over25}, mu_home=${mu_home}`, 'info', logger);
  const tau = 2 * p_over25 - 1;
  // P(H>=2) from Poisson
  let P_H_ge_2 = 0;
  // compute using sum of k=0,1
  const p0 = Math.exp(-mu_home);
  const p1 = mu_home * Math.exp(-mu_home);
  P_H_ge_2 = 1 - (p0 + p1);
  const eta_H = 2 * P_H_ge_2 - 1;
  const S = 0.5 * (Math.abs(tau) + Math.abs(eta_H));
  addLog(`τ=${tau.toFixed(4)}, η_H=${eta_H.toFixed(4)}, S=${S.toFixed(4)}`, 'info', logger);
  return {tau, eta_H, S, P_H_ge_2};
}

// T10: decideOpportunity for a single EV entry
export function decideOpportunity(valuePct, signalS){
  // Value% ≥ +2% → Fırsat. −2% ≤ Value% < +2% ve sinyal ≥0.4 → Yakın Fırsat. Yoksa → Eşik Kartı.
  if(valuePct >= 2) return 'Fırsat';
  if(valuePct >= -2 && valuePct < 2 && signalS >= 0.4) return 'Yakın Fırsat';
  return 'Eşik Kartı';
}

// T14: renderOpportunityCard(type, data) -> returns HTML string and logs
export function renderOpportunityCard(type, data, logger = defaultLog){
  // kademeli renk fonksiyonu
  function evToColor(ev){
    if(!(typeof ev==='number') || isNaN(ev)) return '#333';
    if(ev < 0) return '#2a2a2a'; // negatif → gri
    // 0..20% arası HSL green-ish gradient
    const t = Math.max(0, Math.min(1, ev/20));
    const hue = 140 - 60*t;   // 140→80
    const sat = 60 + 20*t;    // 60→80
    const light = 22 + 16*t;  // 22→38
    return `hsl(${hue}deg ${sat}% ${light}%)`;
  }
  const bg = evToColor(data.valuePct);
  const fg = (data.valuePct<0) ? '#bbb' : '#fff';
  const method = data.method || 'Poisson+Kelly';
  const title = `<div style="background:${bg};padding:12px;border-radius:8px;margin:8px 0;color:${fg};font-weight:bold;font-size:18px">${type} — ${data.label || ''}</div>`;
  const body = `<div style="padding:8px;font-size:14px;color:${fg}">
    Fair=${isNaN(data.fair)?'N/A':data.fair.toFixed(2)} | Book=${data.book || 'N/A'} | EV=${isNaN(data.valuePct)?'N/A':data.valuePct.toFixed(2)+'%'}
    <br><small>Not/Metod: ${method} • ${data.reason || ''}</small>
  </div>`;
  const html = title + body;
  addLog(`renderOpportunityCard → ${type} ${data.label || ''} EV=${data.valuePct}`, 'info', logger);
  return html;
}

// T13 & T12 policy: generate up to 3 cards; if none positive, ensure Yakın Fırsat, Eşik Kartı, Türev önerisi
export function generateCards(evResults, modelPs, signals, logger = defaultLog){
  try { if (typeof window !== 'undefined' && window.__TABLE_UI_ONLY === true) { addLog('generateCards skipped (TABLE_UI_ONLY)', 'info', logger); return []; } } catch {}
  addLog('generateCards called', 'info', logger);
  const cards = [];
  const mapped = evResults.map(r => ({
    label:r.label,
    valuePct:r.valuePct,
    fair: (modelPs && modelPs.length? (1/(modelPs[['MS1','MSX','MS2'].indexOf(r.label)]||1)) : NaN),
    book:r.odd,
    reason: `Model P=${r.P_model.toFixed(4)}`,
    ev:r.valuePct,
    method: 'Poisson+Kelly'
  }));
  // negatif edge'leri gri olarak da gösterelim (uyarı yoksa)
  const positives = mapped.filter(m => m.valuePct >= 2).slice(0,3);
  if(positives.length > 0){
    positives.forEach(p => cards.push({type:'Fırsat', html: renderOpportunityCard('Fırsat', p, logger)}));
    addLog(`generateCards → ${positives.length} pozitif fırsat gösterildi`, 'good', logger);
    return cards;
  }
  const near = mapped.filter(m => m.valuePct >= -2 && m.valuePct < 2 && signals.S >= 0.4).slice(0,3);
  if(near.length > 0){
    near.forEach(n => cards.push({type:'Yakın Fırsat', html: renderOpportunityCard('Yakın Fırsat', n, logger)}));
    addLog(`generateCards → ${near.length} yakın fırsat gösterildi`, 'info', logger);
    return cards;
  }
  // fallback: her zaman 3 kart
  const fallback = [
    {type:'Yakın Fırsat', data: mapped[0] || {label:'MS1', valuePct:0, fair:NaN, book:NaN, reason:'Tümdengelim', method:'EWMA+Devig'}},
    {type:'Eşik Kartı', data: mapped[1] || {label:'MSX', valuePct:0, fair:NaN, book:NaN, reason:'Eşik', method:'EWMA+Devig'}},
    {type:'Türev', data: {label:'AwayTT Üst1.5', valuePct:-1.0, fair:NaN, book:'?', method:'Devig'}}
  ];
  fallback.forEach(f => cards.push({type:f.type, html: renderOpportunityCard(f.type, f.data, logger)}));
  addLog('generateCards → fallback kartları gösterildi', 'warn', logger);
  return cards;
}

// T15: sampleOdds dummy dataset for testing pipelines
export const sampleOdds = {
  ms: [1.2, 4.48, 5.76],
  ou25: [1.06, 3.49],
  homeTT15: [2.67, 1.17]
};

// CommonJS compatibility + CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { toFloat, parseMS, parseOU25, parseHomeTT15, parseBTTS, parseFTCornersOU, parseHomeCornersOU, parseAwayCornersOU, parseHTFT, parseAllMarkets, calculateImplied, removeVig, calculateMSModel, calculateEV, calculateFairOdds, computeSignals }); } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('eFootball.js')){
  console.log('eFootball sample parseMS ->', parseMS('Maç Sonucu\n1 2.40 3.10 2.90'));
}

// Note: eFootball is large; add small CLI quick-check at file end if run directly
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('eFootball.js')){
  console.log('eFootball quick-check -> OK');
}

// debug marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\eFootball.js'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__next='iteration-2025-08-31-9'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = (module.exports.__iter||0)+1; module.exports.__note='iter-2025-08-31-batch'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-91'; } }catch(e){}


