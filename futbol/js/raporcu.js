import fs from 'fs';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config({ path: 'C:\\codes\\bahis\\.vscode\\.env' });

const API_KEY = process.env.CHATGPT_API_KEY || process.env.OPENAI_API_KEY || '';
const client = API_KEY ? new OpenAI({ apiKey: API_KEY }) : null;

const LEXICON_FILE = 'C:\\codes\\bahis\\xterimler.js';
const TERMS_LIMIT = 1000;

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = '2025-08-31-8'; module.exports.__note='iter-batch-8'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cont = (module.exports.__iter_cont||0) + 1; module.exports.__stamp='2025-08-31-12'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-93'; } } catch(e) {}

function countLex(){
  try { return Math.max(Object.keys(globalThis.LEXICON||{}).length, Object.keys(globalThis.TERM_MAP||{}).length); }
  catch { return 0; }
}
function canAPI(){ return Boolean(client) && countLex() < TERMS_LIMIT; }
function savePhrase(key, entry){
  fs.appendFileSync(LEXICON_FILE,
    `\n// auto-add by raporcu.js\nif(typeof globalThis.LEXICON==='undefined'){globalThis.LEXICON={};}\nglobalThis.LEXICON[${JSON.stringify(key)}]=${JSON.stringify(entry,null,2)};`,
    'utf8'
  );
}
function systemMsg(){ return {
  role:'system',
  content:
`Ben spor gazetecisiyim; QA test verisini sahadan canlı yayın gibi özetlerim.
Önce sözlüğe bakarım; kalıp cümle varsa kullanırım, yoksa API ile üretirim.
Rapor TR/EN hazırlanır; objektif, kısa, anlaşılırdır.
Hata, fırsat, öneri bölümleri net yazılır.
Kullanıcı güveni için açık ve şeffaf bir dille yazarım.
Yeni kalıp cümleleri sözlüğe kaydederim; tekrarları azaltırım.
1000 kayıt sonra API'yi kapatırım.

STRICT JSON:
{ "title":"...", "summary":"...", "bullets":["...","...","..."] }`
}; }

export async function summarizeQA(testResults, lang='tr'){
  const key = `QA:${String(testResults?.id||'generic')}`;
  const known = (globalThis.LEXICON||{})[key];
  if (known?.summary) return known;

  if (!canAPI()) {
    return { title: lang==='en'?'QA Summary':'QA Özeti', summary: (testResults?.text||'Kısa özet'), bullets: [] };
  }

  const res = await client.chat.completions.create({
    model:'gpt-4o-mini', temperature:0.2,
    messages: [
      systemMsg(),
      {role:'user', content:`Dil: ${lang}\nTest Sonuçları JSON:\n${JSON.stringify(testResults||{})}`}
    ]
  });
  const raw = res.choices?.[0]?.message?.content || '';
  const m = raw.match(/\{[\s\S]*\}/);
  let out = { title:'', summary:'', bullets:[] };
  try { out = JSON.parse(m[0]); } catch {}
  savePhrase(key, out);
  return out;
}
