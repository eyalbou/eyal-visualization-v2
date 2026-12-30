# Analytics Storytelling (v2)

Patterns for investigation and presentation dashboards: RCA, prevalence studies, taxonomy, funnel + score + reasons.

Hero copy (title = research name; subtitle = why / get in ≤35 words, ≤2 sentences) lives in [hero-geometric.md](hero-geometric.md). Caps: [SKILL.md Copy budget](../SKILL.md#copy-budget-hard-caps). This file is the tab arc, overlap rules, driver charts, action cards, and copy-scan.

---

## North-star questions

Before building, name the questions the viewer must answer without opening a spreadsheet:

| Pattern | Example questions |
|---------|-------------------|
| Prevalence | How common is X in the sampled population? |
| Movement | When did it change, by how much, and which groups moved in opposite directions? |
| Drivers | What are the main root causes / reasons? |
| Initiators | What triggers each driver? (intent, channel, product area) |
| Proof | What do top drivers look like in real examples? |
| Share | What fraction does each reason represent? |

Every **section and chart** must map to one question. Delete sections that do not.

Put **why read / what you get** in the **hero subtitle**: **≤35 words, max 2 sentences** ([Copy budget](../SKILL.md#copy-budget-hard-caps)). The aim can stay implied. "How we will answer it" is one clause, not SQL or scoring mechanics. If the line is ambiguous, draft 3 options and wait. The Overview tab **is** the hero -- no extra briefing card.

---

## Scope and movement

Write the intended read before choosing the chart: **[who and when] · [count and eligible base] · [finding vs named comparison]**. Omit the comparison when none exists. Put scope beside the visual, not in hover. Keep pipelines and joins in Methodology.

- **Time:** use the requested range, otherwise the full available span. Label the grain, actual dates and missing or incomplete periods. Keep missing points as gaps. Partial periods do not count as a decline. For exploration, connect [date inputs and sliders](state-patterns.md#date-window) to one window across tabs.
- **Rates:** compute each period from its own eligible base. Recompute a window from counts, never the mean of percentages. Sum only disjoint, additive counts; deduplicate distinct people over the selected window. A zero or unknown base yields `-`, not 0.0%. Show the base near the rate and the exact numerator and denominator on hover.
- **Change:** compare like periods and eligibility rules. Label both endpoints and the signed difference. Distinguish sustained movement from a one-period spike or an endpoint gap. Check the intervening points, thin bases and changes in population mix. Do not claim a cause from timing alone.
- **Filters:** derive the title, conclusion, KPIs, charts, details and examples from the same selection. Mark static cross-group findings or recommendations with their fixed scope. If a cut cannot be recomputed, say so; never leave a stale conclusion. With no observations show an empty state and reset. With one observation show a snapshot.

### When the headline hides a shift

Look for large or opposing moves inside the same population. For example, complaints and positive feedback can both increase while the overall satisfaction rate stays flat. Show the size of each alongside its movement. Do not assume the two explain the total unless the breakdown reconciles.

- **Ordered scores:** group by meaning when the scale supports it. For a five-point satisfaction scale with a neutral midpoint, show 1+2 / 3 / 4+5 in order. Preserve individual scores in details. Do not impose this split on other scales.
- **Different signals:** plot coded text themes and structured selections separately on aligned dates. Distinguish share of classified comments, share of eligible respondents selecting an option and share of all picks. State when multiple selections can exceed 100%. Flag changes in coding coverage, available options or menu eligibility.
- **Missing options across surfaces:** rank unmapped themes by affected count and share. Show aligned dots or small multiples by surface with each surface's eligible base. Use a labeled heatmap for many intersections. Distinguish unavailable options, missing observations and measured zero. Check the actual choices offered before calling a theme a gap.

---

## KPI selection

**Hero row (max 3 cards)** -- `1fr 1fr 1.35fr`. A fourth metric overlays the primary chart (avg tick on a mix bar) instead of a fourth card.

1. Primary metric (prevalence / rate / count)
2-3. Supporting rate or n (not a second view of the same mix)

Each KPI subtitle: count + share, **≤8 words** (`.kpi-caption`). Definitions go in **click elaboration panel** (info icon), not inline jargon. Any domain term on screen needs that hover.

---

## Investigation tab arc (default)

Tabs are a **story sequence**, not a gallery of leftover charts. Walk the reader from the overview to the finding, then hand them proof and the recipe.

| Order | Story beat | What to show | What not to show |
|-------|------------|--------------|------------------|
| **1 Overview** | Introduce the story. How big is this, or what are we trying to find? Often **volume / funnel**. Pick graphs that set the stake. After the stake chart: ranked **finding cards** in a carousel (not actions). | 3 KPIs, one primary chart, 3-bullet read, finding carousel | Driver taxonomy, SQL, sampler, verb-first actions, a second briefing card |
| **2-n Drill-down** | Each tab answers one question the previous tab set up. Build toward the interesting finding -- do not dump it first. | One primary visual + insight; collapse tables | Repeating Tab 1 KPIs; three views of the same mix |
| **Recommendations** | Last analysis beat. What to do, from the analysis. Label is **Recommendations**. Skip the tab if there is no recommended move. | 1-6 action cards in a 2×3 CSS grid, no carousel | Finding cards; a carousel; dummy cards to fill the grid; actions already shown on Overview |
| **Sampling** | Always last-but-one after Recommendations (or after drill-downs if Recommendations was skipped). Full filter recap (inclusion / exclusion / n remaining). A session sampler is optional -- the recap is enough. If a sampler **table** exists: uuid cell = User Manager link; conversation id cell = conversation URL. Never a second URL column. [Sampling table](#sampling-table-ids-are-the-links) | Filter recap and/or working tool + id hyperlinks | Analysis charts; extra `user_manager_url` / `conversation_url` columns |
| **Methodology** | Always last. How we know + **project documentation** (scope, grain, joins, caveats, SQL, definitions). | Collapsed SQL, scope vs stage-2 split | Repeated driver charts |

Hero + tab chrome persist. Title and subtitle stay the same on every tab. Optional deep link: `?tab=`.

Analyst names are allowed on the middle tabs (`Volume`, `Satisfaction`, `What was wrong`) when that is clearer than Summary / Why / Where. Do not force RCA names on an exploration dashboard. Do not skip Sampling or put it inside Methodology. Sampling may be a filter recap with no session tool -- still its own tab. Do not put Recommendations after Sampling. Do not misspell the tab as Reccomendations.

### How to pick Overview graphs

Ask: if the reader left after Tab 1, would they know the stake? Volume of who saw the survey, overall conversion, Cara vs Cara CF -- yes. Chip taxonomy -- no, that is a later beat.

### How to chain drill-downs

Each tab should make the next one inevitable. Example: Overview (who submits) → Satisfaction (how they score, where Cara wins) → What was wrong (why low scores) → Recommendations (what to do) → Sampling (read the sessions) → Methodology (how the numbers were built).

Put the main finding where the reader sees its supporting visual. Use later tabs to explain what drives it.

---

## Evidence drill-down

When safe records exist and the reader needs examples, connect the visual to them. An aggregate-only dashboard can still use a filter recap.

1. Make the subcategory label a button. Hover or focus previews 2-3 representative examples as short bullets, fewer if needed. Offer a touch equivalent and Escape to dismiss. Examples must match the active slice.
2. Click or keyboard activation opens Sampling with the exact reason or subcategory selected. Carry date range, population, surface, score band and other active filters by stable keys. Show editable filters and the matching count. Distinguish samples shown from the full eligible base. Never fall back silently to unrelated rows.
3. Show the source link on the record ID, rating as a text-labeled chip and classified reason as a filter. For comments show permitted original text when present, with a separately labeled English translation when available. Never replace the original with a summary or invent a translation. Back restores the chart, filters, scroll and focus.
4. Redact personal details **before** embedding any data, including originals, translations, `title` attributes and exports. Render text with `textContent` or escape it. Use verified, authorized record links only. If examples cannot be shared, omit them and explain the restriction.

## Sampling table: IDs are the links

Applies when Sampling is a **session sampler table**, not a filter-recap-only tab. The id **is** the link. A second URL column is a fail.

| Column | Cell text | `href` | Ban |
|--------|-----------|--------|-----|
| uuid | the uuid | User Manager. Wix default: `https://bo.wix.com/um/users/{uuid}/accounts/{uuid}` | A `user_manager_url` column; uuid as plain text next to a UM button |
| Conversation id | the conversation / session id | the conversation URL. Wix Cara: `https://bo.wix.com/_serverless/cara-conversation-page/sessions/{cid}`. Wix Chatbot: `https://bo.wix.com/chatbot-builder/conversations/{cid}` | A `conversation_url` column; `Listen` / `Open` replacing the id |

Details / Listen chrome may sit **beside** the id. It does not replace it. Truncate long ids with ellipsis + `title` of the full id; do not hide the id behind an icon-only control.

CSV export keeps `uuid` and `conversation_id` as those values. Do not add URL columns. CSV cannot carry a live hyperlink.

Missing id → `-`. `target="_blank"` + `rel="noopener"`. Row-click that opens a modal must not steal the id click (`data-stop-row` or equivalent).

## Overlap (one visual per question)

- Mix **or** mean **or** histogram -- not all three. Overlay the second metric (avg tick + number on the mix chart).
- One home for a caveat (insight or Methodology `i`). Delete repeats in guide-blocks and snap chips.
- Put the **read** (at most 3 bullets, outcome not method) directly under the primary chart, not after two more charts.
- One short under-chart caveat only if skipping it would misread the number. Definitions, grain, extra why: hover info (or `*` / collapse / Methodology).
- Thin-n charts (intent titles with n 5-16) go in `collapse-card` or drop; keep the grain that actually has sample.

---

## Driver + initiator + examples pattern

For taxonomy / RCA dashboards, each **top driver** gets a block:

```
Headline: driver name + share
Plain-English definition (hover)
Ranked initiator bars or dated lines, according to the question
Matching examples in Sampling; full figures in closed details
```

Do not rely on intent-only samplers when the story is about **drivers** -- invert the cross-tab.

### A vs B drivers: shift over report

Use [size + shift rows](../SKILL.md#comparisons-show-the-shift-not-the-report) for A vs B drivers. [Recipe](component-recipes.md#size--shift-rows-ab-cause-comparison).

---

## Bar end labels + sort (mandatory)

Use `chartjs-plugin-datalabels` on horizontal bar charts:

- Count + rate on the **bar end**: `{count} ({pct})`
- Y-axis category is **`Name (n)` two-tone**: name + parens in `--ink-soft`, n in the **subject color** (Cara n = Cara teal, never winner fill) via `fmtNum`. Plugin-drawn, not a single tick string. [chartjs-configs.md](chartjs-configs.md#horizontal-bar-category-labels-name--n)
- `anchor: 'end'`, `align: 'end'`, `clip: false`
- Font must match `Chart.defaults.font.family`

**Default sort = volume** (highest share on top). Optional pill: **Volume** | **Survey order** (catalog / appearance order). Filter chips may stay in survey order so they match the form. Ties keep catalog order.

**Exception -- ordered scales.** Severity (mild → frustrated → rage), TOR bands, and any ordinal heat sort **by rank**, left-to-right or top-to-bottom, not by volume. Volume stays in the labels. Legend matches the bar. See [color-valence.md](color-valence.md).

---

## Nested distribution

When chart B is how a **segment of chart A** breaks (Dissatisfied → heat among the dissatisfied), put a connector between the cards: Phosphor `ph-arrow-down` + one line naming the subset. Derive n from `DATA` (`fmtNum`). Do not rely on titles alone. Full recipe: [color-valence.md](color-valence.md#7-nested-distribution-drill-down-arrow).

---

## Hover elaboration panels

Use info-icon popovers (`.elab-panel`) for:

- Wilson CI / go-no-go methodology
- Multi-label taxonomy note (shares sum >100%)
- Intent coverage vs population benchmark
- Driver definitions and fix hints

Chart.js tooltips for bar hover detail. Never use `title=` alone for critical methodology.

---

## Number formatting

Canonical scale and implementations (including `fmtPct`): [SKILL.md](../SKILL.md#number-formatting).

- `fmtNum(n)` for counts on display surfaces -- KPIs, axes, bar labels, narrative prose
- `fmtInt(n)` for detail counts in tables and tooltips (totals use `fmtNum`) -- those are the audit trail, keep exact digits
- `fmtPct(x)` for all rates -- never raw decimals in UI; movements in `pp`
- Never `toLocaleString()`
- Tables: `font-variant-numeric: tabular-nums` on numeric columns

Prose reads as speech, so it takes the compact form: "25.2K events, 68.0% of the total" -- not "25,161".

---

## Anti-patterns

- Duplicating prevalence in KPI + corpus section + bounds table
- Three charts of the same mix (overlay instead)
- The same caveat in a guide-block + insight + snap chips
- Insight after secondary charts instead of under the primary chart
- Intent coverage / backfill counts in hero KPIs
- Rules/classifier layer in main story (appendix only)
- Hardcoded fractions in insights (`47/118`) -- always derive from `DATA`
- Funnel copy, caveats, or SQL as the hero subtitle; a subtitle over 35 words
- Hero chips carrying pipeline, tool, connector, table, or hash (`XMLA · vizion-platform a7bbfca8 · Trino`)
- Scored comparison rows that print the evidence chain on screen instead of in hover
- Driver bars frozen in survey order with no volume default
- Severity / TOR-band stacked bars sorted by volume (frustrated left of mild)
- Subset chart stacked under a parent split with no drill-down arrow
- Sampler inside Methodology; Methodology not last
- Single 10-section scroll for executive presentation (use tabs)
- Insight that retells the bars; method in the insight (`we joined on msid`)
- A second "recommended actions" list that duplicates the Recommendations grid
- Verb-first actions on the Overview carousel; finding cards on Recommendations
- A vs B reasons or themes as an A share / B share / p table; p-values anywhere on the visible layer

---

## Overview finding cards

After the stake chart. Finding title (not a verb) + reason, **≤20 words, 1 sentence**, 1-2 formatted numbers. Carousel. Glow default on. Recipe: [component-recipes.md](component-recipes.md#overview-finding-cards).

---

## Recommendations (action grid)

After drill-downs, before Sampling. Verb-first title + research reason, **≤20 words, 1 sentence**, 1-2 formatted numbers. 1-6 cards, **2×3 CSS grid**, no carousel. Skip the tab if there is no recommended move. Type color: blue primary, purple add, mint go, yellow `#ff9500` wait/look (type not fill), red severe-only. 2-3 colors when enough. Labeled footer. Recipe: [component-recipes.md](component-recipes.md#recommendations-action-grid). Show once -- not on Overview.

---

## Copy-scan pass

Required before showing the file. Visible text is load-bearing only. Extra explanation in hover. Run `python3 scripts/copy-check.py <file>` and clear every `FAIL`. Full scan: [SKILL.md](../SKILL.md#copy-scan-pass).

Fail if the page is a report dump, the insight retells the chart, or a caveat that changes the read lives only in the info-i.

---

## QA checklist

Master gated list: [SKILL.md](../SKILL.md#invocation-checklist). Analytics extras:

- [ ] Tab 1 (Overview) readable in <60s -- stake is clear if the reader stopped here
- [ ] Finding cards after the stake chart (carousel, not actions)
- [ ] Recommendations tab before Sampling: 1-6 action cards in `.action-grid` (or skipped because there is no move); type color 2-3 of blue / purple / mint / yellow; red only if severe; labeled footer
- [ ] Each later analysis tab is a drill-down of the previous, not a parallel dump
- [ ] Sampling is last-but-one after Recommendations (filter recap is enough); Methodology is last
- [ ] Session sampler (if present): uuid and conversation id are the hyperlinks, not extra URL columns
- [ ] Hero subtitle ≤35 words / ≤2 sentences: why / get; identical on every tab
- [ ] Hero chips: ≤3, ≤4 words, scope / window / n / freshness -- no pipeline or tool names
- [ ] `copy-check.py` exits 0
- [ ] One visual per question; at most 3 insight bullets; one under-chart caveat max
- [ ] Copy-scan passed -- insights follow the chart; no bar restatement; extra in hover
- [ ] Every horizontal bar has end labels; default sort is volume **except ordered scales (severity, TOR bands) which sort by rank**
- [ ] No batch jargon above Methodology tab
- [ ] Playwright: each tab activates without console errors
