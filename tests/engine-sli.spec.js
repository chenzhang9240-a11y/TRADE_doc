// 统一引擎第十四页：发货人委托书（阶段 E · 2026-12 转正）
//
// 这一页是引擎的第一张「带模式 Tab」的单据：海运 / 空运两套字段、两套明细表、
// 两套汇总口径。schema 用 `modes` 描述，字段级 onchange 解决两个模式 setter 不同的问题，
// `items.rowsPath` 把表绑到 data.sea.items / data.air.items。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const GOLDEN = path.join(__dirname, '_fixtures', 'sli-preview.html');
const DATA_KEY = "'doc_data_shipper_letter_instruction'";

async function load(page, url) {
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.click('#btn-load-sample');
  await page.waitForTimeout(700);
}

async function structure(page, url, mode) {
  await load(page, url);
  if (mode === 'air') {
    await page.locator('.sli-tab-btn').nth(1).click();
    await page.waitForTimeout(400);
  }
  return page.evaluate(() => {
    const f = document.getElementById('form-container');
    const fields = [...f.querySelectorAll('input,select,textarea')].filter((e) => e.type !== 'file');
    return {
      fieldCount: fields.length,
      onchangeCount: fields.filter((e) => e.getAttribute('onchange')).length,
      setters: [...new Set(fields.map((e) => (e.getAttribute('onchange') || '').match(/window\.(_\w+)/))
        .filter(Boolean).map((m) => m[1]))].sort(),
      fieldNames: fields.map((e) => ((e.getAttribute('onchange') || '').match(/'([^']+)'/) || [])[1]).filter(Boolean),
      labels: [...f.querySelectorAll('.form-label')].map((x) => x.textContent.trim()),
      sections: [...f.querySelectorAll('.section-card > h3')].map((x) => x.textContent.trim().replace(/\s+/g, ' ')),
      subSections: [...f.querySelectorAll('h4')].map((x) => x.textContent.trim().replace(/\s+/g, ' ')),
      tables: [...f.querySelectorAll('.items-table')].map((t) => ({
        cols: [...t.querySelectorAll('thead th')].map((x) => x.textContent.trim()),
        rows: t.querySelectorAll('tbody tr').length
      })),
      totals: [...f.querySelectorAll('.totals-summary')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).join(' | ')
    };
  });
}

async function saved(page) {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(userKey(key))), 'doc_data_shipper_letter_instruction');
}

async function fillByOnchange(page, part, value) {
  const el = page.locator(`#form-container [onchange*="${part}"]`).first();
  await el.fill(String(value));
  await el.blur();
  await page.waitForTimeout(150);
}

test.describe('统一引擎 · 发货人委托书表单', () => {
  test('海运：默认（引擎）与旧实现（?legacy=1）结构等价', async ({ page }) => {
    const a = await structure(page, '/shipper-letter-instruction.html', 'sea');
    const b = await structure(page, '/shipper-letter-instruction.html?legacy=1', 'sea');

    expect(b.fieldCount, '字段数量').toBe(a.fieldCount);
    expect(b.onchangeCount).toBe(a.onchangeCount);
    expect(b.setters, '共享/海运/空运三套 setter 都要在').toEqual(a.setters);
    expect(b.setters).toContain('_sliSetSea');
    expect(b.setters).toContain('_sliSet');
    expect(b.fieldNames, '字段名必须一致（只比数量会漏掉串键）').toEqual(a.fieldNames);
    expect(b.labels).toEqual(a.labels);
    expect(b.sections).toEqual(a.sections);
    expect(b.subSections, 'Tab 面板里的 h4 小节标题').toEqual(a.subSections);
    expect(b.tables).toEqual(a.tables);
    expect(b.totals).toBe(a.totals);
  });

  test('空运：默认（引擎）与旧实现（?legacy=1）结构等价', async ({ page }) => {
    const a = await structure(page, '/shipper-letter-instruction.html', 'air');
    const b = await structure(page, '/shipper-letter-instruction.html?legacy=1', 'air');

    expect(b.fieldCount).toBe(a.fieldCount);
    expect(b.setters).toEqual(a.setters);
    expect(b.setters).toContain('_sliSetAir');
    expect(b.fieldNames).toEqual(a.fieldNames);
    expect(b.labels).toEqual(a.labels);
    expect(b.subSections).toEqual(a.subSections);
    expect(b.tables, '空运表比海运多长/宽/高三列').toEqual(a.tables);
    expect(b.totals).toBe(a.totals);
  });

  test('导出模板不许变：预览与金标准逐字符相等（两种模式）', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN, 'utf8').replace(/\r\n/g, '\n');
    for (const url of ['/shipper-letter-instruction.html', '/shipper-letter-instruction.html?legacy=1']) {
      await load(page, url);
      await page.click('#tab-preview');
      await page.waitForTimeout(500);
      expect(await page.evaluate(() => document.getElementById('preview-content').outerHTML), url).toBe(golden);
    }
  });

  test('默认（引擎）下：字段能存、Tab 能切、明细能增删、合计跟着算', async ({ page }) => {
    await page.goto('/shipper-letter-instruction.html');
    await page.waitForTimeout(500);

    // 共享字段 + 海运字段
    await fillByOnchange(page, "_sliSet('clientName'", 'ACME Trading');
    await fillByOnchange(page, "_sliSetSea('portOfLoading'", 'Shanghai');
    let d = await saved(page);
    expect(d.clientName).toBe('ACME Trading');
    expect(d.sea.portOfLoading).toBe('Shanghai');

    // 布尔下拉：写进去的是 true，不是字符串 'true'
    await page.locator('#form-container select[onchange*="insuranceRequired"]').first().selectOption('true');
    await page.waitForTimeout(150);
    d = await saved(page);
    expect(d.sea.insuranceRequired).toBe(true);

    // 明细行 + 自动合计
    await fillByOnchange(page, "_sliItem('sea',0,'quantity'", '10');
    await fillByOnchange(page, "_sliItem('sea',0,'value'", '100');
    d = await saved(page);
    expect(d.sea.items.length).toBe(1);
    expect(d.sea.totalPkgs).toBe('10');
    expect(d.sea.totalValue).toBe('100.00');

    // 加一行 / 删一行
    await page.locator('#form-container button.btn-success').first().click();
    await page.waitForTimeout(250);
    expect((await saved(page)).sea.items.length).toBe(2);
    await page.locator('#form-container button.btn-danger').last().click();
    await page.waitForTimeout(250);
    expect((await saved(page)).sea.items.length).toBe(1);

    // 切空运：字段整组换掉，数据落到 data.air
    await page.locator('.sli-tab-btn').nth(1).click();
    await page.waitForTimeout(350);
    expect(await page.locator('#form-container input[onchange*="_sliSetAir"]').count()).toBeGreaterThan(0);
    await fillByOnchange(page, "_sliSetAir('pol'", 'PVG');
    d = await saved(page);
    expect(d.activeTab).toBe('air');
    expect(d.air.pol).toBe('PVG');

    // 空运货币换了以后要重算 + 重渲染，且选择保持
    await page.locator('#form-container select[onchange*="currency"]').first().selectOption('EUR');
    await page.waitForTimeout(350);
    expect((await saved(page)).air.currency).toBe('EUR');
    expect(await page.locator('#form-container select[onchange*="currency"]').first().inputValue()).toBe('EUR');

    // 重新加载后仍在空运模式
    await page.reload();
    await page.waitForTimeout(500);
    expect(await page.locator('#form-container input[onchange*="_sliSetAir"]').count()).toBeGreaterThan(0);
  });
});
