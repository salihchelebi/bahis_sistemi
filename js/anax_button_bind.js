// Minimal binding for the ANALİZ button -> POST to local anax server
(function(){
  function qs(k){ try{ return new URLSearchParams(location.search).get(k); }catch{return null} }
  function post(url, body){ return fetch(url, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})}).then(r=>r.ok).catch(()=>false); }
  function setStatus(txt){ try{ const st=document.getElementById('status'); if(st) st.textContent=txt; }catch{} }
  function onClick(e){
    e.preventDefault();
    setStatus('ANAX: tetikleniyor...');
    const payload = { triggeredBy: 'ui.anax', ts: new Date().toISOString(), dryRun: false };
    post('http://localhost:8099/run', payload).then(ok=>{
      if(ok){ setStatus('ANAX: tetikleme başarılı'); }
      else { setStatus('ANAX: tetikleme başarısız (server yok)'); }
    }).catch(()=>{ setStatus('ANAX: tetikleme hatası'); });
  }
  function bind(){ const btn=document.getElementById('analyzeBtn'); if(!btn) return; btn.addEventListener('click', onClick); }
  if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded', bind, {once:true}); } else { bind(); }
})();
