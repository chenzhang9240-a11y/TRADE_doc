// 引擎表单结构提取器（E3 起唯一的「表单结构」门禁）
//
// 旧 renderForm 删掉之后，已经没有第二份实现可以对照了。这里把表单结构抽成
// tests/_fixtures/engine-structure.json：字段名 / setter / 分区 / 明细列 / 行数 / 合计。
// 改 schema 导致结构变化时，必须重新生成基线（node tests/_update-engine-structure.js）
// 并 review diff —— 变化的字段就是这次真的改了的字段。
//
// 不再追求"和另一份实现等价"，只保证"和锁定的结构一致"：字段悄悄丢、改名、串键、
// 下拉变空、分区顺序乱掉，都会红。
const fs = require('fs');
const path = require('path');

const FIXTURE = path.join(__dirname, '_fixtures', 'engine-structure.json');

async function loadSample(page) {
  await page.waitForTimeout(350);
  const btn = page.locator('#btn-load-sample');
  if (await btn.count()) {
    await btn.click();
    await page.waitForTimeout(500);
  }
}

async function extract(page, url, opts) {
  opts = opts || {};
  await page.goto(url);
  await loadSample(page);
  if (opts.mode === 'air') {
    await page.click('text=空运').catch(() => page.click('text=Air'));
    await page.waitForTimeout(400);
  }
  return page.evaluate(() => {
    const f = document.getElementById('form-container');
    const fields = [...f.querySelectorAll('input,select,textarea')].filter((e) => e.type !== 'file');
    const tables = [...f.querySelectorAll('.items-table')].map((t) => ({
      cols: [...t.querySelectorAll('thead th')].map((x) => x.textContent.trim()),
      rows: t.querySelectorAll('tbody tr').length
    }));
    return {
      fieldCount: fields.length,
      onchangeCount: fields.map((e) => e.getAttribute('onchange') || '').filter(Boolean).length,
      selects: f.querySelectorAll('select').length,
      setters: [...new Set(fields.map((e) => (e.getAttribute('onchange') || '').match(/window\.(_\w+)/))
        .filter(Boolean).map((m) => m[1]))].sort(),
      fieldNames: fields.map((e) => ((e.getAttribute('onchange') || '').match(/'([^']+)'/) || [])[1]).filter(Boolean),
      labels: [...f.querySelectorAll('.form-label')].map((x) => x.textContent.trim()),
      sections: [...f.querySelectorAll('.section-card h3')].map((x) => x.textContent.trim()),
      h4: [...f.querySelectorAll('.section-card h4')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
      h4All: [...f.querySelectorAll('h4')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
      textareas: f.querySelectorAll('textarea').length,
      cols: [...f.querySelectorAll('.items-table thead th')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
      colWidths: [...f.querySelectorAll('.items-table thead th')].map((x) => x.getAttribute('style') || ''),
      rows: f.querySelectorAll('.items-table tbody tr').length,
      tables,
      totals: [...f.querySelectorAll('.totals-summary')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).join(' | '),
      totalsCount: f.querySelectorAll('.totals-summary').length,
      numberInputs: f.querySelectorAll('input[type=number]').length,
      totalsInCard: !!f.querySelector('.section-card .totals-summary'),
      subLabels: f.querySelectorAll('.items-table thead th .col-label-cn').length,
      readonly: f.querySelectorAll('input[readonly]').length,
      fileInputs: f.querySelectorAll('input[type=file]').length,
      fullWidth: f.querySelectorAll('.field-grid > div[style*="grid-column"]').length,
      scrollX: (() => {
        const c = f.querySelector('.items-table-container');
        return c ? /overflow-x/.test(c.getAttribute('style') || '') : false;
      })(),
      italic: f.querySelectorAll('[style*="italic"]').length,
      placeholders: [...f.querySelectorAll('[placeholder]')].map((x) => x.getAttribute('placeholder')).filter(Boolean)
    };
  });
}

function loadFixture() {
  return JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
}

module.exports = { extract, loadSample, loadFixture, FIXTURE };
