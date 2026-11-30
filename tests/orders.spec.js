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
    await page.click('#ord-save');
    await page.waitForTimeout(350);
  }

  test('单据包列出 8 张单据，已做映射的可以直接填', async ({ page }) => {
    await makeOrder(page, 'PO-B1', 'Buyer B1');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(300);

    await expect(page.locator('.ord-bundle-item')).toHaveCount(8);
    const ready = await page.locator('[data-doc]').evaluateAll((els) => els.map((e) => e.getAttribute('data-doc')));
    expect(ready.sort(), '8 张单据里除报关单外都已有映射').toEqual([
      'bill_of_lading', 'certificate_of_origin', 'commercial_invoice',
      'commercial_packing_list', 'insurance_policy', 'packing_list', 'proforma_invoice'
    ]);
  });

  test('用订单开商业发票：字段、明细、合计都对，且是一次性的', async ({ page }) => {
    await makeOrder(page, 'PO-CI-1', 'ABC Trading LLC');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(250);
    await page.click('[data-doc="commercial_invoice"]');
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
    await page.click('[data-doc="packing_list"]');
    await page.waitForURL(/packing-list\.html\?order=/, { timeout: 10000 });
    await page.waitForTimeout(900);

    const r = await page.evaluate(() => ({
      consignee: data.consigneeCompany,
      po: data.poNo,
      pol: data.portOfLoading,
      pod: data.portOfDischarge,
      qty: data.items[0] && data.items[0].qty
    }));
    expect(r.consignee).toBe('Buyer PL');
    expect(r.po).toBe('PO-PL-1');
    expect(r.pol).toBe('Shanghai');
    expect(r.pod).toBe('Los Angeles');
    expect(r.qty).toBe('1000');
  });
});

test.describe('提单与保险单映射（C1d）', () => {
  async function makeFullOrder(page, no) {
    await page.goto('/orders.html');
    await page.waitForTimeout(300);
    await page.click('#ord-new');
    await fillField(page, 'no', no);
    await fillField(page, 'buyerCompany', 'ABC Trading LLC');
    await fillField(page, 'buyerContact', 'John Smith');
    await fillField(page, 'buyerAddress', '123 Main St, LA');
    await fillField(page, 'buyerEmail', 'john@abc.com');
    await fillField(page, 'sellerCompany', 'Ningbo Export Co.');
    await fillField(page, 'sellerContact', 'Li Wei');
    await fillField(page, 'sellerAddress', 'No.1 Port Rd, Ningbo');
    await fillField(page, 'sellerEmail', 'li@nbexport.cn');
    await fillField(page, 'portOfLoading', 'Ningbo');
    await fillField(page, 'portOfDischarge', 'Los Angeles');
    await page.click('#ord-add-item');
    await page.waitForTimeout(150);
    const row = page.locator('#ord-items tr[data-idx]').nth(0);
    await row.locator('[data-item="description"]').fill('Cotton T-Shirt');
    await row.locator('[data-item="packages"]').fill('40');
    await row.locator('[data-item="grossWeight"]').fill('820');
    await row.locator('[data-item="qty"]').fill('1000');
    await row.locator('[data-item="unitPrice"]').fill('3.5');
    await page.click('#ord-save');
    await page.waitForTimeout(350);
  }

  test('提单：公司/联系人不能填反，港口与合约号到位', async ({ page }) => {
    await makeFullOrder(page, 'PO-BL-1');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(250);
    await page.click('[data-doc="bill_of_lading"]');
    await page.waitForURL(/bill-of-lading\.html\?order=/, { timeout: 10000 });
    await page.waitForTimeout(900);

    const r = await page.evaluate(() => ({
      shipperName: data.shipperName, shipperContact: data.shipperContact,
      shipperAddress: data.shipperAddress, shipperEmail: data.shipperEmail,
      consigneeName: data.consigneeName, consigneeContact: data.consigneeContact,
      notify: data.notifyPartyName,
      contractNo: data.contractNo,
      pol: data.portOfLoading, pod: data.portOfDischarge,
      item0: data.items[0] && { d: data.items[0].description, pkgs: data.items[0].numberOfPkgs, gw: data.items[0].grossWeight },
      shipped: data.shippedOnBoardDate
    }));
    expect(r.shipperName, '提单的 shipperName 是公司名').toBe('Ningbo Export Co.');
    expect(r.shipperContact, 'shipperContact 才是联系人').toBe('Li Wei');
    expect(r.shipperAddress).toBe('No.1 Port Rd, Ningbo');
    expect(r.shipperEmail).toBe('li@nbexport.cn');
    expect(r.consigneeName).toBe('ABC Trading LLC');
    expect(r.consigneeContact).toBe('John Smith');
    expect(r.notify, '通知方默认同收货人').toBe('ABC Trading LLC');
    expect(r.contractNo).toBe('PO-BL-1');
    expect(r.pol).toBe('Ningbo');
    expect(r.pod).toBe('Los Angeles');
    expect(r.item0.pkgs).toBe('40');
    expect(r.item0.gw).toBe('820');
    expect(r.shipped, '不能把下单日期当装船日期').toBeFalsy();
  });

  test('保险单：被保险人=买方、受益人=卖方，保单金额留空不代算', async ({ page }) => {
    await makeFullOrder(page, 'PO-INS-1');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(250);
    await page.click('[data-doc="insurance_policy"]');
    await page.waitForURL(/insurance-policy\.html\?order=/, { timeout: 10000 });
    await page.waitForTimeout(900);

    const r = await page.evaluate(() => ({
      insured: data.insuredName, insuredAddr: data.insuredAddress,
      beneficiary: data.beneficiaryName, benAddr: data.beneficiaryAddress,
      invoiceNo: data.invoiceNo, from: data.voyageFrom, to: data.voyageTo,
      amount: data.totalInsuredAmount,
      item0: data.items[0] && { d: data.items[0].description, q: data.items[0].quantity, pkgs: data.items[0].numberOfPkgs }
    }));
    expect(r.insured).toBe('ABC Trading LLC');
    expect(r.insuredAddr).toBe('123 Main St, LA');
    expect(r.beneficiary).toBe('Ningbo Export Co.');
    expect(r.benAddr).toBe('No.1 Port Rd, Ningbo');
    expect(r.invoiceNo).toBe('PO-INS-1');
    expect(r.from).toBe('Ningbo');
    expect(r.to).toBe('Los Angeles');
    expect(r.amount, 'CIF 110% 是惯例但各家不同，不替用户编数').toBeFalsy();
    expect(r.item0.q).toBe('1000');
    expect(r.item0.pkgs).toBe('40');
  });
});
