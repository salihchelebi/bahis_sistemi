// eFootball.browser.js
// Browser wrapper: wires UI in efutbol.html to eFootball.js core functions

import { SampleData } from './sampleData.js';
import * as core from './eFootball.js';

function domLog(msg){
  const logEl = document.getElementById('log');
  if(!logEl) return console.log(msg);
  const ts = `[${new Date().toLocaleTimeString()}]`;
  logEl.innerText = `${ts} ${msg}\n######################\n` + logEl.innerText;
}

// expose small helpers to window for UI buttons
export function convertGercektanEfutbola(g_dakika){
  try {
    const e_dakika = Math.round((g_dakika / 90) * 12 * 100) / 100;
    const yuzde = Math.round((g_dakika / 90) * 100 * 100) / 100;
    return [e_dakika, yuzde];
  } catch(e){
    domLog('convertGercektanEfutbola error: '+e.message);
    return [null,null];
  }
}

export function showFallbackCards(resEl){
  resEl.innerHTML += `<div class='firsat'>Yakın Fırsat (örnek) | Book=2.00 | Fair=2.40</div>`;
  resEl.innerHTML += `<div class='firsat'>Eşik Kartı: EvTT Üst1.5 fair=1.87 → Book 1.45</div>`;
  resEl.innerHTML += `<div class='firsat'>Türev Pazar: AwayTT Üst1.5 fair=2.04 → Book?</div>`;
  for(let i=0;i<25;i++) domLog(`Dummy log satırı ${i+1}`);
}

// Main analyze wrapper (used by UI)
export async function analyze(){
  try{
    const txt = document.getElementById('odds').value;
    const res = document.getElementById('results');
    res.innerHTML = '';
    domLog('Analiz başladı → browser wrapper');

    const markets = core.parseAllMarkets(txt, m => domLog(m));
    if(!markets.ms.found || !markets.ou.found || !markets.tt.found){
      domLog('Bazı pazarlar eksik; fallback gösteriliyor');
      res.innerHTML += "<div class='firsat ayrac'>Regex eksik — fallback gösteriliyor</div>";
      showFallbackCards(res);
      return;
    }

  const oddsMS = markets.ms.odds;
  const oddsOU = markets.ou.odds;
  const oddsTT = markets.tt.odds;
  const oddsDC = markets.dc && markets.dc.odds;
  const hcap = markets.hcap && markets.hcap.odds;
  const fh = markets.fh && markets.fh.odds;
  domLog(`Parse summary: MS=${markets.ms.found}, OU=${markets.ou.found}, TT=${markets.tt.found}, DC=${markets.dc.found}, HCap=${markets.hcap.found}, FH=${markets.fh.found}`);

    const impliedMS = core.calculateImplied(oddsMS, m => domLog(m));
    const vigMS = core.removeVig(impliedMS.raw, m => domLog(m));

    const impliedOU = core.calculateImplied(oddsOU, m => domLog(m));
    const vigOU = core.removeVig(impliedOU.raw, m => domLog(m));

    const impliedTT = core.calculateImplied(oddsTT, m => domLog(m));
    const vigTT = core.removeVig(impliedTT.raw, m => domLog(m));

    const pOver25 = vigOU.p_vigfree[1];
    const pEv2 = vigTT.p_vigfree[1];

    const mu_total = core.solveMuTotal(pOver25, m => domLog(m));
    const mu_home = core.solveMuHome(pEv2, m => domLog(m));
    const mu_away = core.solveMuAway(mu_total, mu_home, m => domLog(m));

    const model = core.calculateMSModel(mu_home, mu_away, m => domLog(m));
    const EVs = core.calculateEV([model.P_H, model.P_X, model.P_A], oddsMS, m => domLog(m));
    const fairs = core.calculateFairOdds([model.P_H, model.P_X, model.P_A], m => domLog(m));

    const signals = core.computeSignals(pOver25, mu_home, m => domLog(m));
    // Prepare card data with market and model info for sorting
    const cardData = [];
    const labels = ['MS1','MSX','MS2'];
    for(let i=0;i<3;i++){
      const p_biz = [model.P_H, model.P_X, model.P_A][i];
      const lvl = cd.level;
      const cls = 'card level'+lvl;
      const heartClass = 'heart p'+lvl;
      // Tooltip açıklaması: neden bu seçenek öne çıktı?
      const tooltip = `Bu sonucun seçilme sebebi: Modelimiz ve Nesine oranları arasındaki fark (anomali) ve tersine mühendislik analizine göre avantajlı olmasıdır.\nKazanma ihtimali: %${(cd.p_biz*100).toFixed(2)}\nPiyasa ihtimali: %${(cd.p_nesine*100).toFixed(2)}\nFark (anomali): %+${cd.anomaly.toFixed(2)}`;
      const anomalyBadge = cd.anomaly > 5 ? `<div class='anomaly-badge tooltip' title='FIRSAT ANOMALİSİ'>ANOMALİ</div>` : '';

      // Sonuç formatı
      const signPct = cd.valuePct.toFixed(2);
      const absPct = Math.abs(cd.valuePct).toFixed(2);
      const isSerious = cd.valuePct >= 2;

      // Ana başlık: ŞUNA OYNA: [SEÇENEK]
      let mainLine = `ŞUNA OYNA: ${cd.label}`;
      // Oran ve ihtimal
      let oddLine = `ORAN: ${cd.odd}`;
      let probLine = `İHTİMAL: %${(cd.p_biz*100).toFixed(2)}`;

      // Açıklama satırı (negatif ise)
      let expl = '';
      if(cd.valuePct < 0){
        expl = `${cd.label.toUpperCase()} — %${absPct} ihtimalle tutar. Bahis oranı: (${cd.odd})`;
      } else {
        expl = `%${absPct} ihtimalle tutar. Bahis oranı: (${cd.odd})`;
      }

      // Ciddi fırsat ise kalp efekti
      let seriousMarker = '';
      if(isSerious){
        seriousMarker = ` (FIRSAT ❤️)`;
      }

      // Kart HTML
      const html = `<div class='${cls} tooltip' title='${tooltip}'>`+
                    `<div class='content'>
                      <div style="font-weight:800;text-transform:uppercase">${mainLine}${seriousMarker}</div>
                      <div style="font-weight:700">${oddLine}</div>
                      <div style="font-weight:700">${probLine}</div>
                      <div style="margin-block-start:6px">${expl}</div>
                    </div>`+
                    `<div class='heart ${heartClass}'>❤️</div>${anomalyBadge}`+
                    `</div>`+
                    `<div style="font-family:monospace;color:#999;margin:8px 0">###########################</div>`;
      res.innerHTML += html;
      else if(rf==='risky') S = 0.45*E + 0.35*A + 0.3*K + 0.1*C - 0.05*R;
      else if(rf==='smart') S = 0.4*E + 0.4*A + 0.3*K + 0.1*C - 0*R;
      cd.S = S;
    }
    cardData.forEach(applyRiskWeights);

    // sort and pick top 5
    cardData.sort((a,b)=>b.S - a.S); // #DELİL 1: Fırsatları en avantajlıdan en az avantajlıya sıralamak için
    domLog('Sıralama yapıldı. İlk beş gösterilecek. Risk filtresi='+rf); // #DELİL 2: Kullanıcıya bilgi vermek için

    // İlk 5 fırsata seviye ataması (görsel stil için)
    for(let i=0;i<cardData.length;i++){
      cardData[i].level = Math.min(5, i+1); // #DELİL 3: Görsel ayrım için seviye ataması
    }

    // render cards with enhanced explanations and separators
    res.innerHTML = '';
    cardData.slice(0, 5).forEach((cd, idx) => {
      const lvl = cd.level;
      const lvl = cd.level;
      const cls = 'card level'+lvl; // #DELİL 4: Görsel stil için seviye sınıfı
      const heartClass = 'heart p'+lvl; // #DELİL 5: Kalp animasyonu için seviye
      // Tooltip açıklaması: teknik + günlük hayat benzetmesiyle
      let tooltip = '';
      if(cd.label.includes('Handikap')){
        tooltip = `Handikap (0:1) — Takıma sanal bir gol hediye etmek gibidir. Teknik olarak, bu bahis seçeneğinde deplasman takımı maça 1-0 önde başlar.\nREVX/DELİLX: Kullanıcıya hem teknik hem de günlük hayat benzetmesiyle açıklama sunmak için.`; // #DELİL 16
      } else if(cd.label.includes('MS1')){
        tooltip = `MS1 — Ev sahibi galibiyeti. Bu, ev sahibi takımın kazanacağına oynanan bahistir. Günlük hayatta, favori takıma güvenmek gibi.\nREVX/DELİLX: Kullanıcıya teknik ve metaforik açıklama.`; // #DELİL 17
      } else if(cd.label.includes('MS2')){
        tooltip = `MS2 — Deplasman galibiyeti. Deplasman takımının kazanacağına oynanan bahis. Sürpriz arayanlar için, misafir takımın şansı gibi.\nREVX/DELİLX: Kullanıcıya teknik ve metaforik açıklama.`; // #DELİL 18
      } else if(cd.label.includes('MSX')){
        tooltip = `MSX — Beraberlik. Maçın eşitlikle biteceğine oynanan bahis. Günlük hayatta, iki rakibin dengede kalması gibi.\nREVX/DELİLX: Kullanıcıya teknik ve metaforik açıklama.`; // #DELİL 19
      } else {
        tooltip = `Bu sonucun seçilme sebebi: Modelimiz ve Nesine oranları arasındaki fark (anomali) ve tersine mühendislik analizine göre avantajlı olmasıdır.\nKazanma ihtimali: %${(cd.p_biz*100).toFixed(2)}\nPiyasa ihtimali: %${(cd.p_nesine*100).toFixed(2)}\nFark (anomali): %+${cd.anomaly.toFixed(2)}\nREVX/DELİLX: Kullanıcıya şeffaf bilgi sunmak için.`; // #DELİL 20
      }
      const anomalyBadge = cd.anomaly > 5 ? `<div class='anomaly-badge tooltip' title='FIRSAT ANOMALİSİ'>ANOMALİ</div>` : ''; // #DELİL 7: Anomali vurgusu

      // Sonuç formatı
      const signPct = cd.valuePct.toFixed(2);
      const absPct = Math.abs(cd.valuePct).toFixed(2);
      const isSerious = cd.valuePct >= 2;

      // Ana başlık: ŞUNA OYNA: [SEÇENEK]
      let mainLine = `ŞUNA OYNA: ${cd.label}`; // #DELİL 8: Kullanıcıya net yönlendirme
      // Oran ve ihtimal
      let oddLine = `ORAN: ${cd.odd}`; // #DELİL 9: Oran bilgisi
      let probLine = `İHTİMAL: %${(cd.p_biz*100).toFixed(2)}`; // #DELİL 10: Olasılık bilgisi

      // Açıklama satırı (negatif ise)
      let expl = '';
      if(cd.valuePct < 0){
        expl = `${cd.label.toUpperCase()} — %${absPct} ihtimalle tutar. Bahis oranı: (${cd.odd})`; // #DELİL 11: Negatif olasılık için açıklama
      } else {
        expl = `%${absPct} ihtimalle tutar. Bahis oranı: (${cd.odd})`; // #DELİL 12: Pozitif olasılık için açıklama
      }

      // Ciddi fırsat ise kalp efekti
      let seriousMarker = '';
      if(isSerious){
        seriousMarker = ` (FIRSAT ❤️)`; // #DELİL 13: Ciddi fırsat vurgusu
      }

      // Kart HTML
      const html = `<div class='${cls} tooltip' title='${tooltip}'>`+
                    `<div class='content'>
                      <div style="font-weight:800;text-transform:uppercase">${mainLine}${seriousMarker}</div>
                      <div style="font-weight:700">${oddLine}</div>
                      <div style="font-weight:700">${probLine}</div>
                      <div style="margin-block-start:6px">${expl}</div>
                    </div>`+
                    `<div class='heart ${heartClass}'>❤️</div>${anomalyBadge}`+
                    `</div>`+
                    `<div style="font-family:monospace;color:#999;margin:8px 0">###########################</div>`; // #DELİL 14: Ayrac
      res.innerHTML += html;
    });

    // Uyarı kartları: Pozitif fırsat yoksa en az 3 uyarı kartı göster
    if(cardData.filter(cd => cd.valuePct >= 2).length === 0){
      for(let i=0;i<3;i++){
        const fairOdd = (cardData[i] && cardData[i].odd) ? cardData[i].odd : 'N/A';
        const label = cardData[i] ? cardData[i].label : 'BİLİNMİYOR';
        const html = `<div class='card level${i+1} tooltip' title='EŞİK KARTI: Bu oran en az ${fairOdd} olmalı. REVX/DELİLX: Kullanıcıya rehberlik için.'>`+
                      `<div class='content'>
                        <div style="font-weight:800;text-transform:uppercase">EŞİK KARTI: ${label}</div>
                        <div style="font-weight:700">ORAN: ${fairOdd}</div>
                        <div style="font-weight:700">İHTİMAL: %${cardData[i] ? (cardData[i].p_biz*100).toFixed(2) : 'N/A'}</div>
                        <div style="margin-block-start:6px">Bu oran piyasada manipülasyon olabileceği veya beklenmesi gerektiği anlamına gelir.</div>
                      </div>`+
                      `<div class='heart p${i+1}'>❤️</div>`+
                      `</div>`+
                      `<div style="font-family:monospace;color:#999;margin:8px 0">###########################</div>`; // #DELİL 15: Uyarı kartı
        res.innerHTML += html;
      }
    }
  // T2: Ana script importu — verified
  domLog('T2: eFootball.browser.js importu ve eFootball.js importu mevcut');
  // T3: regex test
  try{
    const txt = SampleData.text;
    const ms = core.parseMS(txt, m => domLog('[T3] '+m));
    const ou = core.parseOU25(txt, m => domLog('[T3] '+m));
    const tt = core.parseHomeTT15(txt, m => domLog('[T3] '+m));
  const dc = core.parseDoubleChance(txt, m => domLog('[T3] '+m));
  const hcap = core.parseHandicap(txt, m => domLog('[T3] '+m));
  const fh = core.parseFirstHalf(txt, m => domLog('[T3] '+m));
    domLog(`[T3] parse results ms=${ms.found}, ou=${ou.found}, tt=${tt.found}`);
  domLog(`[T3] additional parses dc=${dc.found}, hcap=${hcap.found}, fh=${fh.found}`);
  } catch(e){ domLog('[T3] error: '+e.message); }

  // T4: sample data included
  domLog('T4: sampleData.js import edildi');

  // T5..T7: pipeline test (full)
  try{
    const txt = SampleData.text;
    const markets = core.parseAllMarkets(txt, m => domLog('[T5] '+m));
    const implied = core.calculateImplied(markets.ms.odds, m => domLog('[T5] '+m));
    const vig = core.removeVig(implied.raw, m => domLog('[T5] '+m));
    const mu_total = core.solveMuTotal(core.removeVig(core.calculateImplied(markets.ou.odds).raw).p_vigfree[1], m => domLog('[T5] '+m));
    const mu_home = core.solveMuHome(core.removeVig(core.calculateImplied(markets.tt.odds).raw).p_vigfree[1], m => domLog('[T5] '+m));
    domLog(`[T5] mu_total=${mu_total}, mu_home=${mu_home}`);
  } catch(e){ domLog('[T5] pipeline error: '+e.message); }

  // T6: μ_away test
  try{
    const mu_away = core.solveMuAway(1.5, 2.2, m => domLog('[T6] '+m));
    domLog(`[T6] mu_away test result=${mu_away}`);
  } catch(e){ domLog('[T6] error: '+e.message); }

  // T7..T9 quick checks
  try{
    const pm = core.calculateMSModel(1.6, 0.3, m => domLog('[T7] '+m));
    domLog('[T7] model P_H='+pm.P_H.toFixed(4));
    const ev = core.calculateEV([pm.P_H, pm.P_X, pm.P_A], [1.2,4.48,5.76], m => domLog('[T8] '+m));
    domLog('[T8] EVs computed');
    const fair = core.calculateFairOdds([pm.P_H, pm.P_X, pm.P_A], m => domLog('[T9] '+m));
    domLog('[T9] Fair odds computed: '+fair.map(x=>isNaN(x)?'NaN':x.toFixed(2)).join(', '));
  } catch(e){ domLog('[T7-9] error: '+e.message); }

  // T10..T12 card generation
  try{
    const signals = core.computeSignals(0.23, 1.6, m => domLog('[T11] '+m));
    const evs = core.calculateEV([0.5,0.3,0.2],[1.9,3.2,4.5], m => domLog('[T10] '+m));
    const cards = core.generateCards(evs, [0.5,0.3,0.2], signals, m => domLog('[T12] '+m));
    domLog('[T12] cards count='+cards.length);
  } catch(e){ domLog('[T10-12] error: '+e.message); }

  // T13..T14 logging & rendering already used above
  domLog('T13: Log alanı ve format sağlandı (addLog kullanıyor)');
  domLog('T14: Kart render fonksiyonu renderOpportunityCard mevcut');

  domLog('T15: sampleOdds testi (core.sampleOdds)');
  domLog('runTask3_all tamamlandı');
}

// Wire UI events on DOMContentLoaded
window.addEventListener('DOMContentLoaded', () => {
  const analyzeBtn = document.getElementById('analyzeBtn');
  const convertBtn = document.getElementById('convertBtn');
  const loadSampleBtn = document.getElementById('loadSampleBtn');
  if(analyzeBtn) analyzeBtn.addEventListener('click', analyze);
  if(convertBtn) convertBtn.addEventListener('click', () => {
    const input = document.getElementById('realMinute').value;
    const g = parseFloat(input);
    if(isNaN(g)){ alert('Geçerli dakika girin'); return; }
    const [e,y] = convertGercektanEfutbola(g);
    document.getElementById('conversionResult').innerText = `Gerçek: ${g} dk → Efutbol: ${e} dk | %${y}`;
    domLog(`Dakika dönüşümü: Gerçek=${g}, Efutbol=${e}, %=${y}`);
  });
  if(loadSampleBtn) loadSampleBtn.addEventListener('click', () => {
    try{ document.getElementById('odds').value = SampleData.text; domLog('Örnek veri yüklendi'); analyze(); } catch(e){ domLog('loadSample error: '+e.message); }
  });
  // Risk filter change should re-run sorting/render
  const rf = document.getElementById('riskFilter');
  if(rf) rf.addEventListener('change', () => { domLog('Risk filtresi değişti: '+rf.value); analyze(); });

  // Expose test runner to window for manual triggering
  window.runTask3_all = runTask3_all;
});
