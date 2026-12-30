# State Patterns (v2)

Toasts, empty, loading, validation, success, plus pill toggles, filter chips, switches, badges.

Tokens: [soft-ui-tokens.md](soft-ui-tokens.md)

---

## Pill population toggle (synced)

```html
<div class="pop-toggle" role="tablist" aria-label="Population selector">
  <button class="pop-btn active" data-pop="exposed" role="tab" type="button" aria-selected="true">Exposed</button>
  <button class="pop-btn" data-pop="baseline" role="tab" type="button" aria-selected="false">Baseline</button>
</div>
```

```css
.pop-toggle {
  display: flex;
  flex-wrap: nowrap;
  gap: 4px;
  padding: 4px;
  background: var(--canvas-deep);
  border-radius: var(--radius-pill);
  overflow-x: auto;
}
.pop-btn {
  flex-shrink: 0;
  white-space: nowrap;
  padding: 8px 16px;
  border: none;
  border-radius: var(--radius-pill);
  font-family: inherit;
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--ink-soft);
  background: transparent;
  cursor: pointer;
  transition: background 100ms ease, color 100ms ease, box-shadow 100ms ease;
}
.pop-btn:hover:not(.active) { color: var(--ink); background: rgba(0,0,0,0.04); }
.pop-btn.active {
  background: var(--accent);
  color: #fff;
  box-shadow: var(--shadow-sm);
}
.pop-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.pop-btn:active:not(.active) { transform: scale(0.98); }
```

Sync duplicates. **No motion on no-ops:** if the clicked value is already current, return before `renderAll()`. Same for tabs, metric pills, filter chips, and theme. Full table: [No motion on no-ops](#no-motion-on-no-ops).

```javascript
function setPopulation(key) {
  if (key === currentPop) return;
  currentPop = key;
  document.querySelectorAll(".pop-btn[data-pop]").forEach((btn) => { // not the section tabs, which reuse .pop-btn
    const active = btn.dataset.pop === key;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  renderAll();
}
```

---

## No motion on no-ops

Motion exists to show a **change**. If the click (or render) does not change what is on screen, there is no transition -- so there is no animation. Early-return in the setter. Do not call `renderAll()`. Do not destroy or `update` the chart. Do not replay CSS `rise` / canvas enter.

```javascript
function setTab(id) {
  if (id === currentTab) return;
  currentTab = id;
  // toggle .active on tab buttons and on the matching #view-<id> panel
  if (id === "overview" && histChart) histChart.resize();
}

function setTheme(dark) {
  if (document.body.classList.contains("dark") === dark) return;
  document.body.classList.toggle("dark", dark);
  renderAll();
}
```

A tab switch shows and hides panels; it does not need `renderAll()`. Resize a chart that was hidden when its tab comes back.

| No-op (skip motion + skip re-render) | Why |
|--------------------------------------|-----|
| Re-click the already-selected pill, tab, chip, radio, or segmented value | Selection did not change |
| Re-apply the same filter set, sort, or metric toggle (TOR already on TOR) | Query / series did not change |
| Theme control when already on that theme | Tokens did not change |
| `renderAll()` / chart rebuild when series, labels, and copy are unchanged | Nothing to tween |
| First-load `rise` / canvas enter on a later render | Enter already played; first load only |
| `:active` press-scale on a control that is already `.active` | Use `:active:not(.active)` |
| Hash / deep-link landing on the tab already showing | Snap; no tab fade |

Still animate when something **does** change: a new population, a real tab switch, theme flip, filter that changes n, "Copied!" confirm, info hover open. `prefers-reduced-motion` still kills the rest.

---

## Date window

For interactive time exploration, pair keyboard-accessible range sliders with exact From / To dates and an All dates reset. Bind once above the tabs. No controls for a snapshot. `periods` is a complete calendar spine in order, including empty buckets, with inclusive ISO `YYYY-MM-DD` start and end in the report timezone. Pass daily buckets for day-level selection. With weekly or monthly data, disclose that inputs snap outward to whole buckets; never prorate totals.

```html
<fieldset id="windowPicker">
  <legend>Reporting dates</legend>
  <label>From <input type="date" required></label>
  <label>To <input type="date" required></label>
  <input type="range" aria-label="First period">
  <input type="range" aria-label="Last period">
  <button type="button">All dates</button>
  <output aria-live="polite"></output>
</fieldset>
```

```javascript
function bindWindow(root, periods, onWindow, first = 0, last = periods.length - 1) {
  const [from, to, left, right] = root.querySelectorAll("input");
  const reset = root.querySelector("button");
  const end = periods.length - 1;
  root.hidden = end < 1;
  if (end < 0) return onWindow([]);
  let lo, hi;
  function select(a, b) {
    if (a < 0 || b > end || a > b) throw RangeError("Invalid period range");
    const changed = a !== lo || b !== hi;
    lo = a;
    hi = b;
    from.min = periods[0].start;
    to.max = periods[end].end;
    to.min = from.value = periods[lo].start;
    from.max = to.value = periods[hi].end;
    left.min = 0;
    left.max = hi;
    right.min = lo;
    right.max = end;
    left.value = lo;
    right.value = hi;
    left.setAttribute("aria-valuetext", from.value);
    right.setAttribute("aria-valuetext", to.value);
    reset.disabled = lo === 0 && hi === end;
    root.querySelector("output").textContent = `${from.value} - ${to.value}`;
    if (changed) onWindow(periods.slice(lo, hi + 1));
  }
  left.oninput = () => select(left.valueAsNumber, hi);
  right.oninput = () => select(lo, right.valueAsNumber);
  for (const date of [from, to]) date.onchange = () => {
    if (!date.reportValidity()) return select(lo, hi);
    const i = periods.findIndex(p => p.start <= date.value && date.value <= p.end);
    if (i < 0) return select(lo, hi);
    select(date === from ? i : lo, date === to ? i : hi);
  };
  reset.onclick = () => select(0, end);
  select(first, last);
}
```

Use `onWindow` to store the selected bounds in shared state, then render all dependent views once. The optional indices set an explicitly requested initial range. For asynchronous loads, ignore stale responses. Test both controls, a single bucket, no data and reset. Verify the [scope and movement](analytics-storytelling.md#scope-and-movement) rules and [sampler round trip](analytics-storytelling.md#evidence-drill-down).

## Filter chips (above chart)

```html
<div class="filter-chips" role="group" aria-label="Filters">
  <button class="filter-chip active" type="button">All</button>
  <button class="filter-chip" type="button">Last 7 days</button>
  <button class="filter-chip" type="button">Last 30 days</button>
</div>
```

```css
.filter-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.filter-chip {
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  font-size: var(--text-sm);
  font-weight: 500;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink-soft);
  cursor: pointer;
  transition: background 100ms ease, border-color 100ms ease, color 100ms ease;
}
.filter-chip.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
```

Always include an **All** reset option for SQL-sourced filters. Re-clicking the already-active chip is a no-op -- return before `renderAll()`.

---

## Toggle switch

```html
<label class="toggle">
  <input type="checkbox" class="toggle__input" />
  <span class="toggle__track" aria-hidden="true"></span>
  <span class="toggle__label">Show benchmarks</span>
</label>
```

```css
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: var(--text-sm);
  color: var(--ink);
}
.toggle__input { position: absolute; opacity: 0; width: 0; height: 0; }
.toggle__track {
  width: 44px;
  height: 24px;
  border-radius: var(--radius-pill);
  background: var(--canvas-deep);
  position: relative;
  transition: background 150ms ease;
}
.toggle__track::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  transition: transform 150ms ease;
}
.toggle__input:checked + .toggle__track { background: var(--accent); }
.toggle__input:checked + .toggle__track::after { transform: translateX(20px); }
.toggle__input:focus-visible + .toggle__track { outline: 2px solid var(--accent); outline-offset: 2px; }
```

---

## Notification badge

```css
.nav-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  font-size: 11px;
  font-weight: 600;
  border-radius: var(--radius-pill);
  background: var(--accent);
  color: #fff;
}
```

On icon buttons, position absolute top-right:

```css
.btn-icon { position: relative; }
.btn-icon .nav-badge {
  position: absolute;
  top: -4px;
  right: -4px;
}
```

---

## Trend chip (metric context)

See [component-recipes.md](component-recipes.md). States: `.up` (green), `.down` (red), `.neutral` (gray).

Inverted metrics (error rate): flip color logic -- lower is better.

---

## Theme toggle button

Start with `<body class="dark">` before the first paint. The button names the theme it switches to.

```html
<button class="btn-icon" id="themeBtn" type="button">
  <i class="ph ph-sun" id="themeIcon" aria-hidden="true"></i>
  <span id="themeLabel">Light mode</span>
</button>
```

```javascript
function setTheme(dark) {
  if (document.body.classList.contains("dark") === dark) return;
  document.body.classList.toggle("dark", dark);
  document.getElementById("themeLabel").textContent = dark ? "Light mode" : "Dark mode";
  document.getElementById("themeIcon").className = dark ? "ph ph-sun" : "ph ph-moon";
  renderAll(); // re-read CSS vars for Chart.js
}
document.getElementById("themeBtn").addEventListener("click", () => {
  setTheme(!document.body.classList.contains("dark"));
});
```

Place in `.page-chrome` for analytics archetype.

---

## Collapsible drill-down sections (default closed)

**Rule:** Keep headline metrics and primary charts visible. Collapse long secondary content -- breakdown tables, example lists, heatmaps, explorer results, appendices -- **closed by default**. Critical on multi-tab analytics dashboards.

### When to collapse

| Keep visible | Collapse (default closed) |
|--------------|---------------------------|
| Hero KPIs, section titles, primary chart | Intent / dimension breakdown tables |
| Card headline + share % + one-line desc | Per-category initiator tables + conversation examples |
| Filter controls + match count | Paginated / long result lists |
| Workflow tree / summary narrative | Methodology appendix, decision-rule reference blocks |

Do **not** nest collapse inside collapse more than one level deep.

### Markup

```html
<details class="card collapse-card">
  <summary class="collapse-summary">
    Intent breakdown table
    <span class="collapse-meta">12 intents</span>
  </summary>
  <div class="collapse-body">
    <!-- table, examples, heatmap, etc. -->
  </div>
</details>
```

Inside an open card (nested drill-down):

```html
<div class="card rc-block">
  <div class="rc-head">…headline always visible…</div>
  <p class="layer-desc">…</p>
  <details class="collapse-card collapse-nested">
    <summary class="collapse-summary">
      Drill-down: initiators &amp; examples
      <span class="collapse-meta">96 loops · 5 examples</span>
    </summary>
    <div class="collapse-body">…</div>
  </details>
</div>
```

Omit the `open` attribute unless the user explicitly asks for one section expanded by default.

### CSS

```css
details.collapse-card { margin-bottom: 20px; }
details.collapse-card > summary.collapse-summary {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--ink);
  padding: 2px 0;
  cursor: pointer;
  user-select: none;
}
details.collapse-card > summary.collapse-summary::-webkit-details-marker { display: none; }
details.collapse-card > summary.collapse-summary::before {
  content: "";
  display: inline-block;
  width: 0;
  height: 0;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
  border-left: 7px solid var(--accent);
  transition: transform 150ms ease;
  flex-shrink: 0;
}
details.collapse-card[open] > summary.collapse-summary::before {
  transform: rotate(90deg);
}
details.collapse-card > summary .collapse-meta {
  font-weight: 400;
  font-size: var(--text-xs);
  color: var(--ink-soft);
  margin-left: auto;
}
details.collapse-body {
  padding-top: 14px;
  margin-top: 4px;
  border-top: 1px solid var(--border);
}
details.collapse-nested {
  margin-top: 12px;
  margin-bottom: 0;
  box-shadow: none;
}
details.collapse-nested > summary.collapse-summary {
  font-size: var(--text-sm);
}
```

Respect `prefers-reduced-motion`: chevron rotation may use `transition: none`.

### JS helper

```javascript
function collapseSection(summaryHtml, bodyHtml, extraClass = "card collapse-card") {
  return `<details class="${extraClass}">
    <summary class="collapse-summary">${summaryHtml}</summary>
    <div class="collapse-body">${bodyHtml}</div>
  </details>`;
}
```

Update `.collapse-meta` when filters change (e.g. explorer: `${filtered.length} matching`).

### Accessibility

- Use semantic `<details>` / `<summary>` (keyboard + screen reader native).
- `summary` must describe what expands (`Drill-down: initiators & examples`, not `Click here`).
- Counts in `.collapse-meta` supplement the label; do not rely on color alone for state.

### Anti-patterns

- Entire tab body inside one collapse -- user loses scan path.
- Default-open long lists on analytics tabs -- page height explodes.
- Custom accordion JS when native `<details>` suffices.
- Hiding the only chart for a section inside a closed panel.

---

## On-page note vs hover info

**On the page (one short line under the chart):** a caveat that changes how to read the number (`n = 41`, `Chatbot is a guideline`). Skipping it would mislead.

**Hover / info-i / `*` / collapse:** definitions, grain, extra why, "what is SSA". Not a wall of body copy. Do not hide a load-bearing caveat only in the info-i.

```html
<p class="chart-note">n = 41 in this slice - treat ranks as directional.</p>
<button class="info-btn" type="button" aria-label="What is SSA"></button>
```

`.chart-note` is `--text-sm` / `--ink-soft`. At most one per chart.

---

## Linked charts + metric toggle

Clicking a bar filters the sibling chart that shares the grain (reason → comments, driver → examples). Highlight the selected bar. Provide a clear reset.

Two metrics with different baselines (TOR vs resolution) are a **pill toggle**, never one dual-axis.

The **hover follows the active pill**. TOR hover = TOR rates + TOR gap. Resolution hover = Res rates + Res gap. Score / mixed hover = both metrics, each with its own gap. `label` returns a string array. Never one concatenated line. Tooltip must sit **on top** of axis overlays -- HTML `external` or overlay plugins on `beforeTooltipDraw`. Full rules: [chartjs-configs.md](chartjs-configs.md#chart-hover--tooltip-must-sit-on-top).

```javascript
function onBarClick(key) {
  selectedKey = selectedKey === key ? null : key;
  renderSibling(selectedKey); // filter, do not remint series colors
}
```

Keep `SERIES_COLOR[pop]` stable across the toggle. See [color-valence.md](color-valence.md).

## One-metric-at-a-time bucket chart

Same buckets, several share metrics (share of users, of conversations, of tickets). A grouped bar of 3 series per bucket crowds the labels. Show **one metric at a time** with a pill toggle in the card header (`.card-header-row` + `.pop-toggle`).

- Default pill = the metric the card title is about (title "...open only 22.8% of tickets" → Tickets).
- One series. Bar color = that metric's valence color (users `--accent`, conversations `--accent-2`, tickets `--warning`). Every bar gets its label.
- `card-sub` names the active metric and its total: `Share of tickets (224.3K tickets) by ...`.
- Rescale y per metric: `max = Math.ceil(max(shares) / 10) * 10 + 10`. A fixed 70% axis flattens a 22% series.
- The tooltip shows **every** metric for the hovered bucket plus any derived rate (ticket open rate). The toggle picks what is drawn, not what you can read.
- Setter returns early on the active pill ([No motion on no-ops](../SKILL.md#no-motion-on-no-ops)); keep `role="tab"` + `aria-selected` in sync.

### Per bucket / Cumulative view toggle

A second `.pop-toggle` next to the metric pills, both inside `.toggle-group` (`display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end`). Labels: **Per bucket** (default) and **Cumulative**. Never "non-cumulative".

| View | Chart | Y axis | Labels | Tooltip |
|------|-------|--------|--------|---------|
| Per bucket | Bar, metric color | rescaled per metric, step 10 | `align: "end"` | every metric for the bucket + derived rate |
| Cumulative | Line `fill: "origin"`, `tension: 0.3`, area = metric color at 0.18 alpha, 3px points | fixed 0-100%, step 20 | `align: "top"`, offset 6 | title "Up to N conversations", running share of every metric |

- Running share = cumulative sum of the per-bucket shares in bucket order. The last point is 100%.
- `card-sub` changes with the view: `Cumulative share of tickets (224.3K tickets) from users with up to N ...`.
- Set `x.offset: true` so line points sit centered in the same slots as the bars. Without it, the first and last labels clip at the chart edge.
- Keep the metric pill when the view changes, and the view when the metric changes. Each setter re-renders the one chart.

```javascript
const cum = view === "cumulative";
const series = cum ? cumsum(share(metric)) : share(metric);
const color = cssVar(METRICS[metric].color);
const dataset = cum
  ? { data: series, borderColor: color, backgroundColor: withAlpha(color, 0.18), fill: "origin", tension: 0.3, borderWidth: 2, pointRadius: 3, pointBackgroundColor: color }
  : { data: series, backgroundColor: color, borderRadius: 6, maxBarThickness: 56 };
// type: cum ? "line" : "bar"; y.max: cum ? 100 : Math.ceil(Math.max(...series) / 10) * 10 + 10
```

```javascript
const METRICS = {
  users:   { label: "Share of users",         color: "--accent" },
  convs:   { label: "Share of conversations", color: "--accent-2" },
  tickets: { label: "Share of tickets",       color: "--warning" },
};
let metric = "tickets";
toggle.querySelectorAll(".pop-btn").forEach((btn) => btn.addEventListener("click", () => {
  if (btn.dataset.metric === metric) return;
  metric = btn.dataset.metric;
  toggle.querySelectorAll(".pop-btn").forEach((b) => {
    b.classList.toggle("active", b === btn);
    b.setAttribute("aria-selected", b === btn ? "true" : "false");
  });
  renderDist(); // one dataset: share(metric), backgroundColor cssVar(METRICS[metric].color)
}));
```
