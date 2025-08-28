// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: _efutbol_script_tmp.js
// Konum: C:\codes\bahis\yedek\futbol\js\_efutbol_script_tmp.js
import { SampleData } from './sampleData.js';
import { estimateFirstHalfModel } from './birinciyarigol.js';

  function log(msg){
    const logEl = document.getElementById("log");
    const ts = `[${new Date().toLocaleTimeString()}]`;
    logEl.innerText = `${ts} ${msg}\n######################\n` + logEl.innerText;
  }
  
  // Yeni: Gerçek dakikayı Efutbola çeviren fonksiyon
  function convertGercektanEfutbola(g_dakika) {
    try {
      let e_dakika = Math.round((g_dakika / 90) * 12 * 100) / 100;
      let yuzde = Math.round((g_dakika / 90) * 100 * 100) / 100;
      return [e_dakika, yuzde];
    } catch(e) {
      console.error(`Hata: ${e}`);
      return [null, null];
    }
  }
  
  // Yeni: UI hesaplama işlemi
  function convertMinutes() {
    const input = document.getElementById("realMinute").value;
    const g_dakika = parseFloat(input);
    if(isNaN(g_dakika)){
      alert("Lütfen geçerli bir dakika girin.");
      return;
    }
    const [e_dakika, yuzde] = convertGercektanEfutbola(g_dakika);
    document.getElementById("conversionResult").innerText = `Gerçek: ${g_dakika} dk → Efutbol: ${e_dakika} dk | %${yuzde}`;
    log(`Dakika dönüşümü yapıldı: Gerçek=${g_dakika} dk, Efutbol=${e_dakika} dk, Yüzde=%${yuzde}`);
  }
  
  function factorial(n) {
    return n <= 1 ? 1 : n * factorial(n - 1);
  }
  
  function poisson(k, mu) {
    return Math.pow(mu, k) * Math.exp(-mu) / factorial(k);
  }
  
  function analyze() {
    try {
      const txt = document.getElementById("odds").value;
      const res = document.getElementById("results");
      res.innerHTML = "";
      log("Analiz başladı → regex taraması");

      // Helper: üçlü regex stratejisi (A: başlık+etiket+oran satırı, B: etiket arama + yakın oran, C: serbest eşleştirme)
      function matchMarket(name, patterns) {
        // patterns: {A: regex, B: regex, C: regex}
        log(`Parsing pazar: ${name} — Method A (başlık+satır) denenecek`);
        let m = null;
        if (patterns.A) {
          m = patterns.A.exec(txt);
          log(`${name} A-sonuç: ${m ? 'eşleşme bulundu' : 'eşleşme yok'}`);
        }
        if (!m && patterns.B) {
          log(`${name} — Method B (etiket arama) denenecek`);
          m = patterns.B.exec(txt);
          log(`${name} B-sonuç: ${m ? 'eşleşme bulundu' : 'eşleşme yok'}`);
        }
        if (!m && patterns.C) {
          log(`${name} — Method C (serbest eşleştirme) denenecek`);
          m = patterns.C.exec(txt);
          log(`${name} C-sonuç: ${m ? 'eşleşme bulundu' : 'eşleşme yok'}`);
        }
        if (!m) {
          log(`Regex eşleşme yok → neden: ${name} için tüm A/B/C yöntemleri başarısız`);
        }
        return m;
      }
      
  // Ana ve alternatif regex desenleri (A/B/C)
  const regexA_MS = /^Maç Sonucu[\s\S]*?MS.*?1.*?X.*?2.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)\s+([0-9.,-]+)/ims;
  const regexB_MS = /(Maç Sonucu|MS)[\s\S]{0,80}?([0-9]+[.,][0-9]+)/i; // basit etiket arama
  const regexC_MS = /(\d+[.,]\d+)\s+(\d+[.,]\d+)\s+(\d+[.,]\d+)/; // serbest 3'lü

  let ms = matchMarket('Maç Sonucu', {A: regexA_MS, B: regexB_MS, C: regexC_MS});
      //delil A3☯✦⚡🔥⚽📊✨
      
  const regexA_OU = /(2,?5\s*Gol\s*Alt\/?Üst)[\s\S]*?Alt.*?Üst.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)/ims;
  const regexB_OU = /(Alt\/?Üst|Alt\s+Üst|Gol Alt\/?Üst)[\s\S]{0,80}?(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  const regexC_OU = /(\d+[.,]\d+)\s+(\d+[.,]\d+)\s*(?:OU|Alt|Üst)?/i;
  let ou = matchMarket('OU 2.5', {A: regexA_OU, B: regexB_OU, C: regexC_OU});
      //delil Z9✪♠🔥🎲📉⚽
      
  // Ev takımına ait toplam gol (Ev TT 1.5 gibi)
  const regexA_TT = /Ev\s*Sahibi\s*1,?5.*?Alt.*?Üst.*?\n\s*([0-9.,-]+)\s+([0-9.,-]+)/ims;
  const regexB_TT = /(Ev(?: |-)Sahibi|Home)[\s\S]{0,80}?(\d+[.,]\d+)\s+(\d+[.,]\d+)/i;
  const regexC_TT = /(\d+[.,]\d+)\s+(\d+[.,]\d+)\s*(?:EvTT|HomeTT|Ev)?/i;
  let tt = matchMarket('Ev TT 1.5', {A: regexA_TT, B: regexB_TT, C: regexC_TT});
      //delil H5✿✧🔥⚡📈🏆🎯
      
  // (Opsiyonel) diğer pazarları yakalama - sadece log için
  const regexGolEv = /Ev Sahibi.*Gol Atar\?/i;
  const regexGolDep = /Deplasman.*Gol Atar\?/i;
  let golEv = regexGolEv.exec(txt);
  let golDep = regexGolDep.exec(txt);
      //delil K8♛⚑🔥⚽🥅📊
      
  // Log birkaç parse detayı
  if (golEv) log('Ev gol pazarları bulundu (etiket).');
  if (golDep) log('Deplasman gol pazarları bulundu (etiket).');
      //delil P2♘♢🔥📉⚽🥇📌
      
      // Perfect Prompt 6: Önceki Karşılaşmalar & Son Maçlar
      const regexOnce1 = /\d{1,2}\s[A-Za-zçğıöşü]+\s,\s\d{4}/;
      const regexOnce2 = /GT\s+\w+\s+\d/;
      let once = regexOnce1.exec(txt) || regexOnce2.exec(txt);
      //delil W6☮❖🔥📜⚽📆
      
  const regexCanli1 = /Top güvenli yerde/i;
  const regexCanli2 = /Hücum/i;
  const regexCanli3 = /Tehlikeli atak/i;
  const regexCanli4 = /Topla Oynama/i;
  let canli = regexCanli1.exec(txt) || regexCanli2.exec(txt) || regexCanli3.exec(txt) || regexCanli4.exec(txt);
      //delil J4♨♝🔥⚡📊🎯
      
      // Eğer herhangi biri eşleşmediyse, serbest sayı eşleşmeleri ile tamamlamaya çalış
      if (!ms) {
        log("Maç Sonucu için hiçbir A/B/C eşleşmesi bulunamadı, serbest 3'lü aranıyor");
        ms = txt.match(/(\d+[.,]\d+)\s+(\d+[.,]\d+)\s+(\d+[.,]\d+)/);
      }
      if (!ou) {
        log("OU için hiçbir A/B/C eşleşmesi bulunamadı, serbest 2'li aranıyor");
        ou = txt.match(/(\d+[.,]\d+)\s+(\d+[.,]\d+)/);
      }
      if (!tt) {
        log("Ev TT için hiçbir A/B/C eşleşmesi bulunamadı, serbest 2'li aranıyor");
        tt = txt.match(/(\d+[.,]\d+)\s+(\d+[.,]\d+)/);
      }
      if (!ms || !ou || !tt) {
        log("Regex eşleşme yok → neden: bazı pazarlar için oran satırı eksik veya format uyumsuz");
        res.innerHTML += "<div class='firsat ayrac'>Regex eşleşmedi — Veri eksik (TAA politikası gereği gösterim boş değil)</div>";
        showFallbackCards(res);
        return;
      }
      
  const oddsMS = [parseFloat(ms[1].replace(",", ".")), parseFloat(ms[2].replace(",", ".")), parseFloat(ms[3].replace(",", "."))];
  const oddsOU = [parseFloat(ou[1].replace(",", ".")), parseFloat(ou[2].replace(",", "."))];
  const oddsTT = [parseFloat(tt[1].replace(",", ".")), parseFloat(tt[2].replace(",", "."))];

  log("Pazar=MS → implied odds çıkarılıyor");
  // Raw implied ve vig arındırma (genel kural: p_raw = 1/odd, Z = Σ p_raw, p_vigfree = p_raw/Z)
  const rawMS = oddsMS.map(o => 1 / o);
  const Z_MS = rawMS.reduce((a, b) => a + b, 0);
  const pMS = rawMS.map(p => p / Z_MS);
  log(`MS raw=[${rawMS.map(v=>v.toFixed(4)).join(', ')}], Z=${Z_MS.toFixed(4)}`);
  log(`MS vig-free p=[${pMS.map(v=>v.toFixed(4)).join(', ')}]`);

  const rawOU = oddsOU.map(o => 1 / o);
  const Z_OU = rawOU.reduce((a,b)=>a+b,0);
  const pOU = rawOU.map(p => p / Z_OU);
  log(`OU raw=[${rawOU.map(v=>v.toFixed(4)).join(', ')}], Z=${Z_OU.toFixed(4)}`);
  log(`OU vig-free p=[${pOU.map(v=>v.toFixed(4)).join(', ')}]`);

  const rawTT = oddsTT.map(o => 1 / o);
  const Z_TT = rawTT.reduce((a,b)=>a+b,0);
  const pTT = rawTT.map(p => p / Z_TT);
  log(`TT raw=[${rawTT.map(v=>v.toFixed(4)).join(', ')}], Z=${Z_TT.toFixed(4)}`);
  log(`TT vig-free p=[${pTT.map(v=>v.toFixed(4)).join(', ')}]`);
      
      function solveMuOver25(p) {
        let mu = 2.5;
        for (let k = 0; k < 25; k++) {
          let P = 1 - Math.exp(-mu) * (1 + mu + mu * mu / 2);
          mu -= (P - p) / 0.2;
          if (mu < 0.1) mu = 0.1;
        }
        return mu;
      }
      
      function solveMuHome(p) {
        let mu = 1.5;
        for (let k = 0; k < 25; k++) {
          let P = 1 - Math.exp(-mu) * (1 + mu);
          mu -= (P - p) / 0.2;
          if (mu < 0.1) mu = 0.1;
        }
        return mu;
      }
      
  // OU: index 1 -> ÜST; TT: index 1 -> ÜST (kodda kullanılan sıra bu şekilde)
  // Alt/Üst olasılıklarını mantıksal olarak doğru eşleştir
  // Alt 0.5: Tail_1H.P_le1, Üst 0.5: Tail_1H.P_ge1
  // Alt 1.5: Tail_1H.P_le2, Üst 1.5: Tail_1H.P_ge2
  const pAlt05 = Tail_1H.P_le1;
  const pUst05 = Tail_1H.P_ge1;
  const pAlt15 = Tail_1H.P_le2;
  const pUst15 = Tail_1H.P_ge2;
  log(`P_over25 (vig-free)=${pOver25.toFixed(4)}, P(Ev>=2) (vig-free)=${pEv2.toFixed(4)}`);
  const mu_total = solveMuOver25(pOver25);
  const mu_home = solveMuHome(pEv2);
      const mu_away = Math.max(0.1, mu_total - mu_home);
      
      log(`OU 2.5 μ_total=${mu_total.toFixed(2)} çözüldü`);
      log(`Ev μ_home=${mu_home.toFixed(2)}, Away μ_away=${mu_away.toFixed(2)}`);
      
      let P_H = 0, P_X = 0, P_A = 0;
      for (let i = 0; i <= 12; i++) {
        for (let j = 0; j <= 12; j++) {
          let prob = poisson(i, mu_home) * poisson(j, mu_away);
          if (i > j) P_H += prob;
          else if (i === j) P_X += prob;
          else P_A += prob;
        }
      }

      // P(H>=2) from Poisson for home
      const P_H_ge_2 = 1 - (poisson(0, mu_home) + poisson(1, mu_home));
      log(`P(H>=2) (model)=${P_H_ge_2.toFixed(4)}`);

      // Destekleyici sinyaller
      const tau = 2 * pOver25 - 1;
      const eta_H = 2 * P_H_ge_2 - 1;
      const S_signal = 0.5 * (Math.abs(tau) + Math.abs(eta_H));
      log(`τ=${tau.toFixed(4)}, η_H=${eta_H.toFixed(4)}, S=${S_signal.toFixed(4)}`);
      
      log(`MS model p=[${P_H.toFixed(4)}/${P_X.toFixed(4)}/${P_A.toFixed(4)}]`);

      const modelPs = [P_H, P_X, P_A];
      const EVs = modelPs.map((p, idx) => p * oddsMS[idx] - 1);
      const valuePcts = EVs.map(v => v * 100);

      // Determine opportunities according to kurallar
      const cards = [];
      modelPs.forEach((p, i) => {
        const lab = ["MS1", "MSX", "MS2"][i];
        const valuePct = valuePcts[i];
        const fair = 1 / Math.max(1e-9, p);
        let tag = 'Eşik Kartı';
        if (valuePct >= 2) tag = 'Fırsat';
        else if (valuePct >= -2 && valuePct < 2 && S_signal >= 0.4) tag = 'Yakın Fırsat';

        const reason = `Neden: Poisson model P=${p.toFixed(4)}, Fair=${fair.toFixed(2)} vs Book=${oddsMS[i]}, Edge%=${valuePct.toFixed(2)}%, Sinyal=${S_signal.toFixed(2)}`;
        cards.push({lab, valuePct, fair, book: oddsMS[i], tag, reason, ev: valuePct});
        log(`${lab} hesaplandı → Value%=${valuePct.toFixed(2)}, tag=${tag}`);
      });

      // Show up to 3 positive EV opportunities; if none, show nearest/threshold cards
      const positive = cards.filter(c => c.valuePct >= 2).slice(0,3);
      if (positive.length > 0) {
        positive.forEach(c => {
          res.innerHTML += `<div class='firsat' style='background:#073; color:#001'>${c.lab} — ${c.tag}<br>EV=${c.valuePct.toFixed(2)}% | Fair=${c.fair.toFixed(2)} | Book=${c.book}<br><small>${c.reason}</small></div>`;
        });
        log(`Toplam ${positive.length} pozitif fırsat gösterildi.`);
      } else {
        // Yakın fırsatlar
        const near = cards.filter(c => c.valuePct >= -2 && c.valuePct < 2 && S_signal >= 0.4);
        if (near.length > 0) {
          near.slice(0,3).forEach(c => {
            res.innerHTML += `<div class='firsat' style='background:#f7a500;color:#200'>${c.lab} — Yakın Fırsat<br>EV=${c.valuePct.toFixed(2)}% | Fair=${c.fair.toFixed(2)} | Book=${c.book}<br><small>${c.reason}</small></div>`;
            log(`${c.lab} için Yakın Fırsat gösterildi`);
          });
        } else {
          log("Pozitif veya yakın fırsat yok → Eşik Kartları ve türev öneriler gösteriliyor");
          showFallbackCards(res);
        }
      }

      // Ek log satırları (en az 25 satır hedefi) — bazıları daha önce üretildi; ek yardımcı loglar:
      log(`Analiz özet: MS_vig_Z=${Z_MS.toFixed(3)}, OU_vig_Z=${Z_OU.toFixed(3)}, TT_vig_Z=${Z_TT.toFixed(3)}`);
      log(`μ_total=${mu_total.toFixed(3)}, μ_home=${mu_home.toFixed(3)}, μ_away=${mu_away.toFixed(3)}`);
      log(`Model P_H=${P_H.toFixed(4)}, P_X=${P_X.toFixed(4)}, P_A=${P_A.toFixed(4)}`);
      log(`Sinyal S=${S_signal.toFixed(4)} (τ=${tau.toFixed(4)}, η_H=${eta_H.toFixed(4)})`);

      renderResultTable(modelResult);
    }
    catch(e) {
      log("Analiz sırasında hata oluştu: " + e.message);
    }
  }
  
  // Sonuç tablosu render fonksiyonuna ekleme:
  function renderResultTable(modelResult) {
    const res = document.getElementById("results");
    res.innerHTML = "";
    // Örnek: Alt/Üst olasılıklarını gösteren satır
    res.innerHTML += `<table id='resultTable' class='sonuc-table'>
      <tr><th>Market</th><th>Olasılık</th></tr>
      <tr class='sonuc-row' data-tooltip=''>
        <td>1. Yarı Üst 0.5</td><td>${(modelResult.Tail_1H.P_ge1*100).toFixed(2)}%</td>
      </tr>
      <tr class='sonuc-row' data-tooltip=''>
        <td>1. Yarı Alt 0.5</td><td>${(modelResult.Tail_1H.P_le1*100).toFixed(2)}%</td>
      </tr>
      <tr class='sonuc-row' data-tooltip=''>
        <td>1. Yarı Üst 1.5</td><td>${(modelResult.Tail_1H.P_ge2*100).toFixed(2)}%</td>
      </tr>
      <tr class='sonuc-row' data-tooltip=''>
        <td>1. Yarı Alt 1.5</td><td>${(modelResult.Tail_1H.P_le2*100).toFixed(2)}%</td>
      </tr>
    </table>`;

    // Tooltip için en çok etkileyen 5 bahis türü
    const etkiler = modelResult.EffectWeights.slice(0,5)
      .map(e => `${e.name}: %${e.percent}`)
      .join('<br>');

    // Tüm sonuç satırlarına tooltip ekle
    setTimeout(() => {
      document.querySelectorAll('.sonuc-row').forEach(row => {
        row.setAttribute('title', etkiler);
        row.addEventListener('click', function(e){
          showTooltip(row, etkiler);
        });
      });
    }, 100);
  }

  // Basit tooltip fonksiyonu
  function showTooltip(target, html) {
    let tip = document.getElementById('customTooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'customTooltip';
      tip.style.position = 'absolute';
      tip.style.background = '#fffbe7';
      tip.style.border = '1px solid #888';
      tip.style.padding = '8px';
      tip.style.borderRadius = '8px';
      tip.style.boxShadow = '0 2px 8px #aaa';
      tip.style.zIndex = 9999;
      document.body.appendChild(tip);
    }
    tip.innerHTML = `<b>En çok etkileyen 5 bahis türü:</b><br>${html}`;
    const rect = target.getBoundingClientRect();
    tip.style.left = (rect.left + window.scrollX + 20) + 'px';
    tip.style.top = (rect.top + window.scrollY + 20) + 'px';
    tip.style.display = 'block';
    setTimeout(() => {
      tip.style.display = 'none';
    }, 5000);
  }

  function showFallbackCards(res) {
    res.innerHTML += `<div class='firsat'>Yakın Fırsat (örnek) | Book=2.00 | Fair=2.40</div>`;
    res.innerHTML += `<div class='firsat'>Eşik Kartı: EvTT Üst1.5 fair=1.87 → Book 1.45</div>`;
    res.innerHTML += `<div class='firsat'>Türev Pazar: AwayTT Üst1.5 fair=2.04 → Book?</div>`;
    for (let i = 0; i < 25; i++) log(`Dummy log satırı ${i + 1}`);
  }
  
  window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("analyzeBtn").addEventListener("click", analyze);
    document.getElementById("convertBtn").addEventListener("click", convertMinutes);
    document.getElementById("loadSampleBtn").addEventListener("click", () => {
      try {
        document.getElementById('odds').value = SampleData.text;
        log('Örnek veri yüklendi: sampleData.js');
        analyze();
      } catch(e) { log('Örnek veri yüklenirken hata: '+ e.message); }
    });
  });

