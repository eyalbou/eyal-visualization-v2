// Run the actual starter and the copyable reference recipes, not test-only implementations.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {pathToFileURL} = require('node:url');
const {chromium} = require(require.resolve('playwright-core', {paths:[`${__dirname}/../.check-deps`, __dirname]}));

function recipe(file, heading, language) {
  const md = readFileSync(`${__dirname}/../references/${file}.md`, 'utf8');
  const section = md.split(`\n## ${heading}\n`)[1]?.split('\n## ')[0];
  const code = section?.split('```' + language + '\n')[1]?.split('\n```')[0];
  assert(code, `Missing ${heading} ${language} recipe`);
  return code;
}

async function checkSnapshot(page) {
  await page.goto(pathToFileURL(`${__dirname}/../assets/analytics-starter.html`).href);
  assert(await page.locator('#histChart').isVisible());
  assert.equal(await page.locator('#view-overview table:visible').count(), 0);
  await page.click('#view-overview summary');
  assert.equal(await page.locator('#bucketTotal [data-total]').innerText(), '3.4K');
  await page.click('[data-tab="populations"]');
  const widths = await page.locator('.snap-track span').evaluateAll(nodes => nodes.map(n => n.offsetWidth));
  assert(widths.length === 4 && widths.every((w, i) => w > 0 && (!i || w < widths[i-1])));
  await page.locator('[data-snap="active_groups_v3"]').press('Enter');
  await page.locator('#histChart').waitFor({state:'visible'});
  assert.match(await page.locator('#chartFinding').innerText(), /0\.3% of Priority \+ Studio/);
  assert.equal(await page.locator('#bucketTotal [data-total]').innerText(), '6.45M');
  assert.equal(await page.locator('#bucketDetails td').first().innerText(), '2,055,295');
  assert.equal(await page.locator('#bucketTotal td').last().innerText(), '100.0%');
  for (const width of [900, 390]) {
    await page.setViewportSize({width, height: 800});
    for (const tab of ['overview', 'populations']) {
      await page.click(`[data-tab="${tab}"]`);
      // Chart.js resizes its canvas via ResizeObserver on the next paint.
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tab} overflow at ${width}`);
    }
  }
}

async function checkDates(page) {
  // Keep the starter's real Chart.js and formatters in this test-only view.
  const picker = recipe('state-patterns', 'Date window', 'html');
  await page.evaluate(html => {
    histChart.destroy();
    document.body.innerHTML = html + '<canvas id="testSeries"></canvas>';
  }, picker);
  await page.addScriptTag({content: recipe('state-patterns', 'Date window', 'javascript')});
  await page.addScriptTag({content: recipe('chartjs-configs', 'Dated lines', 'javascript')});
  await page.evaluate(() => {
    window.periods = [0, null, 3, 5].map((hits, i) => ({
      start: `2026-01-0${i+1}`, end: `2026-01-0${i+1}`, hits, base: i === 2 ? 0 : 10
    }));
    window.updates = [];
    bindWindow(document.querySelector('fieldset'), periods, rows => updates.push(rateLine(rows, 'Rate', 'blue').data));
  });
  const latest = () => page.evaluate(() => updates.at(-1));
  assert.deepEqual(await latest(), [0, null, null, 50]);
  const result = await page.evaluate(() => {
    const series = rateLine(periods, 'Rate', 'blue');
    const chart = new Chart(document.querySelector('#testSeries'), {
      type: 'line', data: {labels: periods.map(r => r.start), datasets: [series]},
      options: {plugins:{datalabels:{display:false}}}
    });
    const gaps = chart.getDatasetMeta(0).data.map(point => point.skip);
    chart.destroy();
    return {gaps, connect: series.spanGaps, hover: rateHover(periods[3], series.data[3])};
  });
  assert.deepEqual(result.gaps, [false, true, true, false]);
  assert.equal(result.connect, false);
  assert.equal(result.hover[1], '50.0% (5 of 10)');
  await page.locator('[aria-label="First period"]').press('ArrowRight');
  assert.equal(await page.locator('input[type=date]').first().inputValue(), '2026-01-02');
  assert.deepEqual(await latest(), [null, null, 50]);
  await page.locator('input[type=date]').last().fill('2026-01-02');
  assert.equal(await page.locator('[aria-label="Last period"]').inputValue(), '1');
  assert.deepEqual(await latest(), [null]);
  await page.click('button');
  assert.deepEqual(await latest(), [0, null, null, 50]);
  assert(await page.locator('button').isDisabled());
  await page.evaluate(() => bindWindow(document.querySelector('fieldset'), [], rows => updates.push(rows)));
  assert.deepEqual(await latest(), []);
  assert(await page.locator('fieldset').isHidden());
}

async function main() {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({reducedMotion:'reduce'});
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await checkSnapshot(page);
    await checkDates(page);
    assert.deepEqual(errors, []);
    console.log('PASS snapshot comparison, closed details, drill-down, widths, date sync, gaps and reset');
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
