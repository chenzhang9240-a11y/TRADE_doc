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

test.describe('单据包与预填', () => {
  async function makeOrder(page, no, buyer) {
    await page.goto('/orders.html');
    await page.waitForTimeout(300);
    await page.click('#ord-new');
    await fillField(page, 'no', no);
    await fillField(page, 'buyerCompany', buyer);
    await fillField(page, 'buyerContact', 'John Smith');
    await fillField(page, 'buyerAddress', '123 Main St, LA');
    await fillField(page, 'portOfLoading', 'Shanghai');
    await fillField(page, 'portOfDischarge', 'Los Angeles');
    await page.click('#ord-add-item');
    await page.waitForTimeout(150);
    const row = page.locator('#ord-items tr[data-idx]').nth(0);
    await row.locator('[data-item="description"]').fill('Cotton T-Shirt');
    await row.locator('[data-item="hsCode"]').fill('6109.10');
    await row.locator('[data-item="qty"]').fill('1000');
    await row.locator('[data-item="unitPrice"]').fill('3.5');
    await row.locator('[data-item="marks"]').fill('ABC/NYC');
    await page.click('#ord-save');
    await page.waitForTimeout(350);
  }

  test('单据包分两级：一级 4 张可开，二级要等底稿', async ({ page }) => {
    await makeOrder(page, 'PO-B1', 'Buyer B1');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(300);

    await expect(page.locator('.ord-bundle-item')).toHaveCount(8);

    // 一级：从订单直接开
    const fromOrder = await page.locator('[data-from="order"]').evaluateAll((els) => els.map((e) => e.getAttribute('data-doc')));
    expect(fromOrder.sort()).toEqual([
      'commercial_invoice', 'commercial_packing_list', 'packing_list', 'proforma_invoice'
    ]);

    // 二级：还没底稿，全部拦住（详细行为见 tests/doc-chain.spec.js）
    expect(await page.locator('[data-from="source"]').count()).toBe(0);
    expect(await page.locator('.ord-bundle-item button[disabled]').count()).toBe(4);
  });

  test('用订单开商业发票：字段、明细、合计都对，且是一次性的', async ({ page }) => {
    await makeOrder(page, 'PO-CI-1', 'ABC Trading LLC');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(250);
    await page.click('[data-from="order"][data-doc="commercial_invoice"]');
    await page.waitForURL(/commercial-invoice\.html\?order=/, { timeout: 10000 });
    await page.waitForTimeout(1000);

    const r = await page.evaluate(() => ({
      consignee: data.consigneeCompany,
      contact: data.consigneeName,
      address: data.consigneeAddress,
      po: data.poNo,
      currency: data.currency,
      itemCount: data.items.length,
      item0: data.items[0] && { d: data.items[0].description, q: data.items[0].qty, p: data.items[0].unitValue, total: data.items[0].totalValue },
      prefillLeft: localStorage.getItem(userKey('order_prefill_commercial_invoice'))
    }));
    expect(r.consignee).toBe('ABC Trading LLC');
    expect(r.contact).toBe('John Smith');
    expect(r.address).toBe('123 Main St, LA');
    expect(r.po).toBe('PO-CI-1');
    expect(r.itemCount).toBe(1);
    expect(r.item0.d).toBe('Cotton T-Shirt');
    expect(r.item0.q).toBe('1000');
    expect(r.item0.p).toBe('3.5');
    expect(r.item0.total, '行合计应由 autoCalc 算出来').toBe('3500.00');
    expect(r.prefillLeft, '预填包应被一次性消费').toBeNull();

    // 手改后刷新，不会被预填再覆盖
    await page.evaluate(() => { data.consigneeCompany = '手改过的公司'; saveDocData(DT, data); });
    await page.reload();
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => data.consigneeCompany)).toBe('手改过的公司');
  });

  test('预填包与 URL 里的订单不匹配时不生效', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      localStorage.setItem(userKey('order_prefill_commercial_invoice'),
        JSON.stringify({ orderId: 'ord_fake', orderNo: 'X', fields: { consigneeCompany: '不该出现' }, items: [] }));
    });
    await page.goto('/commercial-invoice.html?order=ord_other');
    await page.waitForTimeout(900);
    expect(await page.evaluate(() => data.consigneeCompany)).not.toBe('不该出现');
  });

  test('包装单也能从订单取到唛头与港口', async ({ page }) => {
    await makeOrder(page, 'PO-PL-1', 'Buyer PL');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(250);
    await page.click('[data-from="order"][data-doc="packing_list"]');
    await page.waitForURL(/packing-list\.html\?order=/, { timeout: 10000 });
    await page.waitForTimeout(900);

    const r = await page.evaluate(() => ({
      consignee: data.consigneeCompany,
      po: data.poNo,
      pol: data.portOfLoading,
      pod: data.portOfDischarge,
      qty: data.items[0] && data.items[0].qty,
      marks: data.items[0] && data.items[0].marks
    }));
    expect(r.consignee).toBe('Buyer PL');
    expect(r.po).toBe('PO-PL-1');
    expect(r.pol).toBe('Shanghai');
    expect(r.pod).toBe('Los Angeles');
    expect(r.qty).toBe('1000');
    expect(r.marks, '明细里的唛头跟着订单走').toBe('ABC/NYC');
  });
});


test.describe('加载示例', () => {
  test('新建订单后加载示例：字段、明细、合计都对，且不会自动保存', async ({ page }) => {
    await page.goto('/orders.html');
    await page.waitForTimeout(300);
    await page.click('#ord-new');
    await page.click('#ord-sample');
    await page.waitForTimeout(400);

    await expect(page.locator('[data-field="no"]')).toHaveValue('PO-2026-042');
    await expect(page.locator('[data-field="buyerCompany"]')).toHaveValue('ABC Trading Co., Ltd.');
    await expect(page.locator('[data-field="portOfLoading"]')).toHaveValue('Ningbo');
    await expect(page.locator('#ord-items tr[data-idx]')).toHaveCount(2);
    // 1000 × 3.50 + 500 × 2.20 = 4600
    await expect(page.locator('#ord-total')).toContainText('4600.00');

    // 示例只是填进表单，没点保存就不该落库（订单是主数据，误存代价大）
    const before = await readOrders(page);
    expect(before, '加载示例不应自动保存').toBeNull();

    await page.click('#ord-save');
    await page.waitForTimeout(400);
    await expect(page.locator('.ord-row')).toHaveCount(1);
    await expect(page.locator('.ord-row')).toContainText('PO-2026-042');
    await expect(page.locator('.ord-row')).toContainText('4600.00');

    const store = await readOrders(page);
    expect(store.orders[0].items).toHaveLength(2);
    expect(store.orders[0].items[0].grossWeight).toBe('820');
  });

  test('已经填了内容时，加载示例会先确认', async ({ page }) => {
    await page.goto('/orders.html');
    await page.waitForTimeout(300);
    await page.click('#ord-new');
    await fillField(page, 'no', 'MY-OWN-001');

    // 取消：保留自己的输入
    page.once('dialog', (d) => d.dismiss());
    await page.click('#ord-sample');
    await page.waitForTimeout(300);
    await expect(page.locator('[data-field="no"]')).toHaveValue('MY-OWN-001');

    // 确认：被示例覆盖
    page.once('dialog', (d) => d.accept());
    await page.click('#ord-sample');
    await page.waitForTimeout(300);
    await expect(page.locator('[data-field="no"]')).toHaveValue('PO-2026-042');
  });

  test('空列表就有示例入口，一点直接进编辑视图', async ({ page }) => {
    await page.goto('/orders.html');
    await page.waitForTimeout(300);
    await expect(page.locator('#ord-sample-empty')).toHaveCount(1);
    await page.click('#ord-sample-empty');
    await page.waitForTimeout(300);

    await expect(page.locator('[data-field="no"]')).toHaveValue('PO-2026-042');
    await expect(page.locator('#ord-items tr[data-idx]')).toHaveCount(2);
    expect(await readOrders(page), '空态入口也不该偷偷保存').toBeNull();
  });
});
