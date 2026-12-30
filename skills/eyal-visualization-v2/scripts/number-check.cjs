#!/usr/bin/env node
const {chromium} = require(require.resolve('playwright-core', {paths:[`${__dirname}/../.check-deps`, __dirname]}));
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');

function invalid({text, detail, total, rate}) {
  const clean = text.replace(/https?:\/\/\S+|\b\d{4}[-/]\d\d?[-/]\d\d?|\b\d\d?[-/]\d\d?[-/]\d{4}|\b\d+:\d+|\b(?:experiment|id|uuid|evid|ticket|version)\s*[:#=]?\s*\d+|#\d+|\b[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\b/gi, ' ');
  const bad = [];
  for (const m of clean.matchAll(/(?<![\w.,])(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:\s*[%KkMm])?(?!\w)/g)) {
    const s = m[0];
    const n = parseFloat(s.replaceAll(',', ''));
    if (s.endsWith('%') || rate) {
      if (!/^\d+\.\d%$/.test(s)) bad.push(s);
    } else if (/[kKmM]$/.test(s)) {
      if (!(n >= 1 && (/^\d+\.\dK$/.test(s) && n <= 1000 || /^\d+\.\d\dM$/.test(s)))) bad.push(s);
    } else if (!detail && (total || !/^(19|20)\d\d$/.test(s) || /(?:users|accounts|sessions|tickets|events|rows|visits|orders)\b/i.test(clean))) {
      if (n >= 1000 || (total && /[.,]/.test(s))) bad.push(s);
    }
  }
  return bad;
}

function collect() {
  const rows = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode, el = node.parentElement;
    const text = node.data.trim();
    if (!text || el.closest('script,style,pre,code,time,title,textarea,[data-id-value],.sql') ||
        !el.checkVisibility({visibilityProperty:true,opacityProperty:true})) continue;
    const tr = el.closest('tr');
    const total = !!el.closest('tfoot,.total,.subtotal,.grand-total,.total-row,[data-total],[data-count],.funnel-count,.kpi-value') ||
      !!(el.closest('td') && /\btotal\b/i.test(tr?.closest('table')?.tHead?.rows[0]?.cells[el.closest('td').cellIndex]?.innerText || '')) ||
      !!(tr && /\b(?:sub)?totals?\b/i.test(tr.innerText)) || /\b(?:sub)?totals?\b/i.test(text);
    const detail = !!el.closest('[role=tooltip],.tooltip,#chart-tip') || (!total && !!el.closest('td,[data-detail]'));
    rows.push({text, total: !detail && total, detail, rate: el.matches('[data-rate]')});
  }
  return rows;
}

async function checkStarterTheme(page, file) {
  const toggle = page.locator('#themeBtn');
  for (const [step, dark] of [true, false, true].entries()) {
    if (step) await toggle.click();
    const state = await page.evaluate(() => {
      const button = document.getElementById('themeBtn');
      return {
        dark: document.body.classList.contains('dark'),
        surface: getComputedStyle(document.body).getPropertyValue('--surface').trim().toLowerCase(),
        label: button.getAttribute('aria-label') || button.innerText,
        icon: document.getElementById('themeIcon').className
      };
    });
    assert.equal(state.dark, dark, `${file}: wrong theme at step ${step}`);
    assert.equal(state.surface, dark ? '#1c1f28' : '#ffffff', `${file}: theme tokens`);
    assert.match(state.label, dark ? /\blight\b/i : /\bdark\b/i);
    assert.match(state.icon, dark ? /\bph-sun\b/ : /\bph-moon\b/);
  }
}

async function audit(browser, file, starter = false) {
  const page = await browser.newPage({reducedMotion:'reduce', colorScheme:'light'});
  page.setDefaultTimeout(8000);
  const errors = new Set();
  page.on('pageerror', e => errors.add(e.message));
  page.on('requestfailed', req => {
    if (req.resourceType() === 'script') errors.add(`Script failed: ${req.url()}`);
  });
  try {
    await page.goto(pathToFileURL(file).href, {waitUntil:'networkidle', timeout:30000});
    if (starter) await checkStarterTheme(page, file);
    const tabs = page.locator('[data-tab]:not(section):not([role=tabpanel]), [role=tab]:not([data-pop]):not([data-metric])');
    const count = await tabs.count();
    const seen = new Set();
    let checked = 0;
    for (let i = -1; i < count; i++) {
      let label = 'initial';
      if (i >= 0) {
        const tab = tabs.nth(i);
        label = await tab.getAttribute('aria-controls') || 'view-' + await tab.getAttribute('data-tab');
        await tab.click();
        await page.waitForLoadState('networkidle');
        const panel = page.locator(`[id="${label}"]`);
        await panel.waitFor({state:'visible'});
        await page.waitForFunction(id => document.getElementById(id).innerText.trim() ||
          document.querySelector(`[id="${id}"] canvas`), label);
        seen.add(label);
      }
      await page.waitForFunction(() => !document.querySelector('[aria-busy=true]') &&
        !document.getAnimations().some(a => a.playState === 'running' &&
          Number.isFinite(a.effect?.getComputedTiming().endTime) &&
          a.effect.getKeyframes().some(frame => 'opacity' in frame)));
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
      for (const row of await page.evaluate(collect)) {
        if (/\d/.test(row.text)) checked++;
        const hits = invalid(row);
        if (hits.length) errors.add(`${label}: ${hits.join(', ')} in ${row.text.slice(0,100)}`);
      }
    }
    for (const id of await page.locator('section.view,[role=tabpanel]').evaluateAll(xs => xs.map(x => x.id))) {
      if (!seen.has(id) && (count || !await page.locator(`[id="${id}"]`).isVisible())) errors.add(`Unchecked panel: ${id}`);
    }
    if (await tabs.count() !== count) errors.add('Tab list changed during audit');
    if (!checked) errors.add('No rendered numeric text');
    if (errors.size) throw Error(`${file}: ${[...errors].join('\n')}`);
    console.log(`PASS ${file}: ${count} tabs, ${checked} numeric text nodes across views`);
  } finally { await page.close(); }
}

async function main(files) {
  const starter = files[0] === '--starters';
  if (starter) files.shift();
  assert(files.length, 'Provide final dashboard HTML');
  const browser = await chromium.launch({channel:'chrome'});
  try {
    for (const file of files) await audit(browser, file, starter);
  } finally { await browser.close(); }
}
if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = {invalid, audit};
