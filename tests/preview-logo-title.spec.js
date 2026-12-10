// 预览标题行 logo：与单据名称同一行、靠左，标题仍保持页面水平居中；
// 屏幕 / 打印 / 窄屏三种环境分别验证几何关系，另验转义与「无 logo 时 markup 不变」。
const { test, expect } = require('@playwright/test');

const PAGES = [
  { file: 'commercial-invoice',   cls: 'title' },
  { file: 'proforma-invoice',     cls: 'header-title' },
  { file: 'commercial-quotation', cls: 'header-title' }
];

// 故意用未编码的 SVG（含 < 和引号），data URL 里不能出现 '#'：
// 既能验证 esc() 之后属性仍能解析，也能验证图片真的渲染出来了
const LOGO = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="60"><rect width="200" height="60" fill="red"/></svg>';

async function openPreview(page, p, logo) {
  await page.goto(`/${p.file}.html`);
  await page.waitForTimeout(400);
  await page.click('#btn-load-sample').catch(() => {});
  await page.waitForTimeout(400);
  await page.click('#tab-preview');
  await page.waitForTimeout(200);
  if (logo !== undefined) {
    await page.evaluate((l) => { data.logo = l; renderPreview(); }, logo);
    await page.waitForTimeout(200);
  }
}

function measure(page) {
  return page.evaluate(() => {
    const row = document.querySelector('#preview-content .has-logo');
    const img = row.querySelector('.doc-title-logo');
    const txt = row.querySelector('.doc-title-text');
    const r = row.getBoundingClientRect();
    const i = img.getBoundingClientRect();
    const t = txt.getBoundingClientRect();
    return {
      rowL: r.left, rowR: r.right, rowCenter: (r.left + r.right) / 2,
      imgL: i.left, imgW: i.width, imgCY: (i.top + i.bottom) / 2,
      imgB: i.bottom, imgLoaded: img.naturalWidth,
      txtL: t.left, txtW: t.width, txtCY: (t.top + t.bottom) / 2, txtT: t.top,
      txtCenter: (t.left + t.right) / 2,
      borderB: getComputedStyle(row).borderBottomWidth
    };
  });
}

test.describe('预览标题行 logo（桌面）', () => {
  for (const p of PAGES) {
    test(`${p.file}：logo 贴左、与标题同行、标题仍居中`, async ({ page }) => {
      await openPreview(page, p, LOGO);
      const m = await measure(page);

      expect(m.imgLoaded, 'esc 过的 data URL 仍要能渲染').toBeGreaterThan(0);
      expect(m.imgW, 'logo 不能被压扁').toBeGreaterThan(40);
      expect(Math.abs(m.imgL - m.rowL), 'logo 贴内容左边缘').toBeLessThan(1);
      expect(Math.abs(m.imgCY - m.txtCY), 'logo 与标题竖向居中对齐').toBeLessThan(2);
      expect(m.txtL - (m.imgL + m.imgW), 'logo 与标题不能重叠').toBeGreaterThanOrEqual(8);
      expect(Math.abs(m.txtCenter - m.rowCenter), '标题仍在页面正中').toBeLessThan(2);
      expect(m.borderB, '标题下划线仍通栏').toBe('3px');
    });
  }

  test('logo 的 data URL 经过 esc，不会截断属性', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(400);
    const r = await page.evaluate((l) => {
      const html = docTitleMarkup('title', 'X', l);
      return {
        escaped: html.indexOf('&lt;svg') >= 0,
        raw: html.indexOf('src="data:image/svg+xml;utf8,<svg') >= 0
      };
    }, LOGO);
    expect(r.escaped, '属性值里的 < 必须转义').toBe(true);
    expect(r.raw, '不能原样裸插进属性').toBe(false);
  });

  test('没有 logo 时标题 markup 与历史逐字符相同', async ({ page }) => {
    for (const p of PAGES) {
      await openPreview(page, p);
      const html = await page.evaluate(() =>
        document.querySelector('#preview-content .title, #preview-content .header-title').outerHTML);
      // 标题文案随预览语言变（CI/CQ 默认中文、PI 默认英文），只锁结构：
      // 必须还是 <div class="cls">纯文本</div>，没有多出来的 class / 子元素
      expect(html, `${p.file} 无 logo 时不许改 markup`).toMatch(new RegExp('^<div class="' + p.cls + '">[^<]*</div>' + '$'));
      expect(await page.locator('#preview-content .has-logo').count()).toBe(0);
    }
  });
});

test.describe('预览标题行 logo（打印 / PDF）', () => {
  test('A4 打印文档里 logo 贴左、标题居中', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.evaluate(() => localStorage.setItem('pdf_autoprint', '0'));
    await page.waitForTimeout(400);
    await page.click('#btn-load-sample').catch(() => {});
    await page.waitForTimeout(400);
    await page.evaluate((l) => { data.logo = l; renderPreview(); }, LOGO);

    const [popup] = await Promise.all([page.waitForEvent('popup'), page.click('#btn-pdf')]);
    await popup.waitForLoadState('domcontentloaded');
    await popup.emulateMedia({ media: 'print' });
    await popup.setViewportSize({ width: 794, height: 1123 });
    await popup.waitForTimeout(200);

    const m = await measure(popup);
    expect(m.imgW, 'A4 下 logo 仍有可见宽度').toBeGreaterThan(30);
    expect(Math.abs(m.imgL - m.rowL), 'logo 贴内容左边缘').toBeLessThan(1);
    expect(Math.abs(m.imgCY - m.txtCY), 'logo 与标题竖向居中对齐').toBeLessThan(2);
    expect(m.txtL - (m.imgL + m.imgW), 'logo 与标题不能重叠').toBeGreaterThanOrEqual(8);
    expect(Math.abs(m.txtCenter - m.rowCenter), '标题仍在页面正中').toBeLessThan(2);
  });
});

test.describe('预览标题行 logo（窄屏 375px）', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const p of PAGES) {
    test(`${p.file}：窄屏改成 logo 在上、标题居中，且不溢出`, async ({ page }) => {
      await openPreview(page, p, LOGO);
      const m = await measure(page);
      const overflow = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth, vw: window.innerWidth
      }));

      expect(m.imgW, '窄屏 logo 不能被压成 0 宽').toBeGreaterThan(20);
      expect(Math.abs(m.imgL - m.rowL), 'logo 仍贴左').toBeLessThan(1);
      expect(m.imgB, '窄屏 logo 在标题上方').toBeLessThanOrEqual(m.txtT + 1);
      expect(Math.abs(m.txtCenter - m.rowCenter), '标题仍居中').toBeLessThan(2);
      expect(overflow.scrollW, '整页不应出现横向滚动').toBeLessThanOrEqual(overflow.vw + 1);
    });
  }
});
