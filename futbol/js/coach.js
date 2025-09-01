import fs from 'fs';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config({ path: 'C:\\codes\\bahis\\.vscode\\.env' });

const API_KEY = process.env.CHATGPT_API_KEY || process.env.OPENAI_API_KEY || '';
const client = API_KEY ? new OpenAI({ apiKey: API_KEY }) : null;

const LEXICON_FILE = 'C:\\codes\\bahis\\xterimler.js';
const TERMS_LIMIT = 1000;

function countLex(){
  try { return Math.max(Object.keys(globalThis.LEXICON||{}).length, Object.keys(globalThis.TERM_MAP||{}).length); }
  catch { return 0; }
}
function canAPI(){ return Boolean(client) && countLex() < TERMS_LIMIT; }
function saveGuide(key, entry){
  fs.appendFileSync(LEXICON_FILE,
    `\n// auto-add by coach.js\nif(typeof globalThis.LEXICON==='undefined'){globalThis.LEXICON={};}\nglobalThis.LEXICON[${JSON.stringify(key)}]=${JSON.stringify(entry,null,2)};`,
    'utf8'
  );
}
function sys(){ return {
  role:'system',
  content:
`Ben bu sistemin koçuyum. Kısa derslerle adım adım öğretirim.
Önce sözlüğe bakarım; yoksa API ile üretip kalıcı kaydederim.
TR/EN aynı anlamı korur; tekrar edilebilir ve sade anlatırım.
Regex→Parse→Orchestrator→Tabx yolu temel derstir.
Hızlı ipuçlarını notlara çeviririm.
1000 kayıt sonrası API kapalıdır.

STRICT JSON:
{ "title":"...", "steps":["...","...","..."] }`
}; }

export async function teach(topic, lang='tr'){
  const key = `GUIDE:${String(topic||'').trim()}`;
  const known = (globalThis.LEXICON||{})[key];
  if (known?.steps) return known;

  if (!canAPI()) return { title: lang==='en'?'Guide':'Kılavuz', steps: [] };

  const res = await client.chat.completions.create({
    model:'gpt-4o-mini', temperature:0.2,
    messages: [ sys(), {role:'user', content:`Dil: ${lang}\nKonu: ${topic||''}`} ]
  });
  const raw = res.choices?.[0]?.message?.content || '';
  const m = raw.match(/\{[\s\S]*\}/);
  let out = { title:'', steps:[] };
  try { out = JSON.parse(m[0]); } catch {}
  saveGuide(key, out);
  return out;
}

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle='2025-08-31-12'; module.exports.__edited_by='iter-batch-12'; } }catch(e){}
