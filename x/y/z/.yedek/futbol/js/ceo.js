/* 👑 CEO (ceo.js) — Yayın onay kapısı
- Kapsam: uix (inx/tabx/filx), turkceci (tooltip), ou (Üst-Alt), opportunity_engine, testekibi.
- Çıktı: approve/reject/gate, rapor doğrulama, durum/log yazımı.
*/
import fs from 'fs';
import path from 'path';

const ROOT = 'c:\\codes\\bahis';
const VS_STATE = path ? path.join(ROOT, '.vscode', 'ceo-state.json') : null;
const LOG_DIR = path ? path.join(ROOT, 'logs') : null;

function ensureDir(p){ try{ fs.mkdirSync(p,{recursive:true}); }catch{} }
function stamp(){ return new Date().toISOString(); }
function writeJSON(fp, obj){ try{ ensureDir(path.dirname(fp)); fs.writeFileSync(fp, JSON.stringify(obj,null,2),'utf8'); }catch{} }
function logLine(file, msg){ try{ ensureDir(LOG_DIR); fs.appendFileSync(path.join(LOG_DIR,file), `[${stamp()}] ${msg}\n`, 'utf8'); }catch{} }

const POLITIKALAR15 = [
  '1) inx veri zinciri: kulx/verx > bahx > sdx > sample; input boş kalmamalı.',
  '2) uix: 14 kolon, sanitize+normalize, textContent, innerHTML blokesi ve MutationObserver guard zorunlu.',
  '3) anax tekil ve orchestrator+regexi tetikler; fallback akışı mevcut.',
  '4) turkceci yayın sadece onaylı; title/aria-label ile erişilebilir.',
  '5) ou.js çıktısı CEO onaysız yayınlanmaz; çizgi tekrarları filtrelenir.',
  '6) testekibi 4 aşamada bir raporlar; hatalar bloklayıcıdır.',
  '7) opportunity_engine ile senkron; yüksek değerler işaretlenir (onay sonrası).',
  '8) Orchestrator accepted → flattenMarkets şablonuna uyar; normalizeRows sonrası render.',
  '9) Filtre/sayfalama/kolon görünürlüğü stabil; export çıktıları eksiksiz ve sanitize edilmiş.',
  '10) Performans: ilk boyama/render süreleri kabul eşiğini aşmaz.',
  '11) Veri bütünlüğü: NaN/şüpheli içerik sanitize edilmeden yayınlanmaz.',
  '12) Çoklu dil altyapısı hazır (TR varsayılan, EN/FR genişleme).',
  '13) Onay kayıt altına alınır: kim/ne zaman/rapor → ceo-state.json + ceo.log.',
  '14) Onay iptal/geri çekme: yayın akışları otomatik kapanır.',
  '15) Akışlar idempotent: tekrarda çift bağlayıcı/sızıntı olmaz.'
];

let __state = { approved:false, lastReport:null, issues:[], updatedAt:null, meta:{} };

export function getPolicies(){ return POLITIKALAR15.slice(); }
export function getStatus(){ return { ...__state }; }
export function isApproved(){ return !!__state.approved; }

function validateReport(report={}){
  const issues=[];
  const ui=report.ui||{}, pipe=report.pipeline||{}, mod=report.modules||{}, qa=report.qa||{};
  if (ui.present && ui.thCount!==14) issues.push('UI: 14 kolon şartı sağlanmıyor');
  if (ui.present && !ui.safeRender) issues.push('UI: sanitize+normalize+textContent yok');
  if (ui.present && !ui.guard) issues.push('UI: innerHTML blokesi/MutationObserver yok');
  if (ui.present && !ui.input15) issues.push('UI: #src-input rows>=15 sağlanmıyor');
  if (!pipe.dataChainOk) issues.push('PIPE: veri zinciri (kulx>bahx>sdx>sample) doğrulanmadı');
  if (!pipe.anax) issues.push('PIPE: anax tetikleme yok');
  if (mod.ou && !mod.ou.ceoGate) issues.push('OU: CEO gate bağlı değil');
  if (mod.turkceci && !mod.turkceci.ceoGate) issues.push('TURKCECI: CEO gate bağlı değil');
  if (qa.failed>0) issues.push(`QA: ${qa.failed} hata var`);
  return issues;
}

export function submitReport(report){
  const issues = validateReport(report||{});
  __state.lastReport = report || null;
  __state.issues = issues;
  __state.updatedAt = stamp();
  writeJSON(VS_STATE, __state);
  logLine('ceo.log', `report issues=${issues.length}`);
  return { ok: issues.length===0, issues };
}

export function approve(meta={}){
  __state.approved = true;
  __state.updatedAt = stamp();
  __state.meta = { ...(meta||{}) };
  writeJSON(VS_STATE, __state);
  logLine('ceo.log', `APPROVED by=${meta?.by||'unknown'} note=${meta?.note||''}`);
  return { ok:true, approved:true };
}

export function reject(reason=''){
  __state.approved = false;
  __state.updatedAt = stamp();
  if (reason) __state.issues = (__state.issues||[]).concat(`REJECT: ${reason}`);
  writeJSON(VS_STATE, __state);
  logLine('ceo.log', `REJECTED reason=${reason}`);
  return { ok:true, approved:false };
}

// Gate: modüller yayın öncesi bunu çağırmalı
export function gate(){ return isApproved(); }

// Browser global
try{
  if (typeof window!=='undefined'){
    window.CEO = { getPolicies, getStatus, isApproved, submitReport, approve, reject, gate };
  }
}catch{}

if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('ceo.js')){
  console.log('ceo module loaded');
}
