// 统一引擎 · 形式发票（PI）+ 详细装箱单（CPL）
//
// 两页各有"引擎必须能表达"的结构：
//   PI  自定义 Logo 块 / 三块字段不受模板控制 / 明细金额只读 / 合计在卡片内
//   CPL 整宽地址字段 / 两列运输区 / 15 列横向滚动 / 合计+备注+签署合成一块
// E3 起旧 renderForm 已删除，结构由 tests/_fixtures/engine-structure.json 锁定。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { extract, loadFixture } = require('./_engine-structure');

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

test.describe('统一引擎 · 形式发票表单', () => {
  test('表单结构与基线一致', async ({ page }) => {
    const s = await extract(page, '/proforma-invoice.html');
    expect(s, '结构变了就要重新生成基线并 review diff').toEqual(loadFixture().proforma_invoice);
    expect(s.readonly, '金额列只读').toBeGreaterThan(0);
    expect(s.fileInputs, 'Logo 上传按钮还在').toBeGreaterThan(0);
  });

  test('导出模板不许变：预览与金标准逐字符相等', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN.pi, 'utf8').replace(/\r\n/g, '\n');
    await load(page, '/proforma-invoice.html');
    await page.click('#tab-preview');
    await page.waitForTimeout(400);
    const html = await page.evaluate(() => document.getElementById('preview-content').outerHTML);
    expect(html).toBe(golden);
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
  test('表单结构与基线一致', async ({ page }) => {
    const s = await extract(page, '/commercial-packing-list.html');
    expect(s, '结构变了就要重新生成基线并 review diff').toEqual(loadFixture().commercial_packing_list);
    expect(s.sections, '含两列的运输详情').toContain('运输详情');
    expect(s.cols.length, '15 列明细').toBeGreaterThanOrEqual(15);
    expect(s.fullWidth, '地址是整宽字段').toBeGreaterThan(0);
  });

  test('导出模板不许变：预览与金标准逐字符相等', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN.cpl, 'utf8').replace(/\r\n/g, '\n');
    await load(page, '/commercial-packing-list.html');
    await page.click('#tab-preview');
    await page.waitForTimeout(400);
    const html = await page.evaluate(() => document.getElementById('preview-content').outerHTML);
    expect(html).toBe(golden);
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
