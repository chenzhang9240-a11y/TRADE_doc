// 订单主数据（阶段 C · 1a）：数据层 + 订单页 CRUD
// 这一阶段的关键约束：只新增 orders_v1 这个 key，绝不碰各页的 doc_data_<dt>。
const { test, expect } = require('@playwright/test');

const KEY = 'orders_v1';

async function readOrders(page) {
  return page.evaluate((k) => JSON.parse(localStorage.getItem(userKey(k)) || 'null'), KEY);
}

async function fillField(page, key, value) {
  const el = page.locator(`[data-field="${key}"]`).first();
  await el.fill(value);
  await el.blur();
}

test.describe('订单页', () => {
  test('空态有引导，能新建订单并保存明细', async ({ page }) => {
    await page.goto('/orders.html');
    await page.waitForTimeout(300);

    await expect(page.locator('.ord-empty')).toContainText(/还没有订单|No orders yet/);

    await page.click('#ord-new');
    await fillField(page, 'no', 'PO-2026-001');
    await fillField(page, 'buyerCompany', 'ABC Trading LLC');
    await fillField(page, 'buyerCountry', 'United States');
    await fillField(page, 'currency', 'USD');

    // 两行明细
    await page.click('#ord-add-item');
    await page.waitForTimeout(150);
    let rows = page.locator('#ord-items tr[data-idx]');
    await expect(rows).toHaveCount(1);
    await rows.nth(0).locator('[data-item="description"]').fill('Cotton T-Shirt');
    await rows.nth(0).locator('[data-item="qty"]').fill('1000');
    await rows.nth(0).locator('[data-item="unitPrice"]').fill('3.5');
    await page.click('#ord-add-item');
    await page.waitForTimeout(150);
    rows = page.locator('#ord-items tr[data-idx]');
    await rows.nth(1).locator('[data-item="description"]').fill('Canvas Bag');
    await rows.nth(1).locator('[data-item="qty"]').fill('200');
    await rows.nth(1).locator('[data-item="unitPrice"]').fill('1.2');

    await page.click('#ord-save');
    await page.waitForTimeout(400);

    // 回到列表并显示合计金额 1000*3.5 + 200*1.2 = 3740
    await expect(page.locator('.ord-row')).toHaveCount(1);
    await expect(page.locator('.ord-row')).toContainText('PO-2026-001');
    await expect(page.locator('.ord-row')).toContainText('USD 3740.00');

    const store = await readOrders(page);
    expect(store.version).toBe(1);
    expect(store.orders).toHaveLength(1);
    expect(store.orders[0].buyerCompany).toBe('ABC Trading LLC');
    expect(store.orders[0].items).toHaveLength(2);
    expect(store.orders[0].items[0].description).toBe('Cotton T-Shirt');
  });

  test('刷新后订单还在，编辑能改单号', async ({ page }) => {
    await page.goto('/orders.html');
    await page.waitForTimeout(300);
    await page.click('#ord-new');
    await fillField(page, 'no', 'PO-A');
    await fillField(page, 'buyerCompany', 'Buyer A');
    await page.click('#ord-save');
    await page.waitForTimeout(300);

    await page.reload();
    await page.waitForTimeout(400);
    await expect(page.locator('.ord-row')).toHaveCount(1);
    await expect(page.locator('.ord-row')).toContainText('PO-A');

    await page.click('.ord-row [data-act="edit"]');
    await page.waitForTimeout(200);
    await fillField(page, 'no', 'PO-A2');
    await page.click('#ord-save');
    await page.waitForTimeout(300);
    await expect(page.locator('.ord-row')).toContainText('PO-A2');

    const store = await readOrders(page);
    expect(store.orders).toHaveLength(1);
    expect(store.orders[0].no).toBe('PO-A2');
  });

  test('删除需要确认，确认后消失', async ({ page }) => {
    await page.goto('/orders.html');
    await page.waitForTimeout(300);
    await page.click('#ord-new');
    await fillField(page, 'no', 'PO-DEL');
    await page.click('#ord-save');
    await page.waitForTimeout(300);

    // 先取消
    page.once('dialog', (d) => d.dismiss());
    await page.click('.ord-row [data-act="del"]');
    await page.waitForTimeout(300);
    await expect(page.locator('.ord-row')).toHaveCount(1);

    // 再确认
    page.once('dialog', (d) => d.accept());
    await page.click('.ord-row [data-act="del"]');
    await page.waitForTimeout(300);
    await expect(page.locator('.ord-row')).toHaveCount(0);
    const store = await readOrders(page);
    expect(store.orders).toHaveLength(0);
  });

  test('空订单不允许保存', async ({ page }) => {
    await page.goto('/orders.html');
    await page.waitForTimeout(300);
    await page.click('#ord-new');
    await page.waitForTimeout(150);
    await page.click('#ord-save');
    await page.waitForTimeout(300);

    const store = await readOrders(page);
    expect(store, '不该写入任何订单').toBeNull();
    await expect(page.locator('#save-chip')).toContainText(/至少|at least/);
  });

  test('不动各页的 doc_data（订单是独立 key）', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(300);
    await page.click('#btn-load-sample');
    await page.waitForTimeout(300);
    const before = await page.evaluate(() =>
      Object.keys(localStorage).filter((k) => k.indexOf('doc_data_') !== -1).sort());

    await page.goto('/orders.html');
    await page.waitForTimeout(300);
    await page.click('#ord-new');
    await fillField(page, 'no', 'PO-KEY');
    await page.click('#ord-save');
    await page.waitForTimeout(300);

    const after = await page.evaluate(() =>
      Object.keys(localStorage).filter((k) => k.indexOf('doc_data_') !== -1).sort());
    expect(after, '订单保存不应新增/修改任何 doc_data_* key').toEqual(before);

    const keys = await page.evaluate(() => Object.keys(localStorage));
    expect(keys.some((k) => k.endsWith('_orders_v1'))).toBe(true);
  });

  test('首页有两个入口（导航 + 快速操作）', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(400);
    await expect(page.locator('.global-nav a[href="orders.html"]')).toHaveCount(1);
    await expect(page.locator('.quick-actions a[href="orders.html"]')).toHaveCount(1);
    await page.click('.quick-actions a[href="orders.html"]');
    await page.waitForTimeout(400);
    expect(page.url()).toContain('orders.html');
    await expect(page.locator('h1')).toContainText(/订单|Orders/);
  });
});
