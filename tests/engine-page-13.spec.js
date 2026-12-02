// 统一引擎试点第十三页：提单
//
// 提单是唯一有两张重复表的单据：货品明细 + 集装箱信息（独立集合、独立 setter）。
// 这条测试同时验证：第二张表的列/行/setter、斜体占位符、合计、以及导出模板不变。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const GOLDEN = path.join(__dirname, '_fixtures', 'bl-preview.html');

async function load(page, url) {
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.click('#btn-load-sample');
  await page.waitForTimeout(700);
}

async function structure(page, url) {
  await load(page, url);
  return page.evaluate(() => {
    const f = document.getElementById('form-container');
    const fields = [...f.querySelectorAll('input,select,textarea')].filter((e) => e.type !== 'file');
    const tables = [...f.querySelectorAll('.items-table')].map((t) => ({
      cols: [...t.querySelectorAll('thead th')].map((x) => x.textContent.trim()),
      rows: t.querySelectorAll('tbody tr').length
    }));
    return {
      fieldCount: fields.length,
      onchangeCount: fields.filter((e) => e.getAttribute('onchange')).length,
      setters: [...new Set(fields.map((e) => (e.getAttribute('onchange') || '').match(/window\.(_\w+)/))
        .filter(Boolean).map((m) => m[1]))].sort(),
        fieldNames: fields.map((e) => ((e.getAttribute('onchange') || '').match(/'([^']+)'/) || [])[1]).filter(Boolean),
      sections: [...f.querySelectorAll('.section-card h3')].map((x) => x.textContent.trim()),
      tables,
      totals: [...f.querySelectorAll('.totals-summary')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).join(' | '),
      italic: [...f.querySelectorAll('[style*="italic"]')].length,
      placeholders: [...f.querySelectorAll('[placeholder]')].map((x) => x.getAttribute('placeholder')).filter(Boolean)
    };
  });
}

test.describe('统一引擎 · 提单表单', () => {
  test('默认（引擎）与旧实现（?legacy=1）结构等价（含两张表）', async ({ page }) => {
    const a = await structure(page, '/bill-of-lading.html');
    const b = await structure(page, '/bill-of-lading.html?legacy=1');

    expect(b.fieldCount).toBe(a.fieldCount);
    expect(b.onchangeCount).toBe(a.onchangeCount);
    expect(b.setters, '三种 setter 都要在：_blSet / _blItem / _blContainerItem').toEqual(a.setters);
    expect(b.fieldNames, '字段名必须一致（只比数量会漏掉串键）').toEqual(a.fieldNames);
    expect(b.setters).toContain('_blContainerItem');
    expect(b.sections).toEqual(a.sections);
    expect(b.tables, '货品明细 + 集装箱信息两张表').toEqual(a.tables);
    expect(b.tables.length).toBe(2);
    expect(b.totals).toBe(a.totals);
    expect(b.italic, '大写件数那栏是斜体').toBe(a.italic);
    expect(b.placeholders).toEqual(a.placeholders);
  });

  test('导出模板不许变：预览与金标准逐字符相等（两种模式）', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN, 'utf8').replace(/\r\n/g, '\n');
    for (const url of ['/bill-of-lading.html', '/bill-of-lading.html?legacy=1']) {
      await load(page, url);
      await page.click('#tab-preview');
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => document.getElementById('preview-content').outerHTML), url).toBe(golden);
    }
  });

  test('默认（引擎）下改集装箱号，存的是 containers 而不是 items', async ({ page }) => {
    await load(page, '/bill-of-lading.html');
    const secondTable = page.locator('#form-container .items-table').nth(1);
    const input = secondTable.locator('tbody tr').first().locator('input').first();
    await input.fill('CTN-ENGINE-1');
    await input.blur();
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem(userKey('doc_data_bill_of_lading')));
      return {
        container: saved.containers[0].containerNo,
        itemsUntouched: JSON.stringify(saved.items).indexOf('CTN-ENGINE-1') === -1
      };
    });
    expect(r.container).toBe('CTN-ENGINE-1');
    expect(r.itemsUntouched, '集装箱不应写进货品明细').toBe(true);
  });
});
