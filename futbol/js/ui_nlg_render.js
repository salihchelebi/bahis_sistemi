try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = '2025-08-31-8'; module.exports.__note='iter-batch-8'; } }catch(e){}

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_minor = (module.exports.__iter_minor||0) + 1; module.exports.__tag='iter-2025-08-31-14'; } }catch(e){}

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-92'; } } catch(e) {}

export function injectBannerAndRecs({ banner, recommendations, riskNote }){
  const bn = document.getElementById('nlg-banner');
  const ul = document.getElementById('nlg-recos');
  const rk = document.getElementById('nlg-risk');

  if (bn) bn.textContent = banner || '';
  if (rk) rk.textContent = riskNote || '';
  if (ul){
    ul.innerHTML = '';
    (recommendations||[]).forEach(t=>{
      const li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
  }
}

/** Gövde çizildikten sonra ilgili hücrelere " (not)" ekler. */
export function applyParenNotesToGrid(notesPerRow){
  try{
    const tb = document.getElementById('body'); if(!tb) return;
    const trs = Array.from(tb.querySelectorAll('tr'));
    trs.forEach((tr, idx)=>{
      const notes = notesPerRow?.[idx]; if(!notes) return;
      const cells = tr.children;
      const map = { prob:2, fair:3, book:4, edge:5, ev:7 };
      Object.entries(map).forEach(([k, i])=>{
        const td = cells[i]; const n = notes[k];
        if (td && n){ td.textContent = `${td.textContent} (${n})`; }
      });
    });
  }catch{}
}

/** Yardımcı: metne " (not)" ekleyecek basit yardımcı (gerekirse) */
export function withParenNote(value, note){
  const v = value==null ? '' : String(value);
  const n = note ? ` (${String(note)})` : '';
  return v + n;
}
