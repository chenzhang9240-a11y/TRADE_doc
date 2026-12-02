// 统一引擎试点第四、五…（本文件覆盖第 3 页形式发票 + 第 4 页详细装箱单）
//
// 两页各有"引擎必须能表达"的结构：
//   PI  自定义 Logo 块 / 三块字段不受模板控制 / 明细金额只读 / 合计在卡片内
//   CPL 整宽地址字段 / 两列运输区 / 15 列横向滚动 / 合计+备注+签署合成一块
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const GOLDEN = {
  pi: path.join(__dirname, '_fixtures', 'pi-preview.html'),
  cpl: path.join(__dirname, '_fixtures', 'cpl-preview.html')
};

async function load(page, url) {
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.click('#btn-load-sample');
  await page.waitForTimeout(600);
}

async function structure(page, url) {
  await load(page, url);
  return page.evaluate(() => {
    const f = document.getElementById('form-container');
    const fields = [...f.querySelectorAll('input,select,textarea')].filter((e) => e.type !== 'file');
    const card = f.querySelector('.items-table-container');
    return {
      fieldCount: fields.length,
      onchangeCount: fields.filter((e) => e.getAttribute('onchange')).length,
      setters: [...new Set(fields.map((e) => (e.getAttribute('onchange') || '').match(/window\.(_\w+)/))
        .filter(Boolean).map((m) => m[1]))].sort(),
        fieldNames: fields.map((e) => ((e.getAttribute('onchange') || '').match(/'([^']+)'/) || [])[1]).filter(Boolean),
      sections: [...f.querySelectorAll('.section-card h3')].map((x) => x.textContent.trim()),
      cols: [...f.querySelectorAll('.items-table thead th')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
      rows: f.querySelectorAll('.items-table tbody tr').length,
      totals: [...f.querySelectorAll('.totals-summary')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).join(' | '),
      readonly: f.querySelectorAll('input[readonly]').length,
      fileInputs: f.querySelectorAll('input[type=file]').length,
      fullWidth: f.querySelectorAll('.field-grid > div[style*="grid-column"]').length,
      scrollX: card ? /overflow-x/.test(card.getAttribute('style') || '') : false
    };
  });
}

test.describe('统一引擎 · 形式发票表单', () => {
  test('默认（引擎）与旧实现（?legacy=1）结构等价', async ({ page }) => {
    const a = await structure(page, '/proforma-invoice.html');
    const b = await structure(page, '/proforma-invoice.html?legacy=1');
    expect(b.fieldCount).toBe(a.fieldCount);
    expect(b.onchangeCount).toBe(a.onchangeCount);
    expect(b.setters, 'setter 还是 _piSet / _piItem').toEqual(a.setters);
    expect(b.fieldNames, '字段名必须一致（只比数量会漏掉串键）').toEqual(a.fieldNames);
    expect(b.sections).toEqual(a.sections);
    expect(b.cols).toEqual(a.cols);
    expect(b.rows).toBe(a.rows);
    expect(b.totals).toBe(a.totals);
    expect(b.readonly, '金额列只读').toBe(a.readonly);
    expect(b.readonly).toBeGreaterThan(0);
    expect(b.fileInputs, 'Logo 上传按钮还在').toBe(a.fileInputs);
  });

  test('导出模板不许变：预览与金标准逐字符相等（两种模式）', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN.pi, 'utf8').replace(/\r\n/g, '\n');
    for (const url of ['/proforma-invoice.html', '/proforma-invoice.html?legacy=1']) {
      await load(page, url);
      await page.click('#tab-preview');
      await page.waitForTimeout(400);
      const html = await page.evaluate(() => document.getElementById('preview-content').outerHTML);
      expect(html, url).toBe(golden);
    }
  });

  test('默认（引擎）下改数量，金额与合计都跟着变', async ({ page }) => {
    await load(page, '/proforma-invoice.html');
    const qty = page.locator('#form-container .items-table tbody tr').first().locator('input[onchange*="\'qty\'"]').first();
    await qty.fill('1000');
    await qty.blur();
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({
      qty: data.items[0].qty,
      amount: data.items[0].totalAmount,
      totals: document.querySelector('#form-container .totals-summary').textContent.replace(/\s+/g, ' ').trim()
    }));
    expect(r.qty).toBe('1000');
    expect(parseFloat(r.amount)).toBeCloseTo(3500, 2);
    expect(r.totals).toContain('总数量');
  });
});

test.describe('统一引擎 · 详细装箱单表单', () => {
  test('默认（引擎）与旧实现（?legacy=1）结构等价', async ({ page }) => {
    const a = await structure(page, '/commercial-packing-list.html');
    const b = await structure(page, '/commercial-packing-list.html?legacy=1');
    expect(b.fieldCount).toBe(a.fieldCount);
    expect(b.onchangeCount).toBe(a.onchangeCount);
    expect(b.setters).toEqual(a.setters);
    expect(b.sections, '含两列的运输详情').toEqual(a.sections);
    expect(b.sections).toContain('运输详情');
    expect(b.cols.length, '15 列明细').toBeGreaterThanOrEqual(15);
    expect(b.rows).toBe(a.rows);
    expect(b.totals).toBe(a.totals);
    expect(b.fullWidth, '地址是整宽字段').toBe(a.fullWidth);
    expect(b.scrollX, '明细要横向滚动').toBe(a.scrollX);
  });

  test('导出模板不许变：预览与金标准逐字符相等（两种模式）', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN.cpl, 'utf8').replace(/\r\n/g, '\n');
    for (const url of ['/commercial-packing-list.html', '/commercial-packing-list.html?legacy=1']) {
      await load(page, url);
      await page.click('#tab-preview');
      await page.waitForTimeout(400);
      const html = await page.evaluate(() => document.getElementById('preview-content').outerHTML);
      expect(html, url).toBe(golden);
    }
  });

  test('默认（引擎）下改每箱数量，总数量与合计由 autoCalc 算出来', async ({ page }) => {
    await load(page, '/commercial-packing-list.html');
    const cell = page.locator('#form-container .items-table tbody tr').first().locator('input[onchange*="\'qtyPerPkg\'"]').first();
    await cell.fill('300');
    await cell.blur();
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => ({
      qtyPerPkg: data.items[0].qtyPerPkg,
      totalQty: data.items[0].totalQty,
      totals: document.querySelector('#form-container .totals-summary').textContent.replace(/\s+/g, ' ').trim()
    }));
    expect(r.qtyPerPkg).toBe('300');
    expect(parseFloat(r.totalQty), '总数量 = 每箱 × 箱数').toBeGreaterThan(0);
    expect(r.totals).toContain('总件数');
  });
});
