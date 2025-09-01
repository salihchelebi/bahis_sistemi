// shim: expose a simple runPipeline(text, opts) on window.orchestrator when running in browser
(function(){
  if (typeof window === 'undefined') return;
  if (window.orchestrator && typeof window.orchestrator.runPipeline === 'function') return; // already present
  const orchestrator = window.OrchestratorUI || (window.OrchestratorUI = {});
  orchestrator.runPipeline = function(text, opts){
    try{
      opts = opts || {};
      // prefer orchestrateFromUI if available
      if (typeof window.OrchestratorUI === 'object' && typeof window.OrchestratorUI.orchestrateFromUI === 'function'){
        // write temp text into #odds if selector exists, else call orchestrateMarkets directly if available
        const txt = String(text||'');
        const q = (s)=>{ try{ return document.querySelector(s); }catch(e){ return null; } };
        const oddsEl = q('#odds') || q('#oranMetni') || q('#inx') || null;
        if (oddsEl){ try{ if('value' in oddsEl) oddsEl.value = txt; else oddsEl.textContent = txt; }catch(e){} }
        try{
          // if abortSignal passed, store controller globally for UI cancel button
          if (opts.abortSignal && typeof opts.abortSignal.aborted !== 'undefined'){
            try{ window.__anax_last_controller = { signal: opts.abortSignal, abort: function(){ try{ if(opts.abortSignal.throwIfAborted) opts.abortSignal.throwIfAborted(); }catch(e){} } }; }catch(e){}
          }
          return window.OrchestratorUI.orchestrateFromUI(Object.assign({}, opts||{}));
        }catch(e){}
      }
      // fallback: if orchestrateMarkets is available as a module export in page scope, call it
      if (typeof window.orchestrateMarkets === 'function'){
        // orchestrateMarkets is synchronous in current module; respect abortSignal by checking early
        if (opts.abortSignal && opts.abortSignal.aborted) return null;
        return window.orchestrateMarkets(String(text||''));
      }
    }catch(e){ console.warn('orchestrator_shim.runPipeline failed', e); }
    return null;
  };
  window.orchestrator = window.orchestrator || orchestrator;
})();
