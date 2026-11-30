// AI 指令栏（2026-11 修雷）：handleAiGenerate 以前根本没定义，配了 key 按回车就抛错。
// 现在它是「本地规则解析」——不联网，把结构化描述解析成字段，走各页已有的 ai_prefill_<dt>。
const { test, expect } = require('@playwright/test');

async function typeCommand(page, text) {
  await page.fill('#ai-input', text);
  await page.press('#ai-input', 'Enter');
}

test.describe('AI 指令栏', () => {
  test('配了 apiKey 按回车不再抛错，并解析出单号/买方/明细', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/index.html');
    await page.evaluate(() => localStorage.setItem('ai_config', JSON.stringify({ apiKey: 'sk-test' })));
    await page.reload();
    await page.waitForTimeout(200);

    await typeCommand(page, '商业发票 PO-2026-001 买方 ABC Trading 1000件 单价 3.5 美元');
    await page.waitForURL(/commercial-invoice\.html/, { timeout: 10000 });
    await page.waitForTimeout(800);

    const r = await page.evaluate(() => ({
      po: data.poNo,
      consignee: data.consigneeCompany,
      currency: data.currency,
      qty: data.items[0] && data.items[0].qty,
      unit: data.items[0] && data.items[0].unitValue,
      total: data.items[0] && data.items[0].totalValue,
      left: localStorage.getItem(userKey('ai_prefill_commercial_invoice'))
    }));

    expect(r.po, 'PO-2026-001 的前缀不能被吃掉').toBe('PO-2026-001');
    expect(r.consignee, '买方不能把后面的“1000件 单价 3.5”一起吞进去').toBe('ABC Trading');
    expect(r.currency).toBe('USD');
    expect(r.qty).toBe('1000');
    expect(r.unit).toBe('3.5');
    expect(r.total, '预填的明细也要有合计，否则导出金额是 0').toBe('3500.00');
    expect(r.left, '预填是一次性的').toBeNull();
    expect(errors, '配了 key 按回车不能再抛错').toEqual([]);
  });

  test('没有 apiKey 也能解析带数据的描述', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(200);
    await typeCommand(page, '1000件 单价 3.5 美元 商业发票');
    await page.waitForURL(/commercial-invoice\.html/, { timeout: 10000 });
    await page.waitForTimeout(700);

    const r = await page.evaluate(() => ({
      qty: data.items[0] && data.items[0].qty,
      total: data.items[0] && data.items[0].totalValue
    }));
    expect(r.qty).toBe('1000');
    expect(r.total).toBe('3500.00');
  });

  test('只写单据名时只导航，不写预填', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(200);
    await typeCommand(page, 'invoice');
    await page.waitForURL(/commercial-invoice\.html/, { timeout: 10000 });
    await page.waitForTimeout(500);

    const left = await page.evaluate(() => localStorage.getItem(userKey('ai_prefill_commercial_invoice')));
    expect(left).toBeNull();
  });

  test('完全识别不出时停在首页并给出提示，不报错', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/index.html');
    await page.evaluate(() => localStorage.setItem('ai_config', JSON.stringify({ apiKey: 'sk-test' })));
    await page.reload();
    await page.waitForTimeout(200);

    await typeCommand(page, '随便说点什么');
    await page.waitForTimeout(600);
    expect(page.url()).toContain('index.html');
    await expect(page.locator('#ai-hint')).toContainText(/试试|Could not tell/);
    expect(errors).toEqual([]);
  });

  test('解析结果提示条真的显示在表单里（这条以前是坏的）', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(200);
    await typeCommand(page, '商业发票 PO-7 买方 ACME 200件 单价 1.5 美元');
    await page.waitForURL(/commercial-invoice\.html/, { timeout: 10000 });
    await page.waitForTimeout(700);

    const banner = page.locator('#form-container .ai-suggestion');
    await expect(banner, 'init() 里插的提示会被 renderForm() 冲掉，必须延后插入').toHaveCount(1);
    await expect(banner).toContainText('PO-7');
    await expect(banner).toContainText('本地解析');
  });
});
