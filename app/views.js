// HTML for the deal finder, built from the deal data. Every value is escaped before it
// goes into the page. No network: everything shown comes from data.js.
//
// Verdict rule (stated on the site, applied in data.js):
//   NEW LOW       40%+ off AND reported as a lowest-ever price
//   STRONG PRICE  25%+ off, or $100+ saved
//   FAIR DEAL     10-24% off
//   ROUTINE SALE  under 10% off — the "was" price does the work

import { VERDICTS, deals } from "./data.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;
export const checkedDay = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

export function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="badge badge-${escape(d.verdict)}">${escape(v.label)}</span>`;
}

function card(d) {
  return `<article class="card">
  <div class="card-top">${verdictBadge(d)}<span class="pct">${pctOff(d)}% off</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} · ${escape(d.category)} · ${escape(d.ends)}</p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="card-links"><a class="btn" href="#/deal/${encodeURIComponent(d.id)}">Why this verdict →</a>
  <a class="store-link" href="${escape(d.url)}" rel="noopener">At ${escape(d.store)} ↗</a></p>
  <p class="checked">Checked ${checkedDay(d.checked)}</p>
</article>`;
}

export function hero(stats) {
  return `<section class="hero">
  <p class="kicker">BLACK FRIDAY + CYBER MONDAY · CHECKED 28 NOV 2026</p>
  <h1>Real deal or trap?</h1>
  <p class="lede">24 Black Friday deals, each price-checked today against its store and its
  source — with the verdict on whether the discount is real, and the math to prove it.</p>
  <div class="hero-numbers">
    <div class="hero-num"><span class="num">${usd(stats.totalSaved)}</span><span class="num-label">total savings on this board</span></div>
    <div class="hero-num"><span class="num">${stats.newLows}</span><span class="num-label">new lows — lowest price ever</span></div>
    <div class="hero-num"><span class="num">${stats.traps}</span><span class="num-label">routine sales flagged as traps</span></div>
  </div>
  <p class="hero-big">Biggest single saving: <strong>${usd(stats.biggestSaved)} off the ${escape(stats.biggestTitle)}</strong></p>
</section>`;
}

export function controls(state, cats, stores) {
  const catBtns = ["All", ...cats]
    .map(
      (c) =>
        `<button type="button" data-cat="${escape(c)}" class="${state.cat === c ? "on" : ""}">${escape(c)}${c === "All" ? "" : ` (${state.catCounts[c] || 0})`}</button>`,
    )
    .join("");
  const storeOpts = ["All", ...stores]
    .map(
      (s) =>
        `<option ${state.store === s ? "selected" : ""}>${escape(s)}${s === "All" ? "" : ` (${deals.filter((d) => d.store === s).length})`}</option>`,
    )
    .join("");
  const storeHint = stores
    .map((s) => `${escape(s)} (${deals.filter((d) => d.store === s).length})`)
    .join(" · ");
  const discCounts = {
    50: deals.filter((d) => pctOff(d) >= 50).length,
    40: deals.filter((d) => pctOff(d) >= 40).length,
    "new-low": deals.filter((d) => d.verdict === "new-low").length,
    routine: deals.filter((d) => d.verdict === "routine").length,
  };
  const discOpts = [
    ["all", "Any discount"],
    ["50", `50% off or more (${discCounts[50]})`],
    ["40", `40% off or more (${discCounts[40]})`],
    ["new-low", `New lows only (${discCounts["new-low"]})`],
    ["routine", `Traps only (${discCounts.routine})`],
  ]
    .map(([v, l]) => `<option value="${v}" ${state.discount === v ? "selected" : ""}>${l}</option>`)
    .join("");
  const sortOpts = [
    ["savings", "Biggest $ saving"],
    ["pct", "Biggest % off"],
    ["price-asc", "Lowest price"],
    ["price-desc", "Highest price"],
  ]
    .map(([v, l]) => `<option value="${v}" ${state.sort === v ? "selected" : ""}>${l}</option>`)
    .join("");
  return `<section class="controls">
  <label class="search">Search <input id="q" type="search" placeholder="Search 24 deals…" value="${escape(state.q)}"></label>
  <div class="cats" role="group" aria-label="Category">${catBtns}</div>
  <div class="selects">
    <label>Store <select id="store">${storeOpts}</select></label>
    <label>Discount <select id="discount">${discOpts}</select></label>
    <label>Sort <select id="sort">${sortOpts}</select></label>
  </div>
  <p class="filter-hint">${storeHint} — ${discCounts[50]} deals at 50%+ off · ${discCounts["new-low"]} new lows · ${discCounts.routine} routine-sale traps</p>
</section>`;
}

export function listPage(deals, state, stats, cats, stores) {
  const rows = deals.map(card).join("");
  const n = deals.length;
  return `${hero(stats)}
${controls(state, cats, stores)}
<p class="count"><strong>${n} deal${n === 1 ? "" : "s"}</strong> shown · sorted by ${escape(state.sortLabel)} · prices checked 28 Nov 2026, 06:30 UTC</p>
${n === 0 ? '<p class="empty">No deal matches. Clear the search or widen the filters.</p>' : `<div class="grid">${rows}</div>`}
<p class="how"><strong>How a verdict is earned:</strong> NEW LOW means 40%+ off and reported as a
lowest-ever price · STRONG PRICE means 25%+ off or $100+ saved · FAIR DEAL means 10–24% off ·
ROUTINE SALE means under 10% off — the “was” price does the work. Every deal names its source
and check time, so you can verify it yourself.</p>`;
}

export function dealPage(d) {
  const v = VERDICTS[d.verdict];
  return `<p class="back"><a href="#/">← All 24 deals</a></p>
<article class="detail">
  <div class="card-top">${verdictBadge(d)}<span class="pct">${pctOff(d)}% off</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="meta">${escape(d.store)} · ${escape(d.category)} · ${escape(d.ends)}</p>
  <p class="verdict-line"><strong>${escape(v.label)}:</strong> ${escape(v.blurb)}</p>
  <p class="evidence big">${escape(d.evidence)}</p>
  <table class="math">
    <tr><th>Sale price</th><td class="math-price">${usd(d.price)}</td></tr>
    <tr><th>Usual price</th><td><s>${usd(d.was)}</s></td></tr>
    <tr><th>You save</th><td><strong>${usd(saved(d))} (${pctOff(d)}% off)</strong></td></tr>
  </table>
  <dl class="facts">
    <dt>Checked</dt><dd>${checkedDay(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
  </dl>
  <p><a class="btn big" href="${escape(d.url)}" rel="noopener">See it at ${escape(d.store)} ↗</a></p>
  <p class="fine">Prices move fast on Black Friday weekend — confirm the price at checkout
  before you pay. The link opens the store's own search for this exact product.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all 24 deals</a>.</p>`;
}
