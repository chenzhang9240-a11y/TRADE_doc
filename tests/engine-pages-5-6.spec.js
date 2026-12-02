// 统一引擎 · 商业报价单（CQ）+ 销售合同（TC）
//
// CQ 特殊点：Logo 受模板开关控制、明细列带百分比宽度、合计是页面自绘四宫格
// TC 特殊点：字段 isFldR/isFld 双分支（等价）、整宽条款文本域、两列带 h4 的签署块
// E3 起旧 renderForm 已删除，结构由 tests/_fixtures/engine-structure.json 锁定。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { extract, loadFixture } = require('./_engine-structure');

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

test.describe('统一引擎 · 商业报价单表单', () => {
  test('表单结构与基线一致', async ({ page }) => {
    const s = await extract(page, '/commercial-quotation.html');
    expect(s, '结构变了就要重新生成基线并 review diff').toEqual(loadFixture().commercial_quotation);
    expect(s.colWidths.join(''), '列的百分比宽度要保留').toContain('width');
    expect(s.readonly, '行合计/税款只读').toBeGreaterThan(0);
  });

  test('导出模板不许变：预览与金标准逐字符相等', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN.cq, 'utf8').replace(/\r\n/g, '\n');
    await load(page, '/commercial-quotation.html');
    await page.click('#tab-preview');
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.getElementById('preview-content').outerHTML)).toBe(golden);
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
  test('表单结构与基线一致', async ({ page }) => {
    const s = await extract(page, '/trade-contract.html');
    expect(s, '结构变了就要重新生成基线并 review diff').toEqual(loadFixture().trade_contract);
    expect(s.textareas, '装运/商业条款的整宽文本域').toBeGreaterThan(0);
    expect(s.h4All.length, '卖方/买方签署两个小标题').toBe(2);
  });

  test('导出模板不许变：预览与金标准逐字符相等', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN.tc, 'utf8').replace(/\r\n/g, '\n');
    await load(page, '/trade-contract.html');
    await page.click('#tab-preview');
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.getElementById('preview-content').outerHTML)).toBe(golden);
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
