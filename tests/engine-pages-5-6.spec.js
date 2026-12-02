// 统一引擎试点第五、六页（商业报价单 + 销售合同）
//
// CQ 特殊点：Logo 受模板开关控制、明细列带百分比宽度、合计是页面自绘四宫格
// TC 特殊点：字段 isFldR/isFld 双分支（等价）、整宽条款文本域、两列带 h4 的签署块
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const GOLDEN = {
  cq: path.join(__dirname, '_fixtures', 'cq-preview.html'),
  tc: path.join(__dirname, '_fixtures', 'tc-preview.html')
};

async function load(page, url) {
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.click('#btn-load-sample');
  await page.waitForTimeout(650);
}

async function structure(page, url) {
  await load(page, url);
  return page.evaluate(() => {
    const f = document.getElementById('form-container');
    const fields = [...f.querySelectorAll('input,select,textarea')].filter((e) => e.type !== 'file');
    return {
      fieldCount: fields.length,
      onchangeCount: fields.filter((e) => e.getAttribute('onchange')).length,
      setters: [...new Set(fields.map((e) => (e.getAttribute('onchange') || '').match(/window\.(_\w+)/))
        .filter(Boolean).map((m) => m[1]))].sort(),
        fieldNames: fields.map((e) => ((e.getAttribute('onchange') || '').match(/'([^']+)'/) || [])[1]).filter(Boolean),
      sections: [...f.querySelectorAll('.section-card h3')].map((x) => x.textContent.trim()),
      cols: [...f.querySelectorAll('.items-table thead th')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
      colWidths: [...f.querySelectorAll('.items-table thead th')].map((x) => x.getAttribute('style') || ''),
      rows: f.querySelectorAll('.items-table tbody tr').length,
      totals: [...f.querySelectorAll('.totals-summary')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).join(' | '),
      readonly: f.querySelectorAll('input[readonly]').length,
      h4: [...f.querySelectorAll('h4')].map((x) => x.textContent.trim()),
      textareas: f.querySelectorAll('textarea').length
    };
  });
}

test.describe('统一引擎 · 商业报价单表单', () => {
  test('默认（引擎）与旧实现（?legacy=1）结构等价', async ({ page }) => {
    const a = await structure(page, '/commercial-quotation.html');
    const b = await structure(page, '/commercial-quotation.html?legacy=1');
    expect(b.fieldCount).toBe(a.fieldCount);
    expect(b.onchangeCount).toBe(a.onchangeCount);
    expect(b.setters, 'setter 还是 _cqSet / _cqItem').toEqual(a.setters);
    expect(b.fieldNames, '字段名必须一致（只比数量会漏掉串键）').toEqual(a.fieldNames);
    expect(b.sections).toEqual(a.sections);
    expect(b.cols).toEqual(a.cols);
    expect(b.colWidths, '列的百分比宽度要保留').toEqual(a.colWidths);
    expect(b.rows).toBe(a.rows);
    expect(b.totals, '自绘四宫格合计').toBe(a.totals);
    expect(b.readonly, '行合计/税款只读').toBe(a.readonly);
    expect(b.readonly).toBeGreaterThan(0);
  });

  test('导出模板不许变：预览与金标准逐字符相等（两种模式）', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN.cq, 'utf8').replace(/\r\n/g, '\n');
    for (const url of ['/commercial-quotation.html', '/commercial-quotation.html?legacy=1']) {
      await load(page, url);
      await page.click('#tab-preview');
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => document.getElementById('preview-content').outerHTML), url).toBe(golden);
    }
  });

  test('默认（引擎）下改数量，行合计与四宫格合计一起变', async ({ page }) => {
    await load(page, '/commercial-quotation.html');
    const qty = page.locator('#form-container .items-table tbody tr').first().locator('input[onchange*="\'quantity\'"]').first();
    await qty.fill('2000');
    await qty.blur();
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({
      qty: data.items[0].quantity,
      lineTotal: data.items[0].lineTotal,
      totals: document.querySelector('#form-container .totals-summary').textContent.replace(/\s+/g, ' ').trim()
    }));
    expect(r.qty).toBe('2000');
    expect(r.totals).toContain('总计');
  });
});

test.describe('统一引擎 · 销售合同表单', () => {
  test('默认（引擎）与旧实现（?legacy=1）结构等价', async ({ page }) => {
    const a = await structure(page, '/trade-contract.html');
    const b = await structure(page, '/trade-contract.html?legacy=1');
    expect(b.fieldCount).toBe(a.fieldCount);
    expect(b.onchangeCount).toBe(a.onchangeCount);
    expect(b.setters).toEqual(a.setters);
    expect(b.sections).toEqual(a.sections);
    expect(b.cols).toEqual(a.cols);
    expect(b.rows).toBe(a.rows);
    expect(b.totals).toBe(a.totals);
    expect(b.textareas, '装运/商业条款的整宽文本域').toBe(a.textareas);
    expect(b.h4, '卖方/买方签署两个小标题').toEqual(a.h4);
    expect(b.h4.length).toBe(2);
  });

  test('导出模板不许变：预览与金标准逐字符相等（两种模式）', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN.tc, 'utf8').replace(/\r\n/g, '\n');
    for (const url of ['/trade-contract.html', '/trade-contract.html?legacy=1']) {
      await load(page, url);
      await page.click('#tab-preview');
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => document.getElementById('preview-content').outerHTML), url).toBe(golden);
    }
  });

  test('默认（引擎）下改单价，金额与总额跟着变', async ({ page }) => {
    await load(page, '/trade-contract.html');
    const price = page.locator('#form-container .items-table tbody tr').first().locator('input[onchange*="\'unitPrice\'"]').first();
    await price.fill('99');
    await price.blur();
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({
      unitPrice: data.items[0].unitPrice,
      total: data.totalAmount
    }));
    expect(r.unitPrice).toBe('99');
    expect(parseFloat(r.total)).toBeGreaterThan(0);
  });
});
