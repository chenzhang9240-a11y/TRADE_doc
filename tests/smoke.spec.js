// 冒烟：19 个文档页 + 首页能否正常加载、三个标签能否切换、预览是否渲染
const { test, expect } = require('@playwright/test');
const { DOC_PAGES } = require('./_pages');

// 收集真实 JS 错误；网络类噪声（CDN 失败、favicon 404）不计入，避免环境波动导致红
function attachErrorCollector(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (/Failed to load resource|net::ERR|favicon\.ico/i.test(text)) return;
    errors.push('console.error: ' + text);
  });
  return errors;
}

test.describe('首页', () => {
  test('index.html 加载且工具卡片齐全', async ({ page }) => {
    const errors = attachErrorCollector(page);
    await page.goto('/index.html');
    await expect(page.locator('.tools-grid .tool-card').first()).toBeVisible();
    const cards = await page.locator('.tools-grid .tool-card').count();
    expect(cards, '首页工具卡片不应少于 15 张').toBeGreaterThanOrEqual(15);
    expect(errors).toEqual([]);
  });
});

test.describe('文档页冒烟', () => {
  for (const p of DOC_PAGES) {
    test(`${p.file} 加载 / 标签切换 / 预览非空`, async ({ page }) => {
      const errors = attachErrorCollector(page);
      await page.goto(`/${p.file}.html`);

      // 标题栏
      await expect(page.locator('#page-title')).not.toBeEmpty();

      // 编辑区
      await expect(page.locator('#form-container')).not.toBeEmpty();

      // 预览
      await page.click('#tab-preview');
      await expect(page.locator('#panel-preview')).toBeVisible();
      const previewText = (await page.locator('#preview-container').innerText()).trim();
      expect(previewText.length, '预览不应为空').toBeGreaterThan(0);

      // 历史
      await page.click('#tab-history');
      await expect(page.locator('#panel-history')).toBeVisible();

      // 回到编辑
      await page.click('#tab-edit');
      await expect(page.locator('#panel-edit')).toBeVisible();
      await expect(page.locator('#form-container')).not.toBeEmpty();

      expect(errors, '不应有未捕获的 JS 错误').toEqual([]);
    });
  }
});

test.describe('加载示例', () => {
  for (const p of DOC_PAGES.filter((x) => x.sample)) {
    test(`${p.file} 加载示例不报错且表单有值`, async ({ page }) => {
      const errors = attachErrorCollector(page);
      await page.goto(`/${p.file}.html`);
      await page.click('#btn-load-sample');
      await page.waitForTimeout(400);
      const filled = await page.evaluate(() =>
        [...document.querySelectorAll('#form-container input, #form-container textarea')]
          .filter((el) => (el.value || '').trim().length > 0).length
      );
      expect(filled, '示例数据应填充若干字段').toBeGreaterThan(3);
      expect(errors).toEqual([]);
    });
  }
});
