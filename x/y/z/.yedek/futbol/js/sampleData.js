// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: sd.js
// Konum: C:\codes\bahis\futbol\js\sd.js
// sd.js — Örnek oran metni (ES Module)

// 📌 15 maddelik amaç açıklaması
// 1. HTML veya metin tabanlı bahis tablolarından verileri ayrıştırmak.
// 2. Maç başlangıç saatini (örnek: 18:00) güvenilir şekilde yakalamak.
// 3. Takım adlarının yapısal olarak değişkenliğine rağmen doğru eşleştirmek.
// 4. Unicode karakterleri ve aksanlı isimleri (Örn: Kuşadası, Atlético) desteklemek.
// 5. NBSP, uzun tire gibi karakterleri normalize etmek.
// 6. Oran değerlerinin (örnek: 3.71, 1.56) başladığı yeri tanımak.
// 7. "Ev Takımı - Deplasman Takımı" şeklindeki yapıyı ayıklamak.
// 8. Satır başı-satır sonu gibi biçimsel bozukluklardan etkilenmemek.
// 9. Yorum satırı, skor bilgisi gibi karma verilerle karışmamak.
// 10. Regex ile minimum belirsizlikle maksimum doğruluk sağlamak.
// 11. Satırdan alınan tüm verileri bir JSON objesi olarak döndürmek.
// 12. Oranları ayırmak yerine takımları net olarak tespit etmeye odaklanmak.
// 13. Olmadıysa bile en esnek C regex’i ile yine de tespit denemek.
// 14. Satırdan alınan bilgileri başka sistemlere (veritabanı, analiz motoru) taşımaya uygun hale getirmek.
// 15. Kodun sd.js içinde yeniden kullanılabilir, modüler ve sade şekilde saklanması.


export const SampleData = {
  text: `
Lig: Süper Lig | Maç: TakımA vs TakımB | Tarih: 2025-08-28

# 1) MAÇ SONUCU (MS / 1X2)
MS: 1 2.05 | X 3.20 | 2 3.60
1X2: 1=2.05, X=3.20, 2=3.60
MS1 2.05, MSX 3.20, MS2 3.60
Çifte Şans: 1X 1.34 | 12 1.40 | X2 1.65

# 2) TOPLAM GOL (OU 2.5)
OU 2.5: Over 1.95 | Under 1.85
Üst/Alt 2.5: Üst 1.95, Alt 1.85
Toplam 2.5 Üst 1.95 Alt 1.85

# 3) TAKIM TOPLAMI (TT)
Ev Gol 1.5: Üst 2.10 | Alt 1.70
Home Team Over/Under 1.5: Over 2.10 | Under 1.70
Away Team O/U 1.5: Over 3.10 | Under 1.35

# 4) EK PİYASALAR (çeşitli yazımlar)
Handikap 0:1 — Ev 1.85 | Deplasman 1.95
İlk Yarı MS: 1 2.70 | X 2.00 | 2 3.40

# 5) SİZİN SAĞLADIĞINIZ EK BLOKLAR
1.Y Çifte Şans: 1-Y 1-X | 1-Y 1-2 | 1-Y X-2
Değer: 2.08

Çifte Şans
ÇŞ 1-X | ÇŞ 1-2 | ÇŞ X-2
1.10 | 1.20 | 2.00

Ev Sahibi 0,5 Gol Alt/Üst
Alt 1.94 | Üst 1.35

Ev Sahibi 1,5 Gol Alt/Üst
Alt 1.68 | Üst 1.51

Ev Sahibi 2,5 Gol Alt/Üst
Alt - | Üst 4.09

Deplasman 0,5 Gol Alt/Üst
Alt 2.00 | Üst 1.32

Deplasman 1,5 Gol Alt/Üst
Alt 1.07 | Üst 3.15

Ev Sahibi 1.Y 0,5 Gol Alt/Üst
Alt - | Üst 3.59

Ev Sahibi 1.Y 1,5 Gol Alt/Üst
Alt - | Üst -

Deplasman 1.Y 0,5 Gol Alt/Üst
Alt - | Üst -

En Çok Gol Olacak Yarı
1. Y 2.56 | Eşit 3.55 | 2. Y 1.80

2. Yarı Sonucu
2.Y 1 1.48 | 2.Y X 2.85 | 2.Y 2 4.95

Maçın Geri Kalanını Kim Kazanır
1 1.98 | X 3.01 | 2 2.32

Toplam Gol Aralığı
0-1 Gol 5.61 | 2-3 Gol 2.00 | 4-5 Gol 2.44 | 6+ Gol 5.29

TÜMÜ / Tüm Marketler
1.01 | 2.02 | 3.03

Maç Sonucu Hesapla
MS 1 1.20 | MS X 4.48 | MS 2 5.76
  `.trim(),
  meta: { source: "sd.js", locale: "tr", version: "v1" }
};

// 1) Normalizasyon yardımcıları
export function normalizeLine(s) {
  return String(s ?? '')
    .replace(/\u00A0/g, ' ')                    // NBSP -> space
    .replace(/[\u2010-\u2015\u2212]/g, '-')     // tüm dash’leri '-' yap
    .replace(/[ ]{2,}/g, ' ')                   // çoklu space -> tek
    .trim();
}

// 2) Çok-aşamalı regex’ler (Unicode destekli)
export const RX = {
  // A: Saat + Ev - Dep + (hemen sonra oranlar başlıyor gibi)
  // örn: "18:00 Kuopion - Midtjylland 3.71 3.52 1.56"
  A: /^\s*(?<time>\d{1,2}[:.]\d{2})\s+(?<home>[\p{L}\p{M}\p{N} .'’\-&()]+?)\s*-\s*(?<away>[\p{L}\p{M}\p{N} .'’\-&()]+?)(?=\s+\d+(?:[.,]\d+)\b)/u,

  // B: Saat + Ev - Dep + satır sonu (oran yoksa)
  // örn: "18:00 Kuopion - Midtjylland"
  B: /^\s*(?<time>\d{1,2}[:.]\d{2})\s+(?<home>[\p{L}\p{M}\p{N} .'’\-&()]+?)\s*-\s*(?<away>[\p{L}\p{M}\p{N} .'’\-&()]+)\s*$/u,

  // C: En esnek: Saat + (her şey) - (her şey) + opsiyonel çöp
  // oran görünce orada kesmek için temkinli dururuz; yoksa tüm satırı alırız.
  C: /^\s*(?<time>\d{1,2}[:.]\d{2})\s+(?<rest>.+)$/u,

  // Oran lookahead’i: boşluk + 1+ rakam + .|, + 1+ rakam
  ODDS_LA: /\s+\d+(?:[.,]\d+)\b/u
};

// 3) Ana ayrıştırıcı
export function parseFixtureLine(raw) {
  const line = normalizeLine(raw);
  if (!line) return null;

  // A dene
  let m = line.match(RX.A);
  if (m) return { time: m.groups.time, home: m.groups.home.trim(), away: m.groups.away.trim(), mode: 'A' };

  // B dene
  m = line.match(RX.B);
  if (m) return { time: m.groups.time, home: m.groups.home.trim(), away: m.groups.away.trim(), mode: 'B' };

  // C dene: "time + rest"
  m = line.match(RX.C);
  if (m) {
    const rest = m.groups.rest;

    // Oran başlıyor mu? (örn: " Ev - Dep 3.71 3.52 1.56")
    const cutIdx = rest.search(RX.ODDS_LA);
    const onlyTeams = cutIdx > -1 ? rest.slice(0, cutIdx) : rest;

    // Şimdi "Ev - Dep" ayır (takım isminde '-' olabilir)
    const parts = onlyTeams.split(/\s-\s/);
    if (parts.length >= 2) {
      const home = parts[0].trim();
      const away = parts.slice(1).join(' - ').trim();
      if (home && away) {
        return { time: m.groups.time, home, away, mode: 'C' };
      }
    }
  }

  // Bulunamazsa null
  return null;
}

// 4) Metin içinden birden fazla fikstürü yakalamak için yardımcı
export function parseAllFixturesFromText(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const out = [];
  for (const ln of lines) {
    const r = parseFixtureLine(ln);
    if (r) out.push(r);
  }
  return out;
}

// CommonJS compatibility + CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_marker = true; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports = module.exports || {}; Object.assign(module.exports, { SampleData, normalizeLine, RX, parseFixtureLine, parseAllFixturesFromText }); } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-12:30'; module.exports.__edited_by='iter-batch-49'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-10:10'; module.exports.__edited_by='iter-batch-42'; } } catch(e) {}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = (module.exports.__iter||0)+1; module.exports.__note='iter-2025-08-31-batch'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-12:45'; module.exports.__edited_by='iter-batch-50'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-12:55'; module.exports.__edited_by='iter-batch-51'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-13:10'; module.exports.__edited_by='iter-batch-52'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-16:10'; module.exports.__edited_by='iter-batch-62'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:05'; module.exports.__edited_by='iter-batch-78'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-21:20'; module.exports.__edited_by='iter-batch-79'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-22:10'; module.exports.__edited_by='iter-batch-82'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:30'; module.exports.__edited_by='iter-batch-90'; } }catch(e){}
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('sd.js')){
  console.log('sd.js sample -> lines:', SampleData.text.split('\n').slice(0,6).length);
}

/* =========================
   Nesine “Rekabet Geçmişi” Ayrıştırıcıları
   ========================= */

// Takım adı normalize (Unicode koruyarak sadeleştir)
function normalizeName(s) {
  return normalizeLine(s).replace(/\s+/g, ' ').trim();
}

function isDateLine(s) {
  return /^\d{2}\.\d{2}\.\d{4}$/.test(normalizeLine(s));
}

function parseScore(s) {
  const m = normalizeLine(s).match(/^(?<h>\d+)\s*-\s*(?<a>\d+)$/);
  if (!m) return null;
  const sh = parseInt(m.groups.h, 10);
  const sa = parseInt(m.groups.a, 10);
  const outcome = sh === sa ? 'D' : (sh > sa ? 'H' : 'A');
  return { sh, sa, outcome };
}

function isNoiseLine(s) {
  const t = normalizeLine(s);
  if (!t) return true;
  const NOISE = new Set([
    'Özet','Puan Tablosu','Rekabet Geçmişi','Son Maçlar','Kadrolar','Sakat & Cezalı',
    'Korner & Kart','Hakem','LİG','TARİH','MS','İY','1','X','2','Alt','Üst',
    'TÜMÜ','Tüm Marketler','Maç Sonucu Hesapla'
  ]);
  if (NOISE.has(t)) return true;
  if (/^İddaa oranlarına erişilememektedir/i.test(t)) return true;
  return false;
}

// Nesine bloklarını satır satır parse et
export function parseNesineH2H(text) {
  const linesRaw = String(text ?? '').split(/\r?\n/);
  const lines = linesRaw.map(normalizeLine).filter(l => l !== '');
  const matches = [];
  let i = 0;

  while (i < lines.length) {
    // Tarih bul
    if (!isDateLine(lines[i])) { i++; continue; }
    const date = lines[i];         // dd.mm.yyyy
    const home = normalizeName(lines[i + 1] || '');
    const away = normalizeName(lines[i + 2] || '');
    const scoreLine = normalizeLine(lines[i + 3] || '');
    const score = parseScore(scoreLine); // null olabilir ('-' ise)

    if (home && away) {
      matches.push({
        comp: !isNoiseLine(lines[i - 1] || '') ? lines[i - 1] : null,
        date,
        home,
        away,
        scoreHome: score ? score.sh : null,
        scoreAway: score ? score.sa : null,
        outcome: score ? score.outcome : 'NA' // NA: skor yok
      });
    }

    // İleri atla (tarih + home + away + skor satırı)
    i += 4;
    // Sonraki satırlar oran olabilir; “İddaa…” ya da sayı bloklarını atla
    while (i < lines.length && !isDateLine(lines[i])) {
      const t = lines[i];
      // Oran satırı örneği: "1.27", "4.07", "5.18" gibi sadece sayılar
      if (/^\d+(?:[.,]\d+)?(?:\s+\d+(?:[.,]\d+)?)*$/.test(t)) { i++; continue; }
      if (/^İddaa oranlarına erişilememektedir/i.test(t)) { i++; continue; }
      // Başka bir blok başlığı geldiyse kır
      if (!t || isDateLine(t)) break;
      i++;
    }
  }

  // İki takım adını çıkar (benzersiz)
  const teamSet = new Set();
  for (const m of matches) { teamSet.add(m.home); teamSet.add(m.away); }
  const teams = Array.from(teamSet).slice(0, 2);

  return { teams, matches };
}

// H2H özet (kim ne kadar kazanmış/beraberlik)
export function computeH2HSummary(h2h) {
  const { teams = [], matches = [] } = h2h || {};
  if (teams.length < 2) {
    // takımlar eksikse maçlardan türet
    const set = new Set();
    for (const m of matches) { set.add(m.home); set.add(m.away); }
    h2h.teams = Array.from(set).slice(0, 2);
  }
  const [A, B] = h2h.teams || [];
  let aWins = 0, bWins = 0, draws = 0, played = 0;

  for (const m of matches) {
    if (m.outcome === 'NA') continue;
    played++;
    if (m.outcome === 'D') draws++;
    else if (m.outcome === 'H') {
      if (m.home === A) aWins++; else if (m.home === B) bWins++;
    } else if (m.outcome === 'A') {
      if (m.away === A) aWins++; else if (m.away === B) bWins++;
    }
  }
  return {
    teams: [A, B],
    totalPlayed: played,
    wins: { [A || 'A']: aWins, [B || 'B']: bWins },
    draws
  };
}

// UI tarafı için basit kontrol kancası: veri yoksa uyarı döndür
export function ifNoH2HWarn(text, onWarn) {
  const h2h = parseNesineH2H(text);
  const hasData = (h2h.matches || []).some(m => m.outcome !== 'NA');
  if (!hasData && typeof onWarn === 'function') {
    onWarn('Rekabet geçmişi verileri yazılmadı');
  }
  return h2h;
}

// Test kolaylığı (manuel çağırın)
// export function testNesineSample(t) {
//   const h2h = parseNesineH2H(t || SampleData.text);
//   const sum = computeH2HSummary(h2h);
//   return { h2h, sum };
// }

// ========== NESINE GENİŞLETİLMİŞ REGEX/PARSER ==========

// 0) Yardımcılar
function splitTokens(line) {
  // Tab öncelikli, değilse çoklu boşluk
  const t = line.replace(/\u00A0/g, ' ').trim();
  const byTab = t.split('\t').filter(Boolean);
  if (byTab.length > 1) return byTab;
  return t.split(/\s{2,}|\s+/).filter(Boolean);
}
function toOddOrNull(tok) {
  if (!tok || tok === '-' || tok === '—') return null;
  const v = parseFloat(String(tok).replace(',', '.'));
  return Number.isFinite(v) ? v : null;
}
function isOddsRow(line) {
  const toks = splitTokens(line);
  if (!toks.length) return false;
  let numericOrDash = 0;
  for (const x of toks) {
    if (x === '-' || /^\d+(?:[.,]\d+)?$/.test(x)) numericOrDash++;
  }
  // En az iki token ve çoğu sayı/-
  return numericOrDash >= Math.max(2, Math.ceil(toks.length * 0.66));
}
function isSelectionRow(line) {
  // İçinde harf olan, 2+ token isim satırı
  const toks = splitTokens(line);
  if (toks.length < 2) return false;
  return toks.some(t => /[A-Za-zÇĞİÖŞÜãâêîôûıçğöşü]/i.test(t));
}

// 1) Sat, Takımlar regex (genel kopya)
const RXN = {
  TIME: /^\s*(?<time>\d{1,2}[:.]\d{2})\s*$/,
  TEAMS: /^\s*(?<home>[\p{L}\p{M}\p{N} .'’\-&()]+?)\s*-\s*(?<away>[\p{L}\p{M}\p{N} .'’\-&()]+?)\s*$/u,
  // Kompakt kopya (“takım skor takım”)
  COMPACT: /^\s*(?<home>[\p{L}\p{M}\p{N} .'’\-&()]+?)\s+(?<hs>\d+)\s*-\s*(?<as>\d+)\s+(?<away>[\p{L}\p{M}\p{N} .'’\-&()]+?)\s*$/u,
  HT: /İY[:\s]+(?<h>\d+)\s*-\s*(?<a>\d+)/i
};

// 2) Pazar başlıkları (anahtar eşleme)
const MARKET_HDRS = [
  { key: 'MS',   rx: /^Maç Sonucu$/i,                 defaultSelections: ['MS 1','MS X','MS 2'] },
  { key: 'CS',   rx: /^Çifte Şans$/i,                 defaultSelections: ['ÇŞ 1-X','ÇŞ 1-2','ÇŞ X-2'] },
  { key: 'HMS',  rx: /^Handikaplı Maç Sonucu \((?<hcap>-?\d+:\d+)\)$/i, defaultSelections: ['HMS 1','HMS X','HMS 2'] },
  { key: 'MSKG', rx: /^Maç Sonucu ve Karşılıklı Gol$/i },
  { key: 'IYMS', rx: /^(1\.\s*Yarı\s*Sonucu|1\. Yarı Sonucu)$/i, defaultSelections: ['1.Y 1','1.Y X','1.Y 2'] },
  { key: 'IYCS', rx: /^1\.\s*Yarı\s*Çifte\s*Şans$/i,  defaultSelections: ['1.Y 1-X','1.Y 1-2','1.Y X-2'] },
  { key: 'KG',   rx: /^Karşılıklı Gol$/i,             defaultSelections: ['Var','Yok'] },
  { key: 'OU',   rx: /^(\d,\d|\d\.\d|\d)\s*Gol\s*Alt\/Üst$|^Maç Sonucu Alt\/Üst$/i }, // genel OU blokları
  { key: 'OUH',  rx: /^Taraf Alt\/Üst$/i },            // taraf OU üst başlığı (alt satırlarda varyantlar)
  { key: 'TG',   rx: /^Toplam Gol(?: Aralığı)?$/i },   // aralıklar
  { key: 'HY',   rx: /^Yarı Sonucu$|^2\.\s*Yarı Sonucu$/i },
  { key: 'IYMSKG', rx: /^1\.\s*Yarı Sonucu ve 1\.\s*Yarı Karşılıklı Gol$/i }
];

// 3) Genel liste parser: saat → takımlar → pazarlar
export function parseNesineMarkets(text) {
  const lines = String(text ?? '').split(/\r?\n/).map(s => s.replace(/\u00A0/g,' ').trim()).filter(s => s !== '');
  const out = { fixture: {}, markets: [] };

  // Saat ve takımlar
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i];
    const tm = t.match(RXN.TIME);
    if (tm && !out.fixture.time) {
      out.fixture.time = tm.groups.time.replace('.', ':');
      // Takımlar (bir sonraki veya iki sonraki satır)
      for (let j = i + 1; j <= i + 3 && j < lines.length; j++) {
        const tt = lines[j];
        const mm = tt.match(RXN.TEAMS);
        if (mm) {
          out.fixture.home = mm.groups.home.trim();
          out.fixture.away = mm.groups.away.trim();
          i = j; // ilerlet
          break;
        }
      }
      continue;
    }
    // Kompakt kopya (takım skor takım)
    const cm = t.match(RXN.COMPACT);
    if (cm && (!out.fixture.home || !out.fixture.away)) {
      out.fixture.home = cm.groups.home.trim();
      out.fixture.away = cm.groups.away.trim();
      out.fixture.ft = { h: parseInt(cm.groups.hs,10), a: parseInt(cm.groups.as,10) };
      continue;
    }
    // İY: 0-1
    const hm = t.match(RXN.HT);
    if (hm) {
      out.fixture.ht = { h: parseInt(hm.groups.h,10), a: parseInt(hm.groups.a,10) };
    }
  }

  // Pazar bloklarını tara
  let i = 0;
  while (i < lines.length) {
    const L = lines[i];

    // Başlık eşle
    let hdr = null, extra = {};
    for (const H of MARKET_HDRS) {
      const m = L.match(H.rx);
      if (m) { hdr = H; if (m.groups?.hcap) extra.handicap = m.groups.hcap; break; }
    }
    if (!hdr) { i++; continue; }

    const market = { key: hdr.key, name: L, extra, rows: [] };
    i++;

    // Ardışık “seçim satırı” + “oran satırı” çiftleri topla
    while (i < lines.length) {
      const selLine = lines[i];
      if (!isSelectionRow(selLine)) break; // bitti
      const selNames = splitTokens(selLine);
      const oddsLine = lines[i + 1] || '';
      if (!isOddsRow(oddsLine)) break;
      const odds = splitTokens(oddsLine).map(toOddOrNull);

      // Eşit boyda değilse kısalt/uzat (null ile)
      const count = Math.max(selNames.length, odds.length);
      const selections = [];
      for (let k = 0; k < count; k++) {
        const name = selNames[k] ?? (hdr.defaultSelections?.[k] ?? `S${k+1}`);
        const odd = odds[k] ?? null;
        selections.push({ name, odd });
      }
      market.rows.push({ selections });

      // İki satır tüket
      i += 2;

      // Boş satır veya yeni başlık ile ayrıl
      const nxt = lines[i] || '';
      const maybeHdr = MARKET_HDRS.some(H => H.rx.test(nxt));
      if (!nxt || maybeHdr) break;
    }

    // “defaultSelections” varsa ve hiç row yoksa tek satır üretmeyi dene
    if (market.rows.length === 0 && hdr.defaultSelections) {
      const oddsLine = lines[i] || '';
      if (isOddsRow(oddsLine)) {
        const odds = splitTokens(oddsLine).map(toOddOrNull);
        const count = Math.max(hdr.defaultSelections.length, odds.length);
        const selections = [];
        for (let k = 0; k < count; k++) {
          const name = hdr.defaultSelections[k] ?? `S${k+1}`;
          const odd = odds[k] ?? null;
          selections.push({ name, odd });
        }
        market.rows.push({ selections });
        i++; // tek satır tüketildi
      }
    }

    out.markets.push(market);
  }

  return out;
}

// 4) Kompakt takım sayfası parser (tek satırlı skor + opsiyonel İY)
export function parseNesineCompactFixtureAndHT(text) {
  const lines = String(text ?? '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const out = { fixture: {}, notes: [] };
  for (const L of lines) {
    const cm = L.match(RXN.COMPACT);
    if (cm) {
      out.fixture.home = cm.groups.home.trim();
      out.fixture.away = cm.groups.away.trim();
      out.fixture.ft = { h: parseInt(cm.groups.hs,10), a: parseInt(cm.groups.as,10) };
    }
    const ht = L.match(RXN.HT);
    if (ht) out.fixture.ht = { h: parseInt(ht.groups.h,10), a: parseInt(ht.groups.a,10) };
    const t = L.match(RXN.TIME);
    if (t) out.fixture.time = t.groups.time.replace('.', ':');
  }
  if (!out.fixture.home || !out.fixture.away) out.notes.push('Takım satırı bulunamadı');
  return out;
}

// 5) Basit toparlayıcı: metinden “zengin” JSON
export function parseNesineAll(text) {
  const fixtureSide = parseNesineCompactFixtureAndHT(text);
  const generalSide = parseNesineMarkets(text);
  // Fixture birleştir
  const fx = { ...generalSide.fixture, ...fixtureSide.fixture };
  return { fixture: fx, markets: generalSide.markets, debug: { compact: fixtureSide, general: generalSide } };
}

// ---- İsteğe bağlı mini test kancası (manuel çağırın) ----
// export function testNesineAll(t) { return parseNesineAll(t || SampleData.text); }

// ========== SON ==========

// Uyum/erişim kolaylığı (ESM ve olası eski importlar için)
export const sampleText = SampleData.text;
export default SampleData;

// Tarayıcı globali (ihtiyaç halinde)
try {
  if (typeof window !== 'undefined') {
    window.SampleData = window.SampleData || SampleData;
  }
} catch {}
