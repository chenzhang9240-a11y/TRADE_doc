// 模板 v2：配置弹窗搜索/折叠/必填说明，工具栏复制/重命名/导入导出
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const os = require('os');
const path = require('path');

const DT = 'commercial_invoice';
const DOC = '/commercial-invoice.html';

async function openConfig(page) {
  await page.click('#btn-tmpl-config');
  await page.waitForTimeout(250);
}

async function closeConfig(page) {
  const modal = page.locator('#tmpl-modal');
  if (await modal.evaluate((el) => !el.classList.contains('hidden')).catch(() => false)) {
    await page.click('#btn-tmpl-modal-cancel');
    await page.waitForTimeout(150);
  }
}

async function newTemplate(page, name) {
  await closeConfig(page);
  await page.click('#btn-tmpl-new');
  await page.waitForTimeout(250);
  await page.fill('#tmpl-name-input', name);
  await page.click('#tmpl-name-ok');
  await page.waitForTimeout(350);
  await closeConfig(page);
}

test.describe('配置弹窗 v2', () => {
  test('搜索能过滤字段并显示匹配数', async ({ page }) => {
    await page.goto(DOC);
    await page.waitForTimeout(400);
    await openConfig(page);

    await expect(page.locator('#tmpl-field-search')).toBeVisible();
    const totalSections = await page.locator('.tmpl-modal-section').count();
    expect(totalSections).toBeGreaterThan(3);

    await page.fill('#tmpl-field-search', '唛头');
    await page.waitForTimeout(200);
    const r = await page.evaluate(() => ({
      visibleItems: [...document.querySelectorAll('.tmpl-field-item')].filter((e) => !e.classList.contains('hidden')).map((e) => e.textContent.replace('🔒', '').trim()),
      visibleSections: [...document.querySelectorAll('.tmpl-modal-section')].filter((s) => !s.classList.contains('hidden')).length,
      pill: document.getElementById('tmpl-search-count').textContent
    }));
    expect(r.visibleItems).toEqual(['唛头']);
    expect(r.visibleSections).toBe(1);
    expect(r.pill).toMatch(/1/);

    // 清空后恢复
    await page.fill('#tmpl-field-search', '');
    await page.waitForTimeout(200);
    const restored = await page.evaluate(() => [...document.querySelectorAll('.tmpl-modal-section')].filter((s) => !s.classList.contains('hidden')).length);
    expect(restored).toBe(totalSections);
  });

  test('分组标题可折叠/展开', async ({ page }) => {
    await page.goto(DOC);
    await page.waitForTimeout(400);
    await openConfig(page);

    const row = page.locator('.tmpl-field-row').first();
    const before = await row.evaluate((el) => el.getBoundingClientRect().height);
    expect(before).toBeGreaterThan(0);

    await page.locator('.tmpl-modal-section-title').first().click();
    await page.waitForTimeout(200);
    expect(await row.evaluate((el) => el.getBoundingClientRect().height)).toBe(0);

    await page.locator('.tmpl-modal-section-title').first().click();
    await page.waitForTimeout(200);
    expect(await row.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThan(0);
  });

  test('必填字段用锁图标并说明不可取消', async ({ page }) => {
    await page.goto(DOC);
    await page.waitForTimeout(400);
    await openConfig(page);

    const lock = page.locator('.tmpl-lock').first();
    await expect(lock).toBeVisible();
    expect(await lock.getAttribute('title')).toMatch(/必填|Required/);
    // 不再用红色的 * 号
    expect(await page.locator('.tmpl-field-item').first().innerHTML()).not.toContain('#dc2626');

    const disabledForLocked = await page.evaluate(() => {
      const item = document.querySelector('.tmpl-lock').closest('.tmpl-field-item');
      return item.querySelector('input[type=checkbox]').disabled;
    });
    expect(disabledForLocked).toBe(true);
  });

  test('每段标题显示「已选/总数」并随勾选更新', async ({ page }) => {
    await page.goto(DOC);
    await page.waitForTimeout(400);
    await openConfig(page);

    const before = await page.locator('.tmpl-sec-count').first().textContent();
    expect(before).toMatch(/^\d+\/\d+$/);

    await page.evaluate(() => {
      const cb = [...document.querySelectorAll('#tmpl-modal-body input[type=checkbox]')].find((c) => !c.disabled && c.checked);
      cb.checked = false;
      cb.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.waitForTimeout(150);
    expect(await page.locator('.tmpl-sec-count').first().textContent()).not.toBe(before);
  });
});

test.describe('模板工具', () => {
  test('内置模板不能重命名，自定义模板可以', async ({ page }) => {
    await page.goto(DOC);
    await page.waitForTimeout(400);

    const renameBtn = page.locator('[data-tmpl-tool="rename"]');
    await expect(renameBtn).toHaveClass(/hidden/);

    await newTemplate(page, '模板A');
    await expect(renameBtn).not.toHaveClass(/hidden/);

    await renameBtn.click();
    await page.waitForTimeout(250);
    await page.fill('#tmpl-name-input', '海运发票专用');
    await page.click('#tmpl-name-ok');
    await page.waitForTimeout(400);

    const selText = await page.locator('#tmpl-selector').evaluate((s) => s.selectedOptions[0].textContent);
    expect(selText).toBe('海运发票专用');

    // 刷新后仍在
    await page.reload();
    await page.waitForTimeout(500);
    const names = await page.locator('#tmpl-selector option').evaluateAll((os) => os.map((o) => o.textContent));
    expect(names).toContain('海运发票专用');
  });

  test('复制模板会带上字段配置与预览语言', async ({ page }) => {
    await page.goto(DOC);
    await page.waitForTimeout(400);
    await newTemplate(page, '模板A');

    // 在 A 上关掉一个字段
    await openConfig(page);
    const offKey = await page.evaluate(() => {
      const cb = [...document.querySelectorAll('#tmpl-modal-body input[type=checkbox]')].find((c) => !c.disabled && c.checked);
      cb.checked = false;
      cb.dispatchEvent(new Event('change', { bubbles: true }));
      return cb.getAttribute('data-fk');
    });
    await page.click('#btn-tmpl-modal-save');
    await page.waitForTimeout(350);

    await page.click('[data-tmpl-tool="clone"]');
    await page.waitForTimeout(300);
    expect(await page.inputValue('#tmpl-name-input')).toContain('副本');
    await page.fill('#tmpl-name-input', '模板B');
    await page.click('#tmpl-name-ok');
    await page.waitForTimeout(450);

    const r = await page.evaluate((k) => {
      const d = JSON.parse(localStorage.getItem(getTmplKey('commercial_invoice')));
      const cur = d.templates.find((t) => t.id === d.currentTemplateId);
      return { name: cur.name, builtIn: !!cur.builtIn, off: cur.fields[k], count: d.templates.length };
    }, offKey);
    expect(r.name).toBe('模板B');
    expect(r.builtIn).toBe(false);
    expect(r.off, '被关掉的字段应该一起复制过去').toBe(false);
    expect(r.count).toBe(3);
  });

  test('导出的 JSON 只含自定义模板，导入可完整还原', async ({ page }) => {
    await page.goto(DOC);
    await page.waitForTimeout(400);
    await newTemplate(page, '海运发票专用');

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('[data-tmpl-tool="export"]')
    ]);
    expect(download.suggestedFilename()).toMatch(/^TRADE_doc_templates_commercial_invoice_.*\.json$/);
    const file = await download.path();
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    expect(payload.kind).toBe('templates');
    expect(payload.dt).toBe(DT);
    expect(payload.templates).toHaveLength(1);           // 内置模板不导出
    expect(payload.templates[0].name).toBe('海运发票专用');

    // 清掉自定义模板，再导入回来
    await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem(getTmplKey('commercial_invoice')));
      d.templates = d.templates.filter((t) => t.builtIn);
      d.currentTemplateId = d.templates[0].id;
      saveTmplData('commercial_invoice', d);
      renderTmplBar();
      renderForm();
    });
    await page.waitForTimeout(200);

    await page.setInputFiles('#tmpl-import-file', file);
    await page.waitForTimeout(700);

    const after = await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem(getTmplKey('commercial_invoice')));
      return {
        names: d.templates.map((t) => t.name),
        editable: d.templates.filter((t) => !t.builtIn).length,
        chip: (document.getElementById('save-chip') || {}).textContent
      };
    });
    expect(after.names).toContain('海运发票专用');
    expect(after.editable).toBe(1);
    expect(after.chip).toMatch(/导入/);
  });

  test('导入文件不对时给出提示且不改数据', async ({ page }) => {
    await page.goto(DOC);
    await page.waitForTimeout(400);
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem(getTmplKey('commercial_invoice'))).templates.length);

    const bad = path.join(os.tmpdir(), 'trade_doc_bad_templates.json');
    fs.writeFileSync(bad, JSON.stringify({ kind: 'something-else' }));
    await page.setInputFiles('#tmpl-import-file', bad);
    await page.waitForTimeout(500);

    const after = await page.evaluate(() => ({
      count: JSON.parse(localStorage.getItem(getTmplKey('commercial_invoice'))).templates.length,
      chip: (document.getElementById('save-chip') || {}).textContent
    }));
    expect(after.count).toBe(before);
    expect(after.chip).toMatch(/不是|not a/i);
    fs.unlinkSync(bad);
  });

  test('模板工具在 4 个标准模板页都注入，BL/TC 不受影响', async ({ page }) => {
    for (const doc of ['commercial-invoice', 'commercial-quotation', 'commercial-packing-list', 'packing-list']) {
      await page.goto('/' + doc + '.html');
      await page.waitForTimeout(350);
      await expect(page.locator('#tmpl-tools'), doc + ' 应有模板工具').toHaveCount(1);
    }
    // BL 是页面自定义模板栏，本轮不动它
    await page.goto('/bill-of-lading.html');
    await page.waitForTimeout(350);
    await expect(page.locator('#tmpl-tools')).toHaveCount(0);
  });
});
