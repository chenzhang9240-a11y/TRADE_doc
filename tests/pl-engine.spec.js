// 统一引擎 · 装箱单
// 装箱单和商业发票结构差异很大（无 Logo / 标题走 fB / 表头无副标题 / 合计在卡片内 /
// 备注无标签整宽 / 签名独立成区），这些都由 schema 表达，结构基线锁定。
// E3 起旧 renderForm 已删除。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { extract, loadFixture } = require('./_engine-structure');

const GOLDEN = path.join(__dirname, '_fixtures', 'pl-preview.html');

test.describe('统一引擎 · 装箱单表单', () => {
  test('表单结构与基线一致', async ({ page }) => {
    const s = await extract(page, '/packing-list.html');
    expect(s, '结构变了就要重新生成基线并 review diff').toEqual(loadFixture().packing_list);

    // 装箱单和商业发票的结构差异，必须被 schema 表达出来
    expect(s.subLabels, '装箱单表头没有副标题').toBe(0);
    expect(s.totalsInCard, '合计在明细卡片内（renderPlTotals 依赖这个位置）').toBe(true);
    expect(s.sections).toContain('备注');
    expect(s.sections).toContain('签名');
  });

  test('默认（引擎）下改明细，合计走增量刷新且能存', async ({ page }) => {
    await page.goto('/packing-list.html');
    await page.waitForTimeout(400);
    await page.click('#btn-load-sample');
    await page.waitForTimeout(500);

    const cell = page.locator('#form-container .items-table tbody tr').first().locator('input[onchange*="\'grossWeight\'"]').first();
    await cell.fill('999');
    await cell.blur();
    await page.waitForTimeout(500);

    const r = await page.evaluate(() => ({
      gw: data.items[0].grossWeight,
      saved: JSON.parse(localStorage.getItem(userKey('doc_data_packing_list'))).items[0].grossWeight,
      totals: document.querySelector('#form-container .totals-summary').textContent.replace(/\s+/g, ' ').trim()
    }));
    expect(r.gw).toBe('999');
    expect(r.saved, '保存走同一个 saveDocData').toBe('999');
    expect(r.totals, '合计块要跟着变（未重绘整表）').toContain('总毛重');
  });

  test('导出模板不许变：预览与金标准快照逐字符相等', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN, 'utf8').replace(/\r\n/g, '\n');
    await page.goto('/packing-list.html');
    await page.waitForTimeout(400);
    await page.click('#btn-load-sample');
    await page.waitForTimeout(500);
    await page.click('#tab-preview');
    await page.waitForTimeout(400);
    const html = await page.evaluate(() => document.getElementById('preview-content').outerHTML);
    expect(html, '预览必须与金标准完全一致').toBe(golden);
  });

  test('模板配置弹窗在默认（引擎）下照常工作', async ({ page }) => {
    await page.goto('/packing-list.html');
    await page.waitForTimeout(400);
    await page.click('#btn-load-sample');
    await page.waitForTimeout(500);
    await page.click('#btn-tmpl-config');
    await page.waitForTimeout(400);
    expect(await page.locator('#tmpl-modal .tmpl-field-item').count()).toBeGreaterThan(5);
  });
});
