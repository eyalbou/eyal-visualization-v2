# v2 Component Recipes

Typography tokens: [soft-ui-tokens.md](soft-ui-tokens.md) type scale.

## Hero KPI (3-up grid, third column wider)

```css
.kpi-grid { grid-template-columns: 1fr 1fr 1.35fr; gap: 16px; }

.kpi { position: relative; overflow: hidden; text-align: center; }
.kpi-value { font-size: var(--text-kpi); }
.kpi::after {
  content: "";
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 3px;
  background: var(--border);
}
.kpi.hero::after {
  height: 4px;
  background: var(--accent);
}
.kpi.hero {
  background: linear-gradient(135deg, var(--accent-glow) 0%, transparent 58%), var(--surface);
}
.kpi.hero .kpi-value {
  font-size: var(--text-kpi-hero);
  color: var(--accent);
}
.kpi.hero.is-bad::after { background: var(--danger); }
.kpi.hero.is-bad {
  background: linear-gradient(135deg, var(--danger-soft) 0%, transparent 58%), var(--surface);
}
.kpi.hero.is-bad .kpi-value { color: var(--danger); }
```

KPI card content (label, value, caption, trend chip) is **centered**. Values use `--text-kpi` 33px, hero `--text-kpi-hero` 38px. Do not shrink them back to 28 / 32.

Top line and value color **must** use the same token. That token is `--accent` only when the hero is good-when-up or magnitude-only (analysed n, CSAT). **TOR / DSAT / dissatisfaction / rage share start as `.kpi.hero.is-bad`** -- do not copy `.kpi.hero` accent chrome and forget the class. Optional: `DATA` rows carry `direction: "worse" | "better" | "magnitude"` and `renderAll()` maps that onto `.is-bad`. Wash uses the matching `*-soft` at 8-12% opacity. Full rules: [color-valence.md](color-valence.md).

## Severity fills (heat / TOR / mild → rage)

Use tokens, never one-off hex. Color in-bar type with the matching `--sev-*-ink`.

```css
.heat-ok  { background: var(--sev-ok);  color: var(--sev-ok-ink); }
.heat-lo  { background: var(--sev-lo);  color: var(--sev-lo-ink); }
.heat-mid { background: var(--sev-mid); color: var(--sev-mid-ink); }
.heat-hi  { background: var(--sev-hi);  color: var(--sev-hi-ink); }
.heat-max { background: var(--sev-max); color: var(--sev-max-ink); }
```

3-stop default: lo → mid → hi. Add `.heat-ok` only when the scale has a healthy band; `.heat-max` when it has critical. White on yellow/orange/green fails. See [color-valence.md](color-valence.md).

## Active Snap Card

```css
.snap-card { position: relative; overflow: hidden; }
.snap-card::after {
  content: "";
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 3px;
  background: transparent;
}
.snap-card.active-pop {
  background: linear-gradient(135deg, var(--accent-glow) 0%, transparent 55%), var(--surface);
}
.snap-card.active-pop::after {
  background: var(--accent);
}
```

Do **not** use `box-shadow: 0 0 0 2px var(--accent)` ring -- use top bar + wash instead.

## KPI grid: prevalence + top drivers (RCA)

Four equal columns when showing **1 prevalence + 3 top root causes**:

```css
.kpi-grid { grid-template-columns: repeat(4, 1fr); gap: 14px; }
.kpi.hero .val { font-size: var(--text-kpi-hero); color: var(--accent); }
/* .kpi.hero.is-bad .val { color: var(--danger); } when prevalence is bad-when-up */
```

Each non-hero card: driver label (truncated), `fmtPct(share)`, subtitle `{count} loops`.

## Elaboration panel (info icon hover)

For methodology, Wilson CI, multi-label notes, driver definitions:

```html
<span style="position:relative;display:inline-flex">
  <button type="button" class="info-btn" aria-label="More info">i</button>
  <div class="elab-panel">…HTML explanation…</div>
</span>
```

```css
.info-btn { width:22px;height:22px;border-radius:50%;background:var(--canvas);cursor:pointer; }
.elab-panel { display:none; position:absolute; z-index:20; top:100%; padding:14px;
  background:var(--surface); border:1px solid var(--border); border-radius:12px;
  box-shadow:var(--shadow-md); font-size:var(--text-xs); min-width:220px; }
.elab-panel.open { display:block; }
```

Toggle `.open` on click; close on outside click. Use on KPI labels and section headers -- not for data that belongs in the main narrative.

## Driver deep-dive block (RCA)

Per top driver: headline + share, ranked initiator bars, then [matching evidence](analytics-storytelling.md#evidence-drill-down). Keep lookup rows in Sampling.

## Size + shift rows (A/B cause comparison)

For "why did X move between A and B": reason chips, coded comments, drivers. Each row answers how big the cause is and how it moved in B. Replaces the A share / B share / p table. Rules: [SKILL.md](../SKILL.md#comparisons-show-the-shift-not-the-report).

```
Cause (410)                    Share of comments (410)  Change in B
Phone callback failed (103)    ██████████████  25.1%        ▕▬        -1.2pp   (faded: chance)
"rang once and disconnected"
Problem not solved (60)        ████████        14.6%         ▬▬▬▏     +2.3pp   (orange: worse)
```

```html
<div class="legend">
  <span style="--sw: var(--warning)">Worse in B</span>
  <span style="--sw: var(--success)">Better in B</span>
  <span class="sw-chance" style="--sw: var(--ink-soft)">Faded: could be chance</span>
</div>
<div class="shift-grid" id="themeShift"></div>
<div class="insight read"><ul id="themeRead"></ul></div>
<details class="collapse-card nested"><summary><i class="ph ph-caret-right" aria-hidden="true"></i>Full numbers by group</summary>
  <div class="tbl-wrap"><table class="data" id="themeTable"></table></div></details>
```

```css
.shift-grid { display: grid; grid-template-columns: minmax(240px, 1.4fr) minmax(160px, 1fr) minmax(200px, 1fr); gap: 12px 32px; align-items: center; margin-top: 24px; }
.shift-head { font-size: var(--text-xs); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-soft); padding-bottom: 8px; border-bottom: 1px solid var(--border); }
.shift-group { grid-column: 1 / -1; font-size: var(--text-sm); font-weight: 600; margin-top: 12px; }
.shift-name { font-size: var(--text-base); font-weight: 600; }
.cnt { color: var(--ink-soft); font-weight: 400; font-variant-numeric: tabular-nums; white-space: nowrap; }
.shift-quote { font-size: var(--text-sm); font-style: italic; color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.size-cell, .shift-cell { display: flex; align-items: center; gap: 8px; font-size: var(--text-sm); font-weight: 600; font-variant-numeric: tabular-nums; }
.size-track { flex: 1; height: 12px; border-radius: var(--radius-pill); background: var(--canvas-deep); overflow: hidden; }
.size-fill { height: 100%; border-radius: var(--radius-pill); background: var(--accent); }
.shift-track { position: relative; flex: 1; height: 20px; }
.shift-track::before { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 1px; background: var(--border-strong); }
.shift-fill { position: absolute; top: 4px; height: 12px; border-radius: 6px; }
.shift-fill.worse { background: var(--warning); }
.shift-fill.better { background: var(--success); }
.shift-fill.neutral { background: var(--ink-soft); }
.shift-fill.is-chance { opacity: 0.35; }
.shift-val { width: 64px; text-align: right; }
.shift-val.is-chance { color: var(--ink-soft); font-weight: 500; }
.legend .sw-chance::before { opacity: 0.35; }
.card .insight.read { box-shadow: none; background: var(--canvas); margin: 24px 0 0; padding: 16px 20px; }
details.collapse-card.nested { box-shadow: none; padding: 16px 0 0; margin: 16px 0 0; border-top: 1px solid var(--border); border-radius: 0; background: none; }
@media (max-width: 900px) { .shift-grid { grid-template-columns: 1fr; gap: 4px; } .shift-head { display: none; } }
```

Item shape, computed upstream (Python), so the page never runs a test:

```javascript
// share: % of the pooled base; shift: B share minus A share, in pp, same base
// real: two-sided z-test p < 0.05; polarity: "bad" (complaint) | "good" | "neutral"
// a, b: raw counts per group; the row label shows (a + b)
{ name: "Problem not solved", quote: "cannot resolve the issue...", a: 26, b: 34, share: 14.6, shift: 2.3, real: false, polarity: "bad" }
```

```javascript
function fmtPp1(v) { return v == null || isNaN(v) ? "-" : (v > 0 ? "+" : "") + Number(v).toFixed(1) + "pp"; }
function shiftTone(x) {
  if (x.polarity === "neutral") return "neutral";
  return (x.shift > 0) === (x.polarity === "bad") ? "worse" : "better";
}
const cnt = (n) => n == null ? "" : ` <span class="cnt">(${fmtNum(n)})</span>`;
// groups: [{ title?, total?, items: [...] }]; total: base for the headers
function shiftRows(groups, sizeHead, nameHead, total) {
  const all = groups.flatMap((g) => g.items);
  const maxShift = Math.max(5, ...all.map((x) => Math.abs(x.shift)));   // floor 5pp so noise stays small
  const maxShare = Math.max(...all.map((x) => x.share));
  const row = (x) => {
    const w = 50 * Math.abs(x.shift) / maxShift, chance = x.real === false ? "is-chance" : "";
    const pos = x.shift >= 0 ? `left:50%;width:${w}%` : `right:50%;width:${w}%`;
    return `<div><div class="shift-name">${escHtml(x.name)}${cnt(x.a + x.b)}</div>${x.quote ? `<div class="shift-quote" title="${escHtml(x.quote)}">\u201C${escHtml(x.quote)}\u201D</div>` : ""}</div>
      <div class="size-cell"><div class="size-track"><div class="size-fill" style="width:${100 * x.share / maxShare}%"></div></div><span>${fmtPct(x.share)}</span></div>
      <div class="shift-cell"><div class="shift-track"><div class="shift-fill ${shiftTone(x)} ${chance}" style="${pos}"></div></div><span class="shift-val ${chance}">${fmtPp1(x.shift)}</span></div>`;
  };
  return `<div class="shift-head">${nameHead || "Cause"}${cnt(total)}</div><div class="shift-head">${sizeHead}${cnt(total)}</div><div class="shift-head">Change in B</div>` +
    groups.map((g) => (g.title ? `<div class="shift-group">${escHtml(g.title)}${cnt(g.total)}</div>` : "") + g.items.map(row).join("")).join("");
}
```

Only pass comparable groups with valid bases and redacted quotes. Show the two bases beside the chart. If no test was run, omit `real` and the chance legend and label the comparison descriptive. The info hover explains calculation and any test. The closed table holds A n, B n, A share, B share and change. No p column there either.

**Bracketed totals, both places.** Row label: `Cause (a + b)`. Headers: cause and share headers get the overall base, count headers get their group base (`A comments (194)`, `B comments (216)`), group header rows get the group base (`Okay scores (230)`). Change columns get none. Same `cnt()` helper in the collapsed table:

```javascript
`<thead><tr><th>Main cause${cnt(total)}</th><th class="num">A comments${cnt(totA)}</th><th class="num">B comments${cnt(totB)}</th>...`
items.map((x) => `<tr><td>${escHtml(x.name)}${cnt(x.a + x.b)}</td>...`)
```

---

## Trend Chip (cross-population, not time series)

```html
<span class="trend-chip neutral">
  <i class="ph ph-scales" aria-hidden="true"></i>
  +7.44pp vs Priority + Studio
</span>
```

```css
.trend-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--text-xs);
  font-weight: 600;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
}
.trend-chip.neutral { color: var(--ink-soft); background: var(--canvas-deep); }
.trend-chip.better { color: var(--success); background: var(--success-soft); }
.trend-chip.worse { color: var(--danger); background: var(--danger-soft); }
```

Chip color follows **valence**, not geometry. TOR / DSAT / dissatisfaction **up** is `.worse`, not `.up` in green. Prefer `.better` / `.worse`. See [color-valence.md](color-valence.md).

## Anti-pattern: histogram sparklines on snap cards

Histogram bucket percentages are **not** a time series. Mini area charts at the bottom of population cards imply temporal change and mislead. Remove them. Reserve sparklines for dated metrics only.

## Survey funnel (CSS columns)

3-stage conversion (eligible → view → submit): not Chart.js. Conversion chip is the hero number. Population pills + `% from` sit on the **right** of the card header. Nearly-solid bars (4-8% sheen). **Rule:** one hue family per population, 400 / 500 / 600, 4-8% sheen, no neon orange. Cara All / sky / violet / apricot in [funnel-graph.md](funnel-graph.md) is a **worked example**, not a global palette. Do not paint Chatbot apricot onto an unrelated dashboard.

Full layout, tokens, copy, CSS, and JS: [funnel-graph.md](funnel-graph.md). Self-contained graph: [assets/funnel-graph.html](../assets/funnel-graph.html).

---

## Overview finding cards

Required on Overview **after** the stake chart. Not for app-shell. Stake + what to look at on the next tabs. **Not** actions.

**Title:** finding (`Premium is 41.0% of TOR`). Not a verb (`Stop routing Premium`).

**Reason:** **≤20 words, 1 sentence** ([Copy budget](../SKILL.md#copy-budget-hard-caps)), 1-2 numbers.

Layout: `.action-strip` carousel -- swipe + arrows, `scroll-snap`. 3-5 cards. Same `.action-card` chrome and pointer glow. Full rules: [SKILL.md](../SKILL.md#overview-finding-cards-carousel).

```css
.action-strip {
  display: flex; gap: 16px; overflow-x: auto;
  scroll-snap-type: x mandatory; scrollbar-width: none;
  padding: 8px 4px 20px;
}
.action-strip .action-card {
  flex: 0 0 min(360px, 82vw); min-height: 280px;
  scroll-snap-align: start;
}
```

---

## Recommendations action grid

Home of **action items**. Tab label **Recommendations**. After drill-downs, before Sampling. Skip the tab if there is no move. Do not invent cards. Do not duplicate on Overview.

**Title:** verb-first (`Stop repeating a failed step`). Not a finding, not a theme.

**Reason:** **≤20 words, 1 sentence** ([Copy budget](../SKILL.md#copy-budget-hard-caps)), 1-2 numbers via `fmtNum` / `fmtInt` / `fmtPct`. Not SQL, not the evidence chain. A scored comparison row uses `.row-reason` under the same cap.

Layout: `.action-grid` -- **3 columns**, 16px gap, **no carousel**. 1-6 cards, recommended build order. 4 = 3+1, 5 = 3+2. **Do not pad** empty cells. Rank `01`. Title `--text-h3`, reason `--text-sm` / `--ink-soft`. Optional Phosphor icon, owner / effort chips, one highlighted stat. **Pointer-follow glow default ON.** Off under `prefers-reduced-motion`. Below ~768px: 1 column, no horizontal scroll.

**Type color.** Blue primary, purple add, mint go (`#2F9E90`), yellow wait/look (`#ff9500` as type, never a fill), red severe-only. Use 2-3 colors when enough. Title keyword + labeled footer. Body ink. Glow uses the card's type color. Full table: [SKILL.md Recommendations](../SKILL.md#recommendations-tab-action-grid).

```javascript
actions: [
  { rank: 1, title: "Stop repeating a failed step", n: 193, agree: 0.92,
    reason: (a) => fmtNum(a.n) + " sessions, " + fmtPct(a.agree * 100) + " agreement - cheapest P0." }
]
```

```css
.action-card {
  --glow-x: 50%; --glow-y: 50%;
  --c-topic: var(--type-blue);
  --c-topic-soft: var(--type-blue-soft);
  --c-stat: var(--c-topic);
  position: relative; display: flex; flex-direction: column; gap: 12px;
  padding: 20px; border-radius: 16px;
  background: var(--surface);
  box-shadow: var(--shadow-md);
}
.action-card::after {
  content: ""; pointer-events: none; position: absolute; inset: -2px;
  border-radius: inherit; border: 2px solid transparent;
  background: radial-gradient(180px 180px at var(--glow-x) var(--glow-y),
    color-mix(in srgb, var(--c-topic) 55%, transparent), transparent 70%) border-box;
  mask: linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
}
.action-rank {
  width: 36px; height: 36px; border-radius: 50%;
  display: grid; place-items: center;
  font-weight: 700; font-size: var(--text-sm);
  background: var(--c-topic-soft); color: var(--c-topic);
}
.action-card h3 { margin: 0; font-size: var(--text-h3); letter-spacing: -0.03em; }
.action-card h3 i, .action-card .topic { color: var(--c-topic); }
.action-reason { margin: 0; font-size: var(--text-sm); color: var(--ink-soft); line-height: 1.55; flex: 1; }
.action-stat { font-size: var(--text-h3); font-weight: 700; color: var(--c-stat); }
.action-card.is-blue { --c-topic: var(--type-blue); --c-topic-soft: var(--type-blue-soft); }
.action-card.is-purple { --c-topic: var(--type-purple); --c-topic-soft: var(--type-purple-soft); }
.action-card.is-mint { --c-topic: var(--type-mint); --c-topic-soft: var(--type-mint-soft); }
.action-card.is-yellow { --c-topic: var(--type-yellow); --c-topic-soft: var(--type-yellow-soft); }
.action-card.is-red { --c-topic: var(--type-red); --c-topic-soft: var(--type-red-soft); }

.action-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.action-grid .action-card { min-height: 220px; }
@media (max-width: 768px) {
  .action-grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .action-card::after { display: none; }
}
```

```javascript
document.querySelectorAll(".action-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--glow-x", (e.clientX - r.left) + "px");
    card.style.setProperty("--glow-y", (e.clientY - r.top) + "px");
  });
});
```
