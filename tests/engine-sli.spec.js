// 统一引擎 · 发货人委托书（海运 / 空运双模式）
//
// 这一页是引擎的第一张「带模式 Tab」的单据：海运 / 空运两套字段、两套明细表、
// 两套汇总口径。schema 用 `modes` 描述，字段级 onchange 解决两个模式 setter 不同的问题，
// `items.rowsPath` 把表绑到 data.sea.items / data.air.items。
// E3 起旧实现已删除，两种模式的结构由 tests/_fixtures/engine-structure.json 锁定。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { extract, loadFixture } = require('./_engine-structure');

const GOLDEN = path.join(__dirname, '_fixtures', 'sli-preview.html');

async function load(page, url) {
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.click('#btn-load-sample');
  await page.waitForTimeout(700);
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
  test('海运：结构与基线一致', async ({ page }) => {
    const s = await extract(page, '/shipper-letter-instruction.html', 'sea');
    expect(s, '结构变了就要重新生成基线并 review diff').toEqual(loadFixture().shipper_letter_instruction);
    expect(s.setters, '共享/海运 setter 都要在').toContain('_sliSetSea');
    expect(s.setters).toContain('_sliSet');
    expect(s.h4All.length, 'Tab 面板里的 h4 小节标题').toBeGreaterThan(0);
  });

  test('空运：结构与基线一致', async ({ page }) => {
    const s = await extract(page, '/shipper-letter-instruction.html', { mode: 'air' });
    expect(s, '结构变了就要重新生成基线并 review diff').toEqual(loadFixture().shipper_letter_instruction_air);
    expect(s.setters).toContain('_sliSetAir');
    expect(s.tables.length, '空运表比海运多长/宽/高三列').toBeGreaterThan(0);
  });

  test('导出模板不许变：预览与金标准逐字符相等', async ({ page }) => {
    const golden = fs.readFileSync(GOLDEN, 'utf8').replace(/\r\n/g, '\n');
    await load(page, '/shipper-letter-instruction.html');
    await page.click('#tab-preview');
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => document.getElementById('preview-content').outerHTML)).toBe(golden);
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
