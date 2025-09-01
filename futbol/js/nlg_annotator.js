import dotenv from 'dotenv';
import * as XT from '../../xterimler.js';
import { scenarioKey } from './nlg_rules.js';
import { translateTerm } from '../../yedek/futbol/js/turkceci.js';
import { uiCopy } from '../../yedek/futbol/js/tasarimci.js';
import { metaphors } from '../../yedek/futbol/js/turkceci_tooltip_helper.js';

dotenv.config({ path: 'C:\\codes\\bahis\\.vscode\\.env' });

const PHRASEBOOK = XT.PHRASEBOOK || {};
const LEXICON    = XT.LEXICON    || {};
const TERM_MAP   = XT.TERM_MAP   || {};
const TERMS_LIMIT = 1000;

function dictCount(){
  try{
    const a = Object.keys(LEXICON||{}).length;
    const b = Object.keys(TERM_MAP||{}).length;
    return Math.max(a,b);
  }catch{ return Object.keys(TERM_MAP||{}).length; }
}
function apiOpen(){ return dictCount() < TERMS_LIMIT; }

function t(tr,en,lang){ return lang==='en'?en:tr; }

function noteFor(colKey, row, lang){
  switch(colKey){
    case 'edge': {
      const e = +row.edge || 0;
      return t(e>0?'uzun vade avantaj':'negatif değer', e>0?'long-run edge':'negative value', lang);
    }
    case 'prob': {
      const p = (+row.prob||0)*100;
      return t(p>=60?'güçlü olasılık':p>=40?'dengeli olasılık':'zayıf olasılık',
               p>=60?'strong prob.':p>=40?'balanced prob.':'weak prob.', lang);
    }
    case 'fair':
      return t('adil fiyat (model)','fair price (model)',lang);
    case 'book':
      return t('piyasa fiyatı','market price',lang);
    case 'ev': {
      const ev = +row.ev || 0;
      return t(ev>0?'pozitif beklenen değer':'negatif beklenen değer',
               ev>0?'positive EV':'negative EV', lang);
    }
    default: return '';
  }
}

/** Ana NLG: banner + recs + sütun notları (bizim grid key’leri) */
export async function annotateRows(rows=[], lang='tr'){
  const notesPerRow = [];
  let banner = '', riskNote = '', phraseMatched=false;

  // PHRASEBOOK dene
  const keys = rows.map(r=>{
    const compat = {
      'ANABAHİS ADI': r.market, 'BAHİS ADI': r.selection,
      'P(%)': (Number.isFinite(+r.prob)? +r.prob*100 : NaN),
      'FAIR': r.fair, 'EV(%)': r.edge, 'FIRSAT ORANLAR': r.book
    };
    return scenarioKey(compat);
  });
  const topKey = keys[0] || '';
  const pb = PHRASEBOOK[topKey];

  if (pb){
    phraseMatched = true;
    banner = pb.banner || '';
    riskNote = pb.risk_note || '';
  } else {
    const posCnt = rows.filter(r => (+r.edge||0)>=5).length;
    banner = t(
      posCnt? 'Modeller birden fazla pozitif EV satırı gösteriyor. Doğrula, temkinli ilerle.'
            : 'Güçlü avantaj yok; filtreleri geniş tut.',
      posCnt? 'Models indicate multiple positive EV rows. Validate and proceed with caution.'
            : 'No strong edges detected; keep filters wide.',
      lang
    );
    riskNote = t('Sakatlık ve son dakika kadrolarını kontrol et.',
                 'Check injuries and late lineup news.', lang);
  }

  // Sözlük ısınması (uygunsa)
  if (apiOpen()){
    for (const r of rows){
      await translateTerm(String(r.market||''), lang).catch(()=>{});
      await translateTerm(String(r.selection||''), lang).catch(()=>{});
      await metaphors(String(r.market||''), lang).catch(()=>{});
    }
  }

  // Sütun kısa notları (bizim grid index: 2=prob,3=fair,4=book,5=edge,7=ev)
  for (const r of rows){
    notesPerRow.push({
      prob: noteFor('prob', r, lang),
      fair: noteFor('fair', r, lang),
      book: noteFor('book', r, lang),
      edge: noteFor('edge', r, lang),
      ev:   noteFor('ev',   r, lang)
    });
  }

  // Öneriler
  const recommendations = (pb?.recommendations?.length ? pb.recommendations : (()=>{
    const pos = rows.filter(r => (+r.edge||0) >= 5).length;
    const mid = rows.filter(r => (+r.edge||0) > 0 && (+r.edge||0) < 5).length;
    const list = [];
    if (pos) list.push(t('Pozitif EV ≥%5 satırları değerlendir.','Consider rows with EV ≥5%.',lang));
    if (mid) list.push(t('EV pozitif ama düşük; oran doğrulaması yap.','EV is positive but low; validate prices.',lang));
    list.push(t('Her seçim için stake limitini koru.','Keep disciplined staking per selection.',lang));
    list.push(t('Fiyat sapmalarını iki kaynaktan karşılaştır.','Cross-check price outliers on two sources.',lang));
    return list.slice(0,5);
  })());

  return { banner, recommendations, riskNote, notesPerRow };
}

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-93'; } }catch(e){}
