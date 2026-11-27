// B4 i18n：英文模式下界面外壳不许残留中文（单据内容按 previewLang 走，不算）
const { test, expect } = require('@playwright/test');

const PAGES = ['commercial-invoice', 'packing-list', 'bill-of-lading', 'cost-estimation', 'index'];

// 这些是有意为之的双语/占位文本，不算残留
const ALLOW = [
  'EN/中文',            // 语言切换按钮：告诉用户点它会切到中文
  'Switch to 中文',      // 预览语言切换
  '中文/English'
];

async function cjkInChrome(page) {
  return page.evaluate((allow) => {
    const out = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walk.nextNode())) {
      const t = (n.textContent || '').trim();
      if (!t || !/[\u4e00-\u9fff]/.test(t)) continue;
      const el = n.parentElement;
      if (!el) continue;
      // 单据预览内容是文档数据，按 previewLang 走，不算界面残留
      if (el.closest('#preview-container, #preview-content')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      if (allow.some((a) => t.includes(a))) continue;
      out.push(t.slice(0, 50));
    }
    return out;
  }, ALLOW);
}

test.describe('英文模式无中文残留', () => {
  for (const p of PAGES) {
    test(`${p} 界面外壳无中文`, async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('app_lang', 'en'));
      await page.goto(`/${p}.html`);
      await page.waitForTimeout(500);
      const left = await cjkInChrome(page);
      expect(left, '英文模式残留中文：' + left.join(' | ')).toEqual([]);
    });
  }

  // 注意：不要用 addInitScript 设语言 —— 它在每次导航后都会重跑，
  // 切语言后 reload 会立刻把 app_lang 改回来，测出来永远是同一语言。
  async function setLang(page, l) {
    await page.goto('/commercial-invoice.html');
    await page.evaluate((v) => localStorage.setItem('app_lang', v), l);
    await page.reload();
    await page.waitForTimeout(400);
  }

  test('面包屑与标题跟随语言', async ({ page }) => {
    await setLang(page, 'en');
    const en = await page.evaluate(() => ({
      crumb: document.querySelector('.breadcrumb').textContent.trim(),
      subtitleShown: getComputedStyle(document.getElementById('page-subtitle')).display
    }));
    expect(en.crumb).not.toMatch(/[\u4e00-\u9fff]/);
    expect(en.crumb).toContain('Commercial Invoice');
    expect(en.subtitleShown).toBe('none');

    // 切回中文：副标题回来、面包屑变中文
    await page.click('#lang-btn');
    await page.waitForTimeout(500);
    const zh = await page.evaluate(() => ({
      crumb: document.querySelector('.breadcrumb').textContent.trim(),
      subtitle: document.getElementById('page-subtitle').textContent.trim(),
      subtitleShown: getComputedStyle(document.getElementById('page-subtitle')).display
    }));
    expect(zh.crumb).toContain('商业发票');
    expect(zh.subtitle).toBe('商业发票');
    expect(zh.subtitleShown).not.toBe('none');
  });

  test('内置模板名与币种说明都跟着语言走', async ({ page }) => {
    await setLang(page, 'en');
    await page.waitForTimeout(200);
    const en = await page.evaluate(() => ({
      tmpl: document.getElementById('tmpl-selector').selectedOptions[0].textContent,
      cny: [...document.querySelectorAll('#form-container select option')]
        .map((o) => o.textContent).find((t) => t.startsWith('CNY'))
    }));
    expect(en.tmpl).not.toMatch(/[\u4e00-\u9fff]/);
    expect(en.cny).not.toMatch(/[\u4e00-\u9fff]/);
    expect(en.cny.toLowerCase()).toContain('yuan');

    await page.click('#lang-btn');
    await page.waitForTimeout(500);
    const zh = await page.evaluate(() => ({
      tmpl: document.getElementById('tmpl-selector').selectedOptions[0].textContent,
      cny: [...document.querySelectorAll('#form-container select option')]
        .map((o) => o.textContent).find((t) => t.startsWith('CNY'))
    }));
    expect(zh.tmpl).toContain('完整版');
    expect(zh.cny).toContain('人民币');
  });

  test('中文模式标签仍是双语（不倒退）', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('app_lang', 'zh'));
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(400);
    const tabs = await page.evaluate(() =>
      ['tab-edit', 'tab-preview', 'tab-history'].map((id) => document.getElementById(id).textContent.trim()));
    expect(tabs[0]).toContain('表单编辑');
    expect(tabs[1]).toContain('预览');
    expect(tabs[2]).toContain('历史');
  });
});
