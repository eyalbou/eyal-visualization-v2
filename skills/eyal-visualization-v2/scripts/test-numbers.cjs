const assert = require('node:assert/strict');
const fs = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {spawnSync} = require('node:child_process');
const {invalid} = require('./number-check.cjs');
const vm = require('node:vm');
for (const file of fs.readdirSync(`${__dirname}/../assets`).filter(f => f.endsWith('.html'))) {
  const html = fs.readFileSync(`${__dirname}/../assets/${file}`, 'utf8');
  const context = {};
  for (const name of ['fmtNum','fmtPct']) {
    vm.runInNewContext(html.match(new RegExp(`function ${name}\\([^]*?\\n    }`))[0], context);
  }
  assert.deepEqual([null,999,1000,25161,999999,1000000,-12400000].map(context.fmtNum),
    ['-','999','1.0K','25.2K','1000.0K','1.00M','-12.40M']);
  assert.equal(context.fmtPct(7.71, 2),'7.7%');
}
for (const text of ['1K','0.9K','25.16K','1.2M','1.000M','1000','25,161','9%','9.00%','42.0']) {
  assert(invalid({text,total:true}).length, text);
}
// Keep temporary pages outside the skill even during a concurrent release.
const dir = fs.mkdtempSync(join(tmpdir(), 'eyal-viz-fixture-'));
try {
  function run(html, error) {
    const file = `${dir}/index.html`;
    fs.writeFileSync(file,html);
    const r = spawnSync(process.execPath,[`${__dirname}/number-check.cjs`,file],{encoding:'utf8'});
    assert.equal(r.status,error ? 1 : 0,r.stderr);
    if (error) assert.match(r.stderr,error);
  }
  const base = `<style>body{width:100%}</style><pre>SELECT 12345</pre>Experiment 5073656 2026-10-02
    <table><tr><td>25,161</td></tr><tfoot><tr><td>25.2K</td></tr></tfoot></table>
    <div role="tooltip">12,345</div>999 1.00M 2.0%`;
  run(base);
  run(base.replace('25.2K','25,161'),/25,161/);
  run(base + `<button data-tab="later" onclick="document.querySelector('section').innerHTML='9.99%'">Later</button>
    <section class="view" id="view-later"></section>`,/view-later: 9.99%/);
  run(base + '<section class="view" hidden id="missed">1234</section>',/Unchecked panel/);
  run('<div>Empty</div>',/No rendered numeric/);
  console.log('PASS formatter, rendered totals, JS tabs, exclusions and missing coverage');
} finally { fs.rmSync(dir,{recursive:true}); }
