// 订单回写（阶段 C · 1c）
// 语义：生成 = 快照。单据是订单的副本，订单之后改动不影响它；
// 要把单据里的改动带回订单，得人点「回写订单」。
const { test, expect } = require('@playwright/test');

async function createOrder(page, no, buyer, qty, price) {
  await page.goto('/orders.html');
  await page.waitForTimeout(300);
  await page.click('#ord-new');
  await page.locator('[data-field="no"]').fill(no);
  await page.locator('[data-field="buyerCompany"]').fill(buyer);
  await page.locator('[data-field="buyerAddress"]').fill('123 Main St');
  await page.click('#ord-add-item');
  await page.waitForTimeout(150);
  const row = page.locator('#ord-items tr[data-idx]').nth(0);
  await row.locator('[data-item="description"]').fill('Cotton T-Shirt');
  await row.locator('[data-item="qty"]').fill(qty);
  await row.locator('[data-item="unitPrice"]').fill(price);
  await page.click('#ord-save');
  await page.waitForTimeout(350);
}

async function openInvoiceFromOrder(page, dt, pageFile) {
  await page.click('[data-act="docs"]');
  await page.waitForTimeout(250);
  await page.click(`[data-doc="${dt}"]`);
  await page.waitForURL(new RegExp(pageFile + '\\.html\\?order='), { timeout: 10000 });
  await page.waitForTimeout(900);
}

test.describe('订单回写', () => {
  test('从订单生成后，单据顶部显示来源条', async ({ page }) => {
    await createOrder(page, 'PO-SRC-1', 'ABC Trading', '100', '2');
    await openInvoiceFromOrder(page, 'commercial_invoice', 'commercial-invoice');

    const bar = page.locator('#order-bar');
    await expect(bar).toHaveCount(1);
    await expect(bar).toContainText('PO-SRC-1');
    await expect(bar).toContainText('来自订单');
    const bound = await page.evaluate(() => ({ id: data._orderId, no: data._orderNo }));
    expect(bound.no).toBe('PO-SRC-1');
    expect(bound.id).toMatch(/^ord_/);
  });

  test('回写把单据里的改动带回订单（字段 + 明细）', async ({ page }) => {
    await createOrder(page, 'PO-WB-2', 'ABC Trading', '100', '2');
    await openInvoiceFromOrder(page, 'commercial_invoice', 'commercial-invoice');

    // 在单据里改地址和数量
    await page.evaluate(() => {
      data.consigneeAddress = '456 New Rd';
      data.items[0].qty = '150';
      saveDocData(DT, data);
      renderAll();
    });
    await page.click('#order-bar [data-order-sync]');
    await page.waitForTimeout(600);

    const r = await page.evaluate(() => {
      const o = JSON.parse(localStorage.getItem(userKey('orders_v1'))).orders[0];
      return { addr: o.buyerAddress, qty: o.items[0].qty, synced: !!data._orderSyncedAt };
    });
    expect(r.addr).toBe('456 New Rd');
    expect(r.qty).toBe('150');
    expect(r.synced, '回写后要记下时间，来源条会显示').toBe(true);
  });

  test('单据里的空字段不会把订单已有的值清掉', async ({ page }) => {
    await createOrder(page, 'PO-WB-3', 'ABC Trading', '100', '2');
    await openInvoiceFromOrder(page, 'commercial_invoice', 'commercial-invoice');

    // 把单据里的地址清空，再改个电话，然后回写
    await page.evaluate(() => {
      data.consigneeAddress = '';
      data.consigneePhone = '555-0100';
      saveDocData(DT, data);
      renderAll();
    });
    await page.click('#order-bar [data-order-sync]');
    await page.waitForTimeout(600);

    const o = await page.evaluate(() => JSON.parse(localStorage.getItem(userKey('orders_v1'))).orders[0]);
    expect(o.buyerAddress, '空值不写：回写不是用来清空订单的').toBe('123 Main St');
    expect(o.buyerPhone).toBe('555-0100');
  });

  test('明细行数不一致时整块明细不回写', async ({ page }) => {
    await createOrder(page, 'PO-WB-4', 'ABC Trading', '100', '2');
    await openInvoiceFromOrder(page, 'commercial_invoice', 'commercial-invoice');

    // 单据里多出一行（订单只有一行）
    await page.evaluate(() => {
      data.items.push({ description: 'Extra', qty: '9', unitValue: '9' });
      saveDocData(DT, data);
      renderAll();
    });
    await page.click('#order-bar [data-order-sync]');
    await page.waitForTimeout(600);

    const o = await page.evaluate(() => JSON.parse(localStorage.getItem(userKey('orders_v1'))).orders[0]);
    expect(o.items).toHaveLength(1);
    expect(o.items[0].qty, '按序号硬套会让品名和数量错位，宁可不写').toBe('100');
  });

  test('快照语义：订单后来改了，已生成的单据不受影响', async ({ page }) => {
    await createOrder(page, 'PO-SNAP', 'ABC Trading', '100', '2');
    await openInvoiceFromOrder(page, 'commercial_invoice', 'commercial-invoice');

    // 单据生成后，在订单侧改买方
    await page.evaluate(() => {
      const store = JSON.parse(localStorage.getItem(userKey('orders_v1')));
      store.orders[0].buyerCompany = 'ORDER CHANGED LATER';
      localStorage.setItem(userKey('orders_v1'), JSON.stringify(store));
    });
    await page.reload();
    await page.waitForTimeout(900);

    const consignee = await page.evaluate(() => data.consigneeCompany);
    expect(consignee, '生成即快照：订单改了不会倒灌进已生成的单据').toBe('ABC Trading');
  });

  test('解除关联后来源条消失，单据变成独立的一份', async ({ page }) => {
    await createOrder(page, 'PO-DETACH', 'ABC Trading', '100', '2');
    await openInvoiceFromOrder(page, 'commercial_invoice', 'commercial-invoice');
    await expect(page.locator('#order-bar')).toHaveCount(1);

    await page.click('#order-bar [data-order-detach]');
    await page.waitForTimeout(500);
    await expect(page.locator('#order-bar')).toHaveCount(0);

    const r = await page.evaluate(() => ({ id: data._orderId || null, no: data._orderNo || null }));
    expect(r.id).toBeNull();
    expect(r.no).toBeNull();
  });

  test('普通打开（没带 order 参数）不会冒出订单来源条', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(600);
    await expect(page.locator('#order-bar')).toHaveCount(0);
  });
});
