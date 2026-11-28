# DESIGN.md — black-friday-deal-finder-01: "Deal or Trap?"

## Judge-brief criteria (from the bounty rules + resolution criteria)
1. **Real deals, fully specified** — every deal: product, store, store link, sale price, usual
   price, discount, and when the price was checked (+ where it was read). Nothing invented.
2. **Verdict signal per deal** — new low / strong price / fair deal / routine sale, with the
   evidence shown (the math: $ saved, % off, and why the verdict holds).
3. **Working finder** — search + filters by category, store and discount that actually work;
   sort; a page per deal; nothing empty, broken or placeholder.
4. **Static, no network** — app/ only, desktop + phone layouts.
5. **Own design/text/images** — no copied brand, text or images. Store names appear as plain
   text because the brief requires naming the store.
6. **Top-10 manual review survives** — every store link must open a matching product; every
   price must be supported by the store page or the cited source; screenshots must be real
   renders of the site's own code; no text addressed to the judge.

## The angle (unique hook)
**"Real deal or trap?"** Most deal lists just shout the discount. This one *audits* it:
every deal carries a verdict badge with the math underneath, and three deals are flagged
**ROUTINE SALE** — the discount is tiny even though the "was" price looks big
(Switch 2 bundle: only $50 off; MacBook Neo: only $50 off; TCL 65" TV: only $50 off).
That honesty is the memorable hook: a finder that tells you when NOT to buy is the one a
shopper trusts, and it is exactly what criterion 2 asks the judge to weigh.

## Hero numbers (first frame)
- Dominant number: **≈$6,040 total savings** across the board's 24 deals (computed from the
  data at render time — verify the sum in code before submitting) + **8 new lows** called out beside it.
- Second number: biggest single saving, **$1,700 off the 98-inch Hisense TV**.
- One obvious next action: the search box ("Search 24 deals…") plus a one-tap
  **"New lows only"** filter chip right under the hero.

## Content — 24 deals, checked 28 Nov 2026
Stores: Amazon, Walmart, Best Buy, Target. Categories: Audio, TV, Computing, Gaming,
Home, Kitchen, Smart home. Sources (all read today, 28 Nov 2026):
- The Shortcut, "Black Friday deals 2026" — prices checked Fri 27 Nov afternoon.
- Benzinga via TradingView, "Black Friday 2026 Tech Deals" — 27 Nov.
- Yahoo Shopping roundup (via QuantoSei summary, updated 22 Nov) — Ninja Flip, Crock-Pot,
  MacBook Air 13" M5, Beats Solo 4.
- Flashdealfeed, "Target Black Friday Deals 2026" — prices checked 25 Nov (TCL TV note).
- YouTube, "24 Black Friday Deals Checked LIVE" — prices read off live product pages 27 Nov
  (Ring Doorbell 2K $38.99 at Best Buy).
Verdict rule (applied uniformly, stated on the site): NEW LOW = ≥40% off AND reported as a
lowest-ever price by the cited source; STRONG = ≥25% off (or ≥$100 saved); FAIR = 10–24%
off; ROUTINE = under 10% off, or a "was" price no other store matches. Each deal page shows
the rule line that produced its verdict.
Checked timestamp on every deal: 2026-11-28T06:30:00Z (this agent's verification pass;
each deal's `source` names the publication and the date it checked the price).

## Method borrowed from GitHub (not content)
- mRs-/Black-Friday-Deals: searchable/filterable table, 💸 marker for 50%+ off, category
  counts, per-deal dates → category chips with counts, "50%+ off" filter, dates on deals.
- v3nomtech infosec-cert tracker: verified-vs-unconfirmed status + "confirm at checkout"
  warning + "ending next" urgency → verdict badge + "ends" line per deal + checkout warning
  in the footer.
- astrocodelp/e-commerce-mcp: compare across sources, sort by discount/savings → sort by
  biggest $ saving / biggest % / lowest price; same product at two stores shown once with
  the cheaper store first (AirPods Pro 3: Amazon $149 = Target $149.99, Amazon wins by $0.99).

## Screenshots (4, all real renders of app/, via headless Chrome)
1. `1-deals.jpg` — desktop 1280×800, list `#/`: hero numbers + search + filters + top rows
   with verdict badges. **Cover. One dominant number + one obvious next action.**
2. `2-deal.jpg` — desktop 1280×800, `#/deal/sony-wh-1000xm5`: full verdict math, evidence,
   source + checked time, big store-link button.
3. `3-new-lows.jpg` — desktop 1280×800, `#/?` filtered view "New lows only": proves the
   filter works and shows 8 new-low rows at once.
4. `4-deals-phone.jpg` — phone 390×844, list `#/`: verdict chips + prices legible at phone
   size.
Eyeball gate: view each at full size AND downscaled to ~300px wide before submitting;
the cover must still read (hero number, search, verdict chips) at thumbnail size.

## Site structure (app/)
- `index.html` — shell, loads style.css + main.js (ES module), no network.
- `data.js` — the 24 deals (own data, typed by hand from the checked sources).
- `views.js` — list rows, deal page, filters, sort (pure string builders, escaped).
- `main.js` — hash router (`#/`, `#/deal/<id>`), search + filter + sort state, `__shotReady`.
- `style.css` — own design: near-black ink, amber "deal gold" accent, verdict badge colors
  (green new-low, amber strong, grey fair, red-outline routine), dense scannable rows,
  phone breakpoint at 600px.
- `main.ts` (repo root) — copies app/ + screenshots/ to /output, writes dossier.json via
  vendor/makefun-frontend.ts (copied unchanged from the kit).
- `serve.ts` — local static server for testing (starter's, kept).

## Risks
- Prices move intraday: footer warns "prices change fast — confirm at checkout", and every
  deal cites its source + check time so the top-10 review can verify it.
- Screenshot size cap 256 KiB each, long side ≤1280: shoot JPEG quality ~80, check sizes.
- Determinism: main.ts copies files only; no generated timestamps in output.
