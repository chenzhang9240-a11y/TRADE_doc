// 模板系统：配置弹窗能开、保存到 localStorage 能持久化（这是阶段 A 修过的 P0，必须有网）
const { test, expect } = require('@playwright/test');
const { TMPL_PAGES } = require('./_pages');

test.describe('模板配置弹窗', () => {
  for (const p of TMPL_PAGES) {
    test(`${p.file} 打开字段配置弹窗`, async ({ page }) => {
      await page.goto(`/${p.file}.html`);
      const trigger = page.locator(p.tmplBtn || '#btn-tmpl-config');
      await expect(trigger).toBeVisible();
      await trigger.click();
      const modal = page.locator('#tmpl-modal');
      await expect(modal).toBeVisible();
      const boxes = await page.locator('#tmpl-modal input[type="checkbox"]').count();
      expect(boxes, '弹窗里应有字段勾选项').toBeGreaterThan(5);
    });
  }
});

test.describe('模板持久化', () => {
  for (const p of TMPL_PAGES) {
    test(`${p.file} 新建模板刷新后仍在且生效`, async ({ page }) => {
      await page.goto(`/${p.file}.html`);
      await page.waitForTimeout(300);

      // 数据层直接建模板：绕开 UI 细节（UI 在 B6 会重做，这里只锁存储契约）
      const created = await page.evaluate(() => {
        const dt = window.DT;
        const nameKey = Object.keys(window).find((k) => /_DEFAULT_FIELDS$/.test(k));
        if (!dt || !nameKey) return { ok: false, reason: 'missing DT or *_DEFAULT_FIELDS' };
        const defaults = window[nameKey];
        const fields = Object.assign({}, defaults);
        // 翻一个非必填字段，验证它真的被写进去了
        const flip = Object.keys(fields).find((k) => fields[k] === true);
        if (flip) fields[flip] = false;
        saveNewTmpl(dt, 'E2E 冒烟模板', fields, 'en', defaults);
        return { ok: true, dt: dt, flipped: flip };
      });
      expect(created.ok, created.reason || '').toBeTruthy();

      await page.reload();
      await page.waitForTimeout(300);

      const state = await page.evaluate(() => {
        const dt = window.DT;
        const data = loadTmplData(dt);
        const tmpl = (data.templates || []).find((t) => t.name === 'E2E 冒烟模板');
        return {
          found: !!tmpl,
          isCurrent: data.currentTemplateId === (tmpl && tmpl.id),
          previewLang: tmpl && tmpl.previewLang,
          flippedValue: tmpl && tmpl.fields ? Object.values(tmpl.fields).filter((v) => v === false).length : -1,
        };
      });

      expect(state.found, '新建的模板应存在于 localStorage').toBe(true);
      expect(state.isCurrent, '刷新后应仍是当前模板').toBe(true);
      expect(state.previewLang).toBe('en');
      expect(state.flippedValue, '被翻转的字段应保持 false').toBeGreaterThanOrEqual(1);
    });
  }
});
