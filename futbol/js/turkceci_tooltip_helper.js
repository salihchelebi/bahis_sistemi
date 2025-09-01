import fs from 'fs';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config({ path: 'C:\\codes\\bahis\\.vscode\\.env' });

const API_KEY = process.env.CHATGPT_API_KEY || process.env.OPENAI_API_KEY || '';
const client = API_KEY ? new OpenAI({ apiKey: API_KEY }) : null;

const LEXICON_FILE = 'C:\\codes\\bahis\\xterimler.js';
const TERMS_LIMIT = 1000;

function countLex(){
  try {
    // xterimler.js browser global uyumlu (append edilen yapı)
    const L = globalThis.LEXICON || {};
    const T = globalThis.TERM_MAP || {};
    return Math.max(Object.keys(L).length, Object.keys(T).length);
  } catch { return 0; }
}
function canAPI(){ return Boolean(client) && countLex() < TERMS_LIMIT; }
function save(key, entry){
  fs.appendFileSync(LEXICON_FILE,
    `\n// auto-add by tooltip helper\nif(typeof globalThis.LEXICON==='undefined'){globalThis.LEXICON={};}\nglobalThis.LEXICON[${JSON.stringify(key)}]=${JSON.stringify(entry,null,2)};`,
    'utf8'
  );
}
function systemMsg(){ return {
  role:'system',
  content:
`Ben bu projenin metafor yazarıyım. Terimleri üç kısa metaforla açıklarım.
Önce xterimler sözlüğüne bakarım; bulursam API'yi tetiklemem.
UI diline göre TR/EN üretirim, kısa ve net yazarım.
Metaforlar görsel çağrışım oluşturur, kullanıcıyı yormaz.
Yeni üretimleri sözlüğe eklerim; 1000 kayıt sonra API'yi kapatırım.

STRICT JSON:
{ "tooltip": ["...","...","..."] }`
}; }

export async function metaphors(key, lang='tr'){
  const k = String(key||'').trim();
  const known = (globalThis.LEXICON || {})[k];
  if (known?.tooltip?.length) return known.tooltip.slice(0,3);

  if (!canAPI()) return [];

  const res = await client.chat.completions.create({
    model:'gpt-4o-mini', temperature:0.2,
    messages: [ systemMsg(), {role:'user', content:`Terim: ${k}\nDil: ${lang}\nSTRICT JSON ver.`} ]
  });
  const raw = res.choices?.[0]?.message?.content || '';
  const m = raw.match(/\{[\s\S]*\}/);
  let out = { tooltip: [] };
  try { out = JSON.parse(m[0]); } catch {}
  const entry = { tr: known?.tr || k, en: known?.en || k, tip: known?.tip || '', tooltip: (out.tooltip||[]).slice(0,3) };
  save(k, entry);
  return entry.tooltip;
}

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__iterNote='iter-2025-08-31-6'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_tag='2025-08-31-5'; module.exports.__edited_by='iter-batch-5'; } } catch(e) {}
