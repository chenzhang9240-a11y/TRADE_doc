// 保存反馈：编辑后弹「已保存」、写版本指纹、历史页显示最后保存时间
const { test, expect } = require('@playwright/test');

async function editField(page, fnName, field, value) {
  return page.evaluate(({ fnName, field, value }) => {
    const el = [...document.querySelectorAll('#form-container input, #form-container textarea')]
      .find((i) => (i.getAttribute('onchange') || '').includes(`${fnName}('${field}'`));
    if (!el) return false;
    el.value = value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }, { fnName, field, value });
}

test.describe('保存反馈', () => {
  test('初始化不打扰：刚打开页面没有提示', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(600);
    expect(await page.locator('#save-chip').count(), '初始化保存不应弹提示').toBe(0);
  });

  test('编辑字段后弹「已保存 HH:MM」并自动淡出', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(500);
    expect(await editField(page, '_ciSet', 'invoiceNo', 'INV-E2E-001')).toBe(true);

    const chip = page.locator('#save-chip');
    await expect(chip).toHaveCount(1);
    await expect(chip).toHaveText(/已保存 \d{2}:\d{2}/);
    expect(await chip.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');

    // 1.4s 后自动淡出
    await page.waitForTimeout(1800);
    expect(await chip.evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
  });

  test('每次保存写入版本号与指纹', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(500);
    await editField(page, '_ciSet', 'invoiceNo', 'INV-E2E-002');
    const m1 = await page.evaluate(() => getDocMeta(DT));
    expect(m1, '应写入 doc_meta').toBeTruthy();
    expect(m1.version).toBeGreaterThanOrEqual(1);
    expect(m1.bytes).toBeGreaterThan(50);
    expect(m1.hash).toMatch(/^[0-9a-z]+$/);

    await page.waitForTimeout(200);
    await editField(page, '_ciSet', 'poNo', 'PO-E2E-002');
    const m2 = await page.evaluate(() => getDocMeta(DT));
    expect(m2.version, '第二次保存应递增').toBe(m1.version + 1);
    expect(m2.hash).not.toBe(m1.hash);
  });

  test('历史页顶部显示最后保存时间', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(500);
    await editField(page, '_ciSet', 'invoiceNo', 'INV-E2E-003');
    await page.click('#tab-history');
    await page.waitForTimeout(300);
    const meta = page.locator('#history-meta');
    await expect(meta).toHaveText(/最后保存 \d{2}:\d{2} · \d+ KB · 第 \d+ 次保存/);
  });

  test('输入后没失焦就切走，也会被保存', async ({ page }) => {
    const savedInvoiceNo = () => page.evaluate(() => {
      const k = Object.keys(localStorage).find((x) => x.endsWith('_doc_data_commercial_invoice'));
      return k ? JSON.parse(localStorage.getItem(k)).invoiceNo : null;
    });

    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(400);

    // 真实键盘输入，但不 blur、不回车
    const input = page.locator('#form-container input[onchange*="_ciSet(\'invoiceNo\'"]');
    await input.click();
    await page.keyboard.type('INV-FLUSH-1');
    expect(await savedInvoiceNo(), 'change 还没触发，此时不应落盘').toBeNull();

    // 模拟切走标签页（visibilitychange → 主动 blur → 页面自己的 onchange 保存）
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(400);
    expect(await savedInvoiceNo(), '切走时应把最后输入补存').toBe('INV-FLUSH-1');
  });
});
