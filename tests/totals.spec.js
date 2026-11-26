// 合计联动：改一条明细，合计块数字必须跟着变（阶段 A 的核心修复，锁住不许回退）
const { test, expect } = require('@playwright/test');
const { TOTAL_CASES } = require('./_pages');

function readSummary(page) {
  return page.evaluate(() => {
    const el = document.querySelector('.totals-summary');
    return el ? el.innerText.replace(/\s+/g, ' ').trim() : null;
  });
}

test.describe('合计随明细变化', () => {
  for (const [file, c] of Object.entries(TOTAL_CASES)) {
    test(`${file} 改明细后合计更新`, async ({ page }) => {
      await page.goto(`/${file}.html`);
      await page.click('#btn-load-sample');
      await page.waitForTimeout(500);

      const before = await readSummary(page);
      expect(before, '应有合计块').toBeTruthy();
      expect(before).toContain(c.label);

      const applied = await page.evaluate(({ pattern, value }) => {
        const els = [...document.querySelectorAll('#form-container input, #form-container textarea')]
          .filter((el) => (el.getAttribute('onchange') || '').includes(pattern));
        if (!els.length) return false;
        els[0].value = value;
        els[0].dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }, { pattern: c.pattern, value: c.value });
      expect(applied, `找不到字段 ${c.pattern}`).toBe(true);

      await page.waitForTimeout(500);
      const after = await readSummary(page);
      expect(after, '改完明细后合计块不应消失').toBeTruthy();
      expect(after, '合计数字应随明细变化').not.toBe(before);
      expect(after).toContain(c.label);
    });
  }
});

test.describe('合计不出现空值占位错位', () => {
  test('commercial-invoice 合计四格齐全', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.click('#btn-load-sample');
    await page.waitForTimeout(500);
    const text = await readSummary(page);
    for (const label of ['总件数', '总数量', '总重量', '总货值']) {
      expect(text, `合计块缺 ${label}`).toContain(label);
    }
    // 四格都应有数字，而不是 —
    const dashes = (text.match(/—/g) || []).length;
    expect(dashes, '示例数据下合计不应是占位符').toBe(0);
  });
});
