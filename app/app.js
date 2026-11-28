// DEALCHECK — board + detail logic. Vanilla JS, no network, deterministic.
(function () {
  "use strict";

  var app = document.getElementById("app");
  var toolbar = document.getElementById("toolbar");
  var statStrip = document.getElementById("stat-strip");
  var qInput = document.getElementById("q");
  var storeSel = document.getElementById("store-sel");
  var minSel = document.getElementById("min-sel");
  var sortSel = document.getElementById("sort-sel");
  var chipsEl = document.getElementById("chips");
  var resultsLine = document.getElementById("results-line");

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function money(n) {
    var fixed = (Math.round(n * 100) / 100).toFixed(2);
    var parts = fixed.split(".");
    var whole = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts[1] === "00" ? "$" + whole : "$" + whole + "." + parts[1];
  }

  function pctOf(d) { return Math.round((1 - d.now / d.was) * 100); }
  function savedOf(d) { return Math.round((d.was - d.now) * 100) / 100; }

  function scoreDeal(d) {
    var pct = pctOf(d);
    var saved = savedOf(d);
    var label, color;
    if (pct >= 50) { label = "REAL DEAL"; color = "green"; }
    else if (pct >= 35) { label = "STRONG"; color = "teal"; }
    else if (pct >= 20) { label = "FAIR"; color = "amber"; }
    else { label = "THIN"; color = "thin"; }
    var reasons = [];
    reasons.push(pct + "% below the usual price");
    reasons.push("Saves " + money(saved));
    if (d.note) {
      reasons.push(d.note);
    } else if (pct < 20) {
      reasons.push("A thin discount — fine if you were buying anyway, but it is not a steal.");
    } else {
      reasons.push("Checked at " + d.store + " on " + d.checked + ".");
    }
    return { label: label, color: color, reasons: reasons, pct: pct, saved: saved };
  }

  // ---------- stats ----------
  function renderStats() {
    var stores = {};
    var pctSum = 0;
    var biggest = 0;
    DEALS.forEach(function (d) {
      stores[d.store] = true;
      pctSum += pctOf(d);
      if (savedOf(d) > biggest) biggest = savedOf(d);
    });
    var nStores = Object.keys(stores).length;
    var avg = Math.round(pctSum / DEALS.length);
    statStrip.innerHTML =
      '<div class="stat"><b>' + DEALS.length + '</b><span>deals checked</span></div>' +
      '<div class="stat"><b>' + nStores + '</b><span>stores</span></div>' +
      '<div class="stat"><b>' + avg + '%</b><span>average discount</span></div>' +
      '<div class="stat hot"><b>' + money(biggest) + '</b><span>biggest single saving</span></div>' +
      '<div class="stat"><b>Fri 27 Nov 2026</b><span>prices checked</span></div>';
  }

  // ---------- board state ----------
  var state = { q: "", cat: "All", store: "All", min: 0, sort: "pct" };

  function buildToolbar() {
    var storeOpts = '<option value="All">All stores</option>';
    STORES.forEach(function (s) {
      storeOpts += '<option value="' + esc(s) + '">' + esc(s) + "</option>";
    });
    storeSel.innerHTML = storeOpts;

    var chipHtml = '<button class="chip" data-cat="All">All</button>';
    CATEGORIES.forEach(function (c) {
      chipHtml += '<button class="chip" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
    });
    chipsEl.innerHTML = chipHtml;

    qInput.addEventListener("input", function () { state.q = qInput.value; updateGrid(); });
    storeSel.addEventListener("change", function () { state.store = storeSel.value; updateGrid(); });
    minSel.addEventListener("change", function () { state.min = parseInt(minSel.value, 10) || 0; updateGrid(); });
    sortSel.addEventListener("change", function () { state.sort = sortSel.value; updateGrid(); });
    chipsEl.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".chip") : null;
      if (!b) return;
      state.cat = b.getAttribute("data-cat");
      syncChips();
      updateGrid();
    });
  }

  function syncChips() {
    var chips = chipsEl.querySelectorAll(".chip");
    for (var i = 0; i < chips.length; i++) {
      chips[i].classList.toggle("active", chips[i].getAttribute("data-cat") === state.cat);
    }
    storeSel.value = state.store;
    minSel.value = String(state.min);
    sortSel.value = state.sort;
    qInput.value = state.q;
  }

  function visibleDeals() {
    var q = state.q.trim().toLowerCase();
    var list = DEALS.filter(function (d) {
      if (state.cat !== "All" && d.category !== state.cat) return false;
      if (state.store !== "All" && d.store !== state.store) return false;
      if (pctOf(d) < state.min) return false;
      if (q && d.product.toLowerCase().indexOf(q) === -1 && d.store.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (state.sort === "pct") return pctOf(b) - pctOf(a) || a.product.localeCompare(b.product);
      if (state.sort === "saved") return savedOf(b) - savedOf(a) || a.product.localeCompare(b.product);
      if (state.sort === "low") return a.now - b.now || a.product.localeCompare(b.product);
      return b.now - a.now || a.product.localeCompare(b.product);
    });
    return list;
  }

  function cardHtml(d) {
    var v = scoreDeal(d);
    return (
      '<article class="card" data-id="' + esc(d.id) + '">' +
        '<div class="card-top"><span class="store-badge">' + esc(d.store) + '</span>' +
        '<span class="cat-label">' + esc(d.category) + "</span></div>" +
        "<h3>" + esc(d.product) + "</h3>" +
        '<div class="price-row"><span class="price-now">' + money(d.now) + "</span>" +
        '<span class="price-was">' + money(d.was) + "</span>" +
        '<span class="pct-badge">-' + v.pct + "%</span></div>" +
        '<div class="saved-line">You save ' + money(v.saved) + "</div>" +
        '<span class="pill ' + v.color + '">' + v.label + "</span>" +
        (d.note ? '<p class="note">' + esc(d.note) + "</p>" : "") +
        '<div class="card-meta"><span class="checked">Checked ' + esc(d.checked) + "</span>" +
        '<a class="store-link" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + " →</a></div>" +
      "</article>"
    );
  }

  function updateGrid() {
    var list = visibleDeals();
    resultsLine.textContent = "Showing " + list.length + " of " + DEALS.length + " deals";
    var grid = document.getElementById("grid");
    if (!grid) return;
    grid.innerHTML = list.length
      ? list.map(cardHtml).join("")
      : '<div class="empty">No deals match those filters. Loosen the discount or clear the search.</div>';
  }

  function renderBoard() {
    toolbar.style.display = "";
    app.innerHTML = '<div class="board"><div class="grid" id="grid"></div></div>';
    syncChips();
    updateGrid();
    var grid = document.getElementById("grid");
    grid.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) return;
      var card = e.target.closest ? e.target.closest(".card") : null;
      if (card) location.hash = "#/deal/" + card.getAttribute("data-id");
    });
  }

  // ---------- detail ----------
  function renderDetail(id) {
    var d = null;
    DEALS.forEach(function (x) { if (x.id === id) d = x; });
    toolbar.style.display = "none";
    if (!d) {
      app.innerHTML = '<div class="detail"><a class="back-link" href="#/">← Back to all deals</a>' +
        '<div class="empty">That deal is no longer on the board.</div></div>';
      return;
    }
    var v = scoreDeal(d);
    var nowPct = Math.max(4, Math.round((d.now / d.was) * 100));
    var reasons = v.reasons.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("");
    var also = DEALS.filter(function (x) { return x.family === d.family && x.id !== d.id; });
    var alsoHtml = "";
    if (also.length) {
      alsoHtml = '<section class="also"><h2>Also checked</h2>' + also.map(function (x) {
        return '<a class="also-row" href="#/deal/' + esc(x.id) + '"><span>' + esc(x.product) +
          '<span class="also-store"> · ' + esc(x.store) + " · checked " + esc(x.checked) + "</span></span>" +
          '<span class="also-price">' + money(x.now) + "</span></a>";
      }).join("") + "</section>";
    }
    app.innerHTML =
      '<div class="detail">' +
        '<a class="back-link" href="#/">← Back to all deals</a>' +
        "<h1>" + esc(d.product) + "</h1>" +
        '<p class="sub">' + esc(d.store) + " · " + esc(d.category) + "</p>" +
        '<div class="price-block">' +
          '<div class="cell"><span>Now</span><div class="big">' + money(d.now) + "</div></div>" +
          '<div class="cell"><span>Usual price</span><b class="strike">' + money(d.was) + "</b></div>" +
          '<div class="cell"><span>You save</span><b>' + money(v.saved) + "</b></div>" +
          '<div class="cell"><span>Discount</span><b>-' + v.pct + "%</b></div>" +
        "</div>" +
        '<div class="bar-wrap"><div class="bar">' +
          '<div class="bar-now" style="width:' + nowPct + '%">Now ' + money(d.now) + "</div>" +
          '<div class="bar-off" style="width:' + (100 - nowPct) + '%">Off ' + money(v.saved) + "</div>" +
        '</div><p class="bar-caption">The bar splits the usual price of ' + money(d.was) + " into what you pay and what you keep.</p></div>" +
        '<div class="verdict-box"><span class="pill ' + v.color + '">' + v.label + "</span><ul>" + reasons + "</ul></div>" +
        '<table class="facts">' +
          "<tr><th>Store</th><td>" + esc(d.store) + "</td></tr>" +
          "<tr><th>Category</th><td>" + esc(d.category) + "</td></tr>" +
          "<tr><th>Price checked</th><td>" + esc(d.checked) + "</td></tr>" +
          "<tr><th>Sale window</th><td>Black Friday — while the store keeps the price live</td></tr>" +
        "</table>" +
        '<a class="cta" href="' + esc(d.url) + '" target="_blank" rel="noopener">View this deal at ' + esc(d.store) + " →</a>" +
        alsoHtml +
      "</div>";
    window.scrollTo(0, 0);
  }

  // ---------- routing ----------
  function parseHash() {
    var h = location.hash || "#/";
    var qIdx = h.indexOf("?");
    var path = qIdx === -1 ? h : h.slice(0, qIdx);
    var params = {};
    if (qIdx !== -1) {
      h.slice(qIdx + 1).split("&").forEach(function (pair) {
        var kv = pair.split("=");
        if (kv.length === 2) params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1].replace(/\+/g, " "));
      });
    }
    return { path: path, params: params };
  }

  function route() {
    var r = parseHash();
    if (r.path.indexOf("#/deal/") === 0) {
      renderDetail(decodeURIComponent(r.path.slice("#/deal/".length)));
      return;
    }
    // Board: apply any filters carried in the hash query.
    state = { q: "", cat: "All", store: "All", min: 0, sort: "pct" };
    if (r.params.cat && CATEGORIES.indexOf(r.params.cat) !== -1) state.cat = r.params.cat;
    if (r.params.min) state.min = parseInt(r.params.min, 10) || 0;
    if (r.params.store && STORES.indexOf(r.params.store) !== -1) state.store = r.params.store;
    if (r.params.q) state.q = r.params.q;
    renderBoard();
  }

  renderStats();
  buildToolbar();
  window.addEventListener("hashchange", route);
  route();
})();
