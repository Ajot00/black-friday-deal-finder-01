// Deal or Trap? — a Black Friday deal finder that runs from static files.
// Routes (hash, so no server routing is needed):
//   #/            the board, with search + filters + sort
//   #/lows        the board, pre-filtered to new lows only
//   #/traps       the board, pre-filtered to routine sales (the traps)
//   #/deal/<id>   one deal, with the full verdict math
//
// window.__shotReady is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { deals, VERDICTS } from "./data.js";
import { listPage, dealPage, missingPage, pctOff, saved } from "./views.js";

const app = document.getElementById("app");
const CATS = [...new Set(deals.map((d) => d.category))].sort();
const STORES = [...new Set(deals.map((d) => d.store))].sort();

const stats = {
  totalSaved: deals.reduce((s, d) => s + saved(d), 0),
  newLows: deals.filter((d) => d.verdict === "new-low").length,
  traps: deals.filter((d) => d.verdict === "routine").length,
  biggestSaved: Math.max(...deals.map(saved)),
  biggestTitle: deals.reduce((a, b) => (saved(b) > saved(a) ? b : a)).title,
};

const SORT_LABEL = {
  savings: "biggest $ saving",
  pct: "biggest % off",
  "price-asc": "lowest price",
  "price-desc": "highest price",
};

const state = {
  q: "",
  cat: "All",
  store: "All",
  discount: "all",
  sort: "savings",
  catCounts: Object.fromEntries(CATS.map((c) => [c, deals.filter((d) => d.category === c).length])),
};

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.discount === "50" && pctOff(d) < 50) return false;
    if (state.discount === "40" && pctOff(d) < 40) return false;
    if (state.discount === "new-low" && d.verdict !== "new-low") return false;
    if (state.discount === "routine" && d.verdict !== "routine") return false;
    return true;
  });
  const by = {
    savings: (a, b) => saved(b) - saved(a),
    pct: (a, b) => pctOff(b) - pctOff(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  }[state.sort];
  return [...shown].sort(by);
}

function renderList() {
  const shown = applyFilters();
  app.innerHTML = listPage(shown, { ...state, sortLabel: SORT_LABEL[state.sort] }, stats, CATS, STORES);
  const q = app.querySelector("#q");
  q.addEventListener("input", () => {
    state.q = q.value;
    renderListKeepFocus();
  });
  app.querySelectorAll("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => {
      state.cat = b.dataset.cat;
      renderList();
    }),
  );
  app.querySelector("#store").addEventListener("change", (e) => {
    state.store = e.target.value;
    renderList();
  });
  app.querySelector("#discount").addEventListener("change", (e) => {
    state.discount = e.target.value;
    renderList();
  });
  app.querySelector("#sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderList();
  });
}

function renderListKeepFocus() {
  const pos = app.querySelector("#q").selectionStart;
  const val = app.querySelector("#q").value;
  renderList();
  const q = app.querySelector("#q");
  q.focus();
  q.setSelectionRange(pos, pos);
  void val;
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Deal or Trap?`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    if (hash.startsWith("#/lows")) {
      state.discount = "new-low";
    } else if (hash.startsWith("#/traps")) {
      state.discount = "routine";
    }
    document.title = "Deal or Trap? — 24 real Black Friday deals, checked 28 Nov 2026";
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", () => {
  if (!location.hash.startsWith("#/deal/")) {
    state.q = "";
    state.cat = "All";
    state.store = "All";
    if (!location.hash.startsWith("#/lows") && !location.hash.startsWith("#/traps")) {
      state.discount = "all";
    }
  }
  render();
});
render();
