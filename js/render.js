(function () {
  const HEADERS = [
    "PazarID","Pazar Adı","Maç","Lig","Tarih","Saat",
    "Oran1","OranX","Oran2","Marj %","EV %","Limit","Durum","QA Sayaç"
  ];

  function safe(v, fallback = "-") {
    return (v === null || v === undefined || v === "") ? fallback : v;
  }

  function ensureTable(doc) {
    const table = doc.getElementById('pazarTablo');
    if (!table) throw new Error("Tablo bulunamadı: #pazarTablo");
    // Thead sabit başlıklar
    const theadRow = doc.getElementById('pazarTheadRow');
    if (theadRow && theadRow.children.length < HEADERS.length) {
      // Eksik başlık varsa tamamla
      while (theadRow.children.length < HEADERS.length) {
        const th = doc.createElement('th');
        th.textContent = HEADERS[theadRow.children.length];
        theadRow.appendChild(th);
      }
    }
    // Tek tbody kuralı
    let tbody = doc.getElementById('pazarTbody');
    if (!tbody) {
      // varsa eski tbody'leri temizle
      Array.from(table.getElementsByTagName('tbody')).forEach(tb => tb.remove());
      tbody = doc.createElement('tbody');
      tbody.id = 'pazarTbody';
      table.appendChild(tbody);
    } else {
      // idempotent: sadece içerik temizle
      while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
    }
    return { table, tbody };
  }

  function sortByEV(data, asc = false) {
    const sign = asc ? 1 : -1;
    return [...data].sort((a,b) => {
      const av = Number(a.evPct ?? a.ev ?? 0);
      const bv = Number(b.evPct ?? b.ev ?? 0);
      return (av - bv) * sign;
    });
  }

  function rowFromItem(doc, item) {
    const tr = doc.createElement('tr');
    const cells = [
      safe(item.id),
      safe(item.name),
      safe(item.match),
      safe(item.league),
      safe(item.date),
      safe(item.time),
      safe(item.odds1, "N/A"),
      safe(item.oddsX, "N/A"),
      safe(item.odds2, "N/A"),
      safe(item.marginPct ?? item.margin ?? "N/A"),
      safe(item.evPct ?? item.ev ?? "0"),
      safe(item.limit ?? "—"),
      safe(item.status ?? "Aktif"),
      safe(item.qaCount ?? 0)
    ];
    cells.forEach(v => {
      const td = doc.createElement('td');
      td.textContent = v;
      if (v === "N/A" || v === "—" || v === "-") td.classList.add('warn');
      tr.appendChild(td);
    });
    return tr;
  }

  function renderTable(doc, data, opts = {}) {
    const { tbody } = ensureTable(doc);
    const dataArr = Array.isArray(data) ? data : [];
    const sorted = sortByEV(dataArr, !!opts.sortAsc);
    sorted.forEach(item => tbody.appendChild(rowFromItem(doc, item)));
    // Status güncelle
    const st = doc.getElementById('status');
    if (st) st.textContent = `Status: ${sorted.length} pazar listelendi (EV% ${opts.sortAsc ? "artan" : "azalan"}).`;
    return true;
  }

  function tableToDelimited(doc, delim = ",") {
    const table = doc.getElementById('pazarTablo');
    if (!table) throw new Error("Tablo yok");
    const rows = [];
    const head = Array.from(table.tHead.rows[0].cells).map(c => c.textContent.trim());
    rows.push(head.join(delim));
    const tbody = doc.getElementById('pazarTbody');
    Array.from(tbody.rows).forEach(r => {
      const cols = Array.from(r.cells).map(c => (c.textContent ?? "").replaceAll(delim, " "));
      rows.push(cols.join(delim));
    });
    return rows.join("\n");
  }

  function exportTo(doc, format = "csv") {
    const delim = format === "tsv" ? "\t" : ",";
    const payload = tableToDelimited(doc, delim);
    // Browser'da download tetikle; Node/jsdom testte sadece string döndür
    if (typeof window !== "undefined" && window.Blob && doc.createElement) {
      const blob = new Blob([payload], { type: "text/plain;charset=utf-8" });
      const a = doc.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `pazarlar.${format}`;
      doc.body.appendChild(a);
      a.click();
      setTimeout(() => a.remove(), 0);
    }
    return payload;
  }

  function renderTableAlt(doc, data, opts = {}) {
    // Alternatif modül: aynı mantık, farklı strateji (ör. ev hesaplamasını ignore edip sırala)
    return renderTable(doc, data, Object.assign({}, opts, { sortAsc: false }));
  }

  // Uygulama alanına bağla
  const api = { renderTable, renderTableAlt, exportTo, HEADERS };
  try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; } }catch(e){}
  try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-21:40'; module.exports.__edited_by='iter-batch-80'; } } catch(e) {}
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    window.Render = api;
  }
})();
