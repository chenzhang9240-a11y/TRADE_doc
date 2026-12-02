// 统一引擎 · 提单
//
// 提单是唯一有两张重复表的单据：货品明细 + 集装箱信息（独立集合、独立 setter）。
// E3 起旧 renderForm 已删除，结构由 tests/_fixtures/engine-structure.json 锁定。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { extract, loadFixture } = require('./_engine-structure');

const GOLDEN = path.join(__dirname, '_fixtures', 'bl-preview.html');

async function load(page, url) {
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.click('#btn-load-sample');
  await page.waitForTimeout(700);
}

test.describe('统一引擎 · 提单表单', () => {
  test('表单结构与基线一致（含两张表）', async ({ page }) => {
    const s = await extract(page, '/bill-of-lading.html');
    expect(s, '结构变了就要重新生成基线并 review diff').toEqual(loadFixture().bill_of_lading);
    expect(s.setters, '三种 setter 都要在：_blSet / _blItem / _blContainerItem').toContain('_blContainerItem');
    expect(s.tables.length, '货品明细 + 集装箱信息两张表').toBe(2);
  });

  test('导出模板不许变：预览与金标准逐字符相等', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN, 'utf8').replace(/\r\n/g, '\n');
    await load(page, '/bill-of-lading.html');
    await page.click('#tab-preview');
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.getElementById('preview-content').outerHTML), '预览必须与金标准一致').toBe(golden);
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
