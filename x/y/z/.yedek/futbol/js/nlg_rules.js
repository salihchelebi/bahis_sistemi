export function scenarioKey(row){
  const m = String(row['ANABAHİS ADI']||row.market||'').toLowerCase();
  const bet = String(row['BAHİS ADI']||row.selection||'').toLowerCase();
  const evpct = (Number.isFinite(+row['EV(%)']) ? +row['EV(%)'] : (Number.isFinite(+row.edge)? +row.edge : 0));
  const btts = /btts|karşılıklı/.test(m) || /btts|kg/.test(bet) ? 'yes':'no';

  // 21 bahis türü — regex → tag eşlemesi
  const MARKET_RULES = [
    // 1) Birinci Yarı Çifte Şans
    { tag:'1H-DC', re:/(birinci|ilk)\s*yar[ıi].*çifte\s*şans|1\s*\.?\s*y[ıi]r[ıi].*çifte|1h.*double\s*chance|ht.*double\s*chance|dc.*(1h|ht)/i },
    // 2) Birinci Yarı Gol
    { tag:'1H-G', re:/(birinci|ilk)\s*yar[ıi].*gol|1\s*\.?\s*y[ıi]r[ıi].*gol|1h.*(goal|goals)|ht.*(goal|goals)/i },
    // 3) Birinci Yarı Korner Aralığı
    { tag:'1H-CRANGE', re:/(birinci|ilk)\s*yar[ıi].*korner.*(aral[ıi]k|range)|1h.*corner.*range|ht.*corner.*range/i },
    // 4) Çifte Şans (FT)
    { tag:'DC', re:/çifte\s*şans|double\s*chance|\b(1x|x2|12)\b/i },
    // 5) Deplasman Korner Alt/Üst
    { tag:'AWAY-CORNER-OU', re:/deplasman.*korner.*(alt|üst|over|under)|away.*corners?.*(over|under)/i },
    // 6) Deplasman Gol
    { tag:'AWAY-G', re:/deplasman.*gol|away\s*(team\s*)?goals?/i },
    // 7) Deplasman Her iki Yarıyı da Kazanır
    { tag:'AWAY-WW', re:/deplasman.*(her\s*iki\s*yar[ıi]|both\s*halves).*(kazan|win)/i },
    // 8) En Çok Gol Olacak Yarı
    { tag:'MOSTGOALHALF', re:/en\s*çok\s*gol\s*olacak\s*yar[ıi]|highest\s*scoring\s*half/i },
    // 9) En Çok Korner
    { tag:'MOSTCORNER', re:/en\s*çok\s*korner|most\s*corners?/i },
    // 10) Ev Sahibi Korner Alt/Üst
    { tag:'HOME-CORNER-OU', re:/ev\s*sahibi.*korner.*(alt|üst|over|under)|home.*corners?.*(over|under)/i },
    // 11) Ev Sahibi Gol
    { tag:'HOME-G', re:/ev\s*sahibi.*gol|home\s*(team\s*)?goals?/i },
    // 12) Ev Sahibi Her iki Yarıyı da Kazanır
    { tag:'HOME-WW', re:/ev\s*sahibi.*(her\s*iki\s*yar[ıi]|both\s*halves).*(kazan|win)/i },
    // 13) Handikap (AH/Spread)
    { tag:'HND', re:/handikap|handicap|asian\s*handicap|\bah\b|spread/i },
    // 14) Hangi Takım En Çok Korner Olacak
    { tag:'WHICH-MOST-CORNER', re:/hangi\s*tak[ıi]m.*en\s*çok\s*korner|which\s*team.*most\s*corners?/i },
    // 15) İkinci Yarı Sonucu
    { tag:'2H-MS', re:/(ikinci|2)\s*yar[ıi].*(sonuç|result)|2h\s*(result|1x2)|ht2\s*result/i },
    // 16) İlk Yarı Maç Skoru (HT Correct Score)
    { tag:'1H-CS', re:/(ilk|birinci)\s*yar[ıi].*(ma[çc]\s*skoru|correct\s*score)|ht\s*correct\s*score/i },
    // 17) Karşılıklı Gol (BTTS)
    { tag:'BTTS', re:/karşılıklı\s*gol|both\s*teams\s*to\s*score|btts|\bkg\b/i },
    // 18) Maçın Geri Kalanını Kim Kazanır
    { tag:'REMAIN-MS', re:/ma[çc][ıi]n\s*geri\s*kalan[ıi].*kim\s*kazan[ıi]r|who\s*will\s*win\s*the\s*rest|result\s*of\s*remaining/i },
    // 19) Maç Sonucu (FT 1x2)
    { tag:'MS', re:/ma[çc]\s*sonucu|match\s*result|\b1x2\b/i },
    // 20) Toplam Gol (Over/Under)
    { tag:'OU', re:/toplam\s*gol|over\/?under|\bo\/u\b|over\s*\d+(\.\d+)?|under\s*\d+(\.\d+)?/i },
    // 21) Toplam Korner Aralığı
    { tag:'CORNER-RANGE', re:/toplam\s*korner\s*aral[ıi]ğ[ıi]|total\s*corner\s*range/i }
  ];

  const partsSet = new Set();

  // Market kuralları: hem ana başlık hem seçim metninde ara
  for (const rule of MARKET_RULES) {
    if (rule.re.test(m) || rule.re.test(bet)) partsSet.add(rule.tag);
  }

  // EV koşulları
  if (evpct >= 10) partsSet.add('posEV>=10');
  else if (evpct >= 5) partsSet.add('posEV>=5');
  else if (evpct <= -5) partsSet.add('negEV<=-5');
  else partsSet.add('flatEV');

  // BTTS etiketi (evvelce var; yine de sinyal olarak ekle)
  partsSet.add(`BTTS:${btts}`);

  return Array.from(partsSet).join('|');
}

// CommonJS compatibility + CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { scenarioKey }); } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('nlg_rules.js')){
  console.log('nlg_rules sample ->', scenarioKey({ market:'MS', selection:'MS1' }));
}
// debug marker
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__file = 'c:\\codes\\bahis\\futbol\\js\\nlg_rules.js'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__lastTouchedBy = 'iteration-2025-08-31-3'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__processed_by = 'copilot-2025-08-31'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_minor = (module.exports.__iter_minor||0) + 1; module.exports.__tag='iter-2025-08-31-14'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-93'; } }catch(e){}
