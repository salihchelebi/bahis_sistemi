(function () {
  const bound = new Set();

  function onClickOnce(el, handler) {
    const id = el.id || el.getAttribute('data-action') || Math.random().toString(36).slice(2);
    if (bound.has(id)) return;
    bound.add(id);
    el.addEventListener('click', (ev) => {
      try { handler(ev); } catch (e) { console.error(e); }
    });
  }

  function initBindings(doc) {
    const d = doc || document;
    const btnCsv = d.querySelector('[data-action="export-csv"]');
    const btnTsv = d.querySelector('[data-action="export-tsv"]');
    if (btnCsv) onClickOnce(btnCsv, () => {
      if (window.Render) window.Render.exportTo(d, "csv");
    });
    if (btnTsv) onClickOnce(btnTsv, () => {
      if (window.Render) window.Render.exportTo(d, "tsv");
    });
  }

  const api = { initBindings };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    window.XB = api;
  }
})();
