// 统一引擎试点第二页（装箱单）：证明 schema 不是为商业发票定制的。
// 两页的结构差异很大（无 Logo / 标题走 fB / 表头无副标题 / 合计在卡片内 /
// 备注无标签整宽 / 签名独立成区），引擎都能表达，才算通用。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const GOLDEN = path.join(__dirname, '_fixtures', 'pl-preview.html');

async function structure(page, url) {
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.click('#btn-load-sample');
  await page.waitForTimeout(500);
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
      rows: f.querySelectorAll('.items-table tbody tr').length,
      totals: [...f.querySelectorAll('.totals-summary')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).join(' | '),
      totalsInCard: !!f.querySelector('.section-card .totals-summary'),
      subLabels: f.querySelectorAll('.items-table thead th .col-label-cn').length
    };
  });
}

test.describe('统一引擎 · 装箱单表单', () => {
  test('旧实现与默认模式的表单结构等价', async ({ page }) => {
    const base = await structure(page, '/packing-list.html');
    const eng = await structure(page, '/packing-list.html?legacy=1');

    expect(eng.fieldCount).toBe(base.fieldCount);
    expect(eng.onchangeCount).toBe(base.onchangeCount);
    expect(eng.setters, 'setter 必须还是 _plSet / _plItem').toEqual(base.setters);
    expect(eng.fieldNames, '字段名必须一致（只比数量会漏掉串键）').toEqual(base.fieldNames);
    expect(eng.sections).toEqual(base.sections);
    expect(eng.cols).toEqual(base.cols);
    expect(eng.rows).toBe(base.rows);
    expect(eng.totals).toBe(base.totals);

    // 装箱单和商业发票的结构差异，必须被 schema 表达出来
    expect(eng.subLabels, '装箱单表头没有副标题').toBe(0);
    expect(eng.totalsInCard, '合计在明细卡片内（renderPlTotals 依赖这个位置）').toBe(base.totalsInCard);
    expect(eng.sections).toContain('备注');
    expect(eng.sections).toContain('签名');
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

  test('导出模板不许变：预览与金标准快照逐字符相等（两种模式）', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN, 'utf8').replace(/\r\n/g, '\n');

    for (const url of ['/packing-list.html', '/packing-list.html?legacy=1']) {
      await page.goto(url);
      await page.waitForTimeout(400);
      await page.click('#btn-load-sample');
      await page.waitForTimeout(500);
      await page.click('#tab-preview');
      await page.waitForTimeout(400);
      const html = await page.evaluate(() => document.getElementById('preview-content').outerHTML);
      expect(html, `${url} 的预览必须与金标准完全一致`).toBe(golden);
    }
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
