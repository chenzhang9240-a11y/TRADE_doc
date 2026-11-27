// 导出前体检：空/矛盾的文档要拦一下并列清单；填好的文档不该被打扰
const { test, expect } = require('@playwright/test');

function collectDialogs(page) {
  const msgs = [];
  page.on('dialog', async (d) => {
    msgs.push(d.message());
    await d.dismiss();   // 返回"取消"，导出应中止
  });
  return msgs;
}

test.describe('导出前体检', () => {
  test('空发票导出会被拦下并列出问题', async ({ page }) => {
    const msgs = collectDialogs(page);
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(500);
    await page.click('#btn-pdf');
    await page.waitForTimeout(800);

    expect(msgs.length, '应弹一次确认').toBe(1);
    expect(msgs[0]).toContain('导出前检查发现');
    expect(msgs[0]).toContain('发票号码为空');
    expect(msgs[0]).toContain('商品明细');
  });

  test('填好示例数据后导出不被打扰', async ({ page }) => {
    const msgs = collectDialogs(page);
    await page.goto('/commercial-invoice.html');
    await page.evaluate(() => localStorage.setItem('pdf_autoprint', '0'));
    await page.click('#btn-load-sample');
    await page.waitForTimeout(500);

    const [popup] = await Promise.all([page.waitForEvent('popup'), page.click('#btn-pdf')]);
    await popup.waitForLoadState('domcontentloaded');
    await expect(popup.locator('.print-doc')).toHaveCount(1);
    expect(msgs, '示例数据齐全，不应弹确认').toEqual([]);
  });

  test('装箱单毛重小于净重会被提示', async ({ page }) => {
    const msgs = collectDialogs(page);
    await page.goto('/packing-list.html');
    await page.click('#btn-load-sample');
    await page.waitForTimeout(500);

    // 把第一行毛重改成比净重小
    await page.evaluate(() => {
      const el = [...document.querySelectorAll('#form-container input')]
        .find((i) => (i.getAttribute('onchange') || '').includes("_plItem(0,'grossWeight'"));
      el.value = '1';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.waitForTimeout(400);
    await page.click('#btn-pdf');
    await page.waitForTimeout(800);

    expect(msgs.length).toBe(1);
    expect(msgs[0]).toContain('小于总净重');
  });

  test('Excel 导出同样会体检', async ({ page }) => {
    const msgs = collectDialogs(page);
    await page.goto('/customs-declaration.html');
    await page.waitForTimeout(500);
    await page.click('#btn-excel');
    await page.waitForTimeout(1200);
    expect(msgs.length).toBe(1);
    expect(msgs[0]).toContain('报关单未填发票号');
  });
});
