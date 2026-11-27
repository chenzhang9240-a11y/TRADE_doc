// B3 移动端：390px 下不许横向溢出、顶栏不许被挤成竖排、输入框够大好点
const { test, expect } = require('@playwright/test');

const KEY_PAGES = [
  'commercial-invoice', 'packing-list', 'bill-of-lading',
  'cost-estimation', 'shipper-letter-instruction', 'currency-converter'
];

test.use({ viewport: { width: 390, height: 844 } });

test.describe('移动端（390px）', () => {
  for (const p of KEY_PAGES) {
    test(`${p} 无横向溢出`, async ({ page }) => {
      await page.goto(`/${p}.html`);
      await page.waitForTimeout(400);
      const { scrollW, vw } = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        vw: window.innerWidth
      }));
      expect(scrollW, '整页不应出现横向滚动').toBeLessThanOrEqual(vw + 1);
    });
  }

  test('首页同样不溢出', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(400);
    const { scrollW, vw } = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth, vw: window.innerWidth
    }));
    expect(scrollW).toBeLessThanOrEqual(vw + 1);
  });

  test('顶栏单行：高度正常、面包屑不换行', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const nav = document.querySelector('.global-nav');
      const crumb = nav.querySelector('.breadcrumb');
      const btn = nav.querySelector('.nav-btn.primary');
      return {
        navH: Math.round(nav.getBoundingClientRect().height),
        crumbWS: getComputedStyle(crumb).whiteSpace,
        btnText: (btn.textContent || '').trim(),
        btnH: Math.round(btn.getBoundingClientRect().height)
      };
    });
    // 52px 的设计高度；被撑高说明内容在竖排换行
    expect(m.navH).toBeLessThanOrEqual(60);
    expect(m.crumbWS).toBe('nowrap');
    // 导出按钮文字必须还是一行，不能被挤成「导/出/PDF」
    expect(m.btnText).toBe('导出PDF');
    expect(m.btnH).toBeLessThanOrEqual(40);
  });

  test('输入框 16px 字号（iOS 聚焦不放大）且高度够点', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const el = [...document.querySelectorAll('#form-container input')]
        .find((i) => (i.getAttribute('onchange') || '').includes("_ciSet('shipperName'"));
      const cs = getComputedStyle(el);
      return { fs: parseFloat(cs.fontSize), h: Math.round(el.getBoundingClientRect().height) };
    });
    expect(m.fs).toBeGreaterThanOrEqual(16);
    expect(m.h).toBeGreaterThanOrEqual(38);
  });

  test('标签栏横向滚动而不是折成单字孤行', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const bar = document.querySelector('.tab-bar');
      const btn = document.querySelector('#tab-edit');
      return {
        overflowX: getComputedStyle(bar).overflowX,
        btnWS: getComputedStyle(btn).whiteSpace,
        barH: Math.round(bar.getBoundingClientRect().height)
      };
    });
    expect(m.overflowX).toBe('auto');
    expect(m.btnWS).toBe('nowrap');
    expect(m.barH).toBeLessThanOrEqual(50);
  });

  test('预览页字段行上下排，值不会被挤成一列单字', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.click('#btn-load-sample');
    await page.waitForTimeout(300);
    await page.click('#tab-preview');
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const row = document.querySelector('.invoice-preview .field-row');
      const label = row.querySelector('.field-label');
      const value = row.querySelector('.field-value');
      return {
        dir: getComputedStyle(row).flexDirection,
        valueW: Math.round(value.getBoundingClientRect().width),
        valueText: (value.textContent || '').trim()
      };
    });
    expect(m.dir).toBe('column');
    // 值至少要有半屏宽，否则就是被标签列吃掉了
    expect(m.valueW).toBeGreaterThan(150);
    expect(m.valueText.length).toBeGreaterThan(0);
  });
});

test.describe('桌面端不受影响', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('1280px 下标签栏不滚动、字段行仍是左右排', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.click('#btn-load-sample');
    await page.waitForTimeout(300);
    await page.click('#tab-preview');
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => ({
      tabOverflow: getComputedStyle(document.querySelector('.tab-bar')).overflowX,
      fieldDir: getComputedStyle(document.querySelector('.invoice-preview .field-row')).flexDirection
    }));
    expect(m.tabOverflow).toBe('visible');
    expect(m.fieldDir).toBe('row');
  });
});
