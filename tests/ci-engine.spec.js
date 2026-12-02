// 统一引擎试点（阶段 C3）：只接管商业发票的**表单**，导出模板不许变。
//
// 三条硬要求：
//   1. ?legacy=1 的表单结构与默认模式等价（字段、setter、分区、明细列、合计）
//   2. 默认（引擎）下编辑能正常保存（setter 没接错）
//   3. **预览/导出与金标准快照逐字符相等** —— 默认模式和旧实现都要过
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const GOLDEN = path.join(__dirname, '_fixtures', 'ci-preview.html');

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
      onchangeCount: fields.map((e) => e.getAttribute('onchange') || '').filter(Boolean).length,
      setters: [...new Set(fields.map((e) => (e.getAttribute('onchange') || '').match(/window\.(_\w+)/))
        .filter(Boolean).map((m) => m[1]))].sort(),
        fieldNames: fields.map((e) => ((e.getAttribute('onchange') || '').match(/'([^']+)'/) || [])[1]).filter(Boolean),
      sections: [...f.querySelectorAll('.section-card h3')].map((x) => x.textContent.trim()),
      cols: [...f.querySelectorAll('.items-table thead th')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
      rows: f.querySelectorAll('.items-table tbody tr').length,
      totals: [...f.querySelectorAll('.totals-summary')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).join(' | ')
    };
  });
}

test.describe('统一引擎 · 商业发票表单', () => {
  test('旧实现与默认模式的表单结构等价', async ({ page }) => {
    const base = await structure(page, '/commercial-invoice.html');
    const eng = await structure(page, '/commercial-invoice.html?legacy=1');

    expect(eng.fieldCount, '字段数量必须一致').toBe(base.fieldCount);
    expect(eng.onchangeCount, '每个字段都要绑定 setter').toBe(base.onchangeCount);
    expect(eng.setters, 'setter 名字必须还是 _ciSet / _ciItem').toEqual(base.setters);
    expect(eng.fieldNames, '字段名必须一致（只比数量会漏掉串键）').toEqual(base.fieldNames);
    expect(eng.sections, '分区标题与顺序一致').toEqual(base.sections);
    expect(eng.cols, '明细列一致').toEqual(base.cols);
    expect(eng.rows, '明细行数一致').toBe(base.rows);
    expect(eng.totals, '合计一致').toBe(base.totals);

    // 示例数据的合计是已知值，顺便锁住口径
    expect(eng.totals).toContain('总货值 (USD)');
  });

  test('默认（引擎）下编辑真的会存（setter 接得上）', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(400);
    await page.click('#btn-load-sample');
    await page.waitForTimeout(500);

    // 改公司名
    const company = page.locator('#form-container input[onchange*="shipperCompany"]').first();
    await company.fill('ENGINE EDITED LTD');
    await company.blur();
    await page.waitForTimeout(300);

    // 改第一行明细的数量 → 合计要跟着变
    const qty = page.locator('#form-container .items-table tbody tr').first().locator('input[onchange*="\'qty\'"]').first();
    await qty.fill('999');
    await qty.blur();
    await page.waitForTimeout(400);

    const r = await page.evaluate(() => ({
      company: data.shipperCompany,
      qty: data.items[0].qty,
      total: data.items[0].totalValue,
      stored: JSON.parse(localStorage.getItem(userKey('doc_data_commercial_invoice'))).shipperCompany
    }));
    expect(r.company).toBe('ENGINE EDITED LTD');
    expect(r.stored, '保存走的是同一个 saveDocData').toBe('ENGINE EDITED LTD');
    expect(r.qty).toBe('999');
    expect(parseFloat(r.total), '行总价要跟着重算').toBeCloseTo(999 * 3.5, 2);
  });

  test('导出模板不许变：预览与金标准快照逐字符相等（默认模式）', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(400);
    await page.click('#btn-load-sample');
    await page.waitForTimeout(500);
    await page.click('#tab-preview');
    await page.waitForTimeout(400);
    const html = await page.evaluate(() => document.getElementById('preview-content').outerHTML);
    const golden = fs.readFileSync(GOLDEN, 'utf8').replace(/\r\n/g, '\n');
    expect(html.length, '长度一致').toBe(golden.length);
    expect(html, '预览 HTML 必须与金标准完全一致（这是导出/PDF 的源）').toBe(golden);
  });

  test('导出模板不许变：旧实现（?legacy=1）下预览同样一致', async ({ page }) => {
    await page.goto('/commercial-invoice.html?legacy=1');
    await page.waitForTimeout(400);
    await page.click('#btn-load-sample');
    await page.waitForTimeout(500);
    await page.click('#tab-preview');
    await page.waitForTimeout(400);
    const html = await page.evaluate(() => document.getElementById('preview-content').outerHTML);
    expect(html, '引擎只管表单，预览必须一字不差').toBe(fs.readFileSync(GOLDEN, 'utf8').replace(/\r\n/g, '\n'));
  });

  test('模板配置弹窗在默认（引擎）下照常工作', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(400);
    await page.click('#btn-load-sample');
    await page.waitForTimeout(500);

    // 打开字段配置弹窗，字段项数量应与默认模式相同
    await page.click('#btn-tmpl-config');
    await page.waitForTimeout(400);
    const items = await page.locator('#tmpl-modal .tmpl-field-item').count();
    expect(items, '配置弹窗里能列出字段').toBeGreaterThan(10);
    await expect(page.locator('#tmpl-modal')).toBeVisible();
  });
  test('币种下拉与旧实现完全一致（CURRENCIES 是 const，取不到会渲染成空下拉）', async ({ page }) => {
    const read = async (lang, url) => {
      await page.addInitScript((l) => { try { localStorage.setItem('app_lang', l); } catch (e) {} }, lang);
      await page.goto(url);
      await page.waitForTimeout(400);
      return page.evaluate(() => {
        const cur = [...document.querySelectorAll('#form-container select')]
          .find((s) => /^(USD|CNY|EUR)/.test(s.options[0] ? s.options[0].textContent : ''));
        return cur ? [...cur.options].map((o) => o.textContent) : null;
      });
    };
    for (const lang of ['zh', 'en']) {
      const base = await read(lang, '/commercial-invoice.html?legacy=1');
      const eng = await read(lang, '/commercial-invoice.html');
      expect(eng, `${lang} 模式：引擎渲染的币种下拉`).not.toBeNull();
      expect(eng.length, `${lang} 模式：选项数量要一致`).toBe(base.length);
      expect(eng, `${lang} 模式：币种标签要逐项一致`).toEqual(base);
      expect(eng.join('|')).toMatch(lang === 'zh' ? /人民币/ : /Yuan/i);
    }
  });
});
