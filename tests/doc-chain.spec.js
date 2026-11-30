// 两级单据链（阶段 C · 2）
// 订单 → 一级（形式发票/商业发票/装箱单/详细装箱单）
//      → 二级（提单/原产地证/保险单/报关单）从一级的「当前发票 + 装箱单」取数
const { test, expect } = require('@playwright/test');
const BASE = 'http://127.0.0.1:8123';

// 造一张带明细的订单，并生成商业发票 + 装箱单（二级单据的底稿）
async function seedBaseDocs(page) {
  await page.goto(BASE + '/orders.html');
  await page.click('#ord-new');
  await page.locator('[data-field="no"]').fill('PO-CHAIN');
  await page.locator('[data-field="buyerCompany"]').fill('ABC Trading LLC');
  await page.locator('[data-field="sellerCompany"]').fill('Ningbo Export Co.');
  await page.locator('[data-field="sellerAddress"]').fill('No.1 Port Rd, Ningbo');
  await page.locator('[data-field="portOfLoading"]').fill('Ningbo');
  await page.locator('[data-field="portOfDischarge"]').fill('Los Angeles');
  await page.click('#ord-add-item');
  await page.waitForTimeout(150);
  const row = page.locator('#ord-items tr[data-idx]').nth(0);
  await row.locator('[data-item="description"]').fill('Cotton T-Shirt');
  await row.locator('[data-item="qty"]').fill('1000');
  await row.locator('[data-item="unitPrice"]').fill('3.5');
  await row.locator('[data-item="packages"]').fill('40');
  await row.locator('[data-item="grossWeight"]').fill('820');
  await page.click('#ord-save');
  await page.waitForTimeout(350);

  // 商业发票
  await page.click('[data-act="docs"]');
  await page.waitForTimeout(250);
  await page.click('[data-doc="commercial_invoice"]');
  await page.waitForURL(/commercial-invoice\.html\?order=/);
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    data.invoiceNo = 'CI-2026-001';
    data.dateOfExport = '2026-11-30';
    data.destinationCountry = 'United States';
    data.exportCountry = 'China';
    data.consigneeAddress = '123 Main St, LA';
    saveDocData(DT, data);
  });

  // 装箱单
  await page.goto(BASE + '/orders.html');
  await page.click('[data-act="docs"]');
  await page.waitForTimeout(250);
  await page.click('[data-doc="packing_list"]');
  await page.waitForURL(/packing-list\.html\?order=/);
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    data.vessel = 'MSC AURORA';
    data.portOfLoading = 'Ningbo';
    data.portOfDischarge = 'Los Angeles';
    saveDocData(DT, data);
  });
}

test.describe('两级单据链', () => {
  test('没有底稿时，二级单据被拦住并说明缺什么', async ({ page }) => {
    await page.goto('/orders.html');
    await page.click('#ord-new');
    await page.locator('[data-field="no"]').fill('PO-EMPTY');
    await page.click('#ord-save');
    await page.waitForTimeout(300);
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(300);

    // 两组标题
    const titles = await page.locator('.ord-bundle-title').allTextContents();
    expect(titles[0]).toContain('一级');
    expect(titles[1]).toContain('二级');

    // 二级 4 个按钮全部禁用，且写明缺哪张
    expect(await page.locator('[data-from="source"]').count()).toBe(0);
    const blocked = page.locator('.ord-bundle-item button[disabled]');
    expect(await blocked.count()).toBe(4);
    // 只对二级的那几个按钮查（一级没有禁用按钮）
    const blockedText = await blocked.allTextContents();
    expect(blockedText.join(' ')).toContain('缺底稿');
    await expect(page.locator('.ord-bundle-group').nth(1)).toContainText('需先开：商业发票、装箱单');
    // 保险单只要发票，不该提装箱单
    const insuranceRow = page.locator('.ord-bundle-item').filter({ hasText: '保险单' });
    await expect(insuranceRow).toContainText('需先开：商业发票');
    await expect(insuranceRow).not.toContainText('装箱单');
  });

  test('有底稿后解锁，原产地证从发票取 invoiceNo、从装箱单取船名港口', async ({ page }) => {
    await seedBaseDocs(page);

    await page.goto(BASE + '/orders.html');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(300);
    expect(await page.locator('.ord-bundle-item button[disabled]').count()).toBe(0);
    expect(await page.locator('[data-from="source"]').count()).toBe(4);

    await page.click('[data-from="source"][data-doc="certificate_of_origin"]');
    await page.waitForURL(/certificate-of-origin\.html\?src=1/);
    await page.waitForTimeout(900);

    const r = await page.evaluate(() => ({
      invoiceNo: data.invoiceNo,
      exporter: data.exporterName,
      exporterAddr: data.exporterAddress,
      consignee: data.consigneeName,
      consigneeAddr: data.consigneeAddress,
      destCountry: data.destinationCountry,
      origin: data.countryOfOrigin,
      dateOfExport: data.dateOfExport,
      pol: data.portOfLoading,
      pod: data.portOfDischarge,
      vessel: data.vessel,
      srcDocs: data._srcDocs,
      items: (data.items || []).length,
      qty: data.items[0] && data.items[0].quantity
    }));
    expect(r.invoiceNo, '原产地证的发票号只能来自发票').toBe('CI-2026-001');
    expect(r.exporter).toBe('Ningbo Export Co.');
    expect(r.exporterAddr).toBe('No.1 Port Rd, Ningbo');
    expect(r.consignee).toBe('ABC Trading LLC');
    expect(r.destCountry).toBe('United States');
    expect(r.origin).toBe('China');
    expect(r.dateOfExport).toBe('2026-11-30');
    expect(r.pol, '港口与船名来自装箱单').toBe('Ningbo');
    expect(r.pod).toBe('Los Angeles');
    expect(r.vessel).toBe('MSC AURORA');
    expect(r.srcDocs).toEqual(['commercial_invoice', 'packing_list']);
    expect(r.qty).toBe('1000');
  });

  test('来源条显示底稿来源，底稿改了会提示，重取数只覆盖商业字段', async ({ page }) => {
    await seedBaseDocs(page);

    await page.goto(BASE + '/orders.html');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(250);
    await page.click('[data-from="source"][data-doc="certificate_of_origin"]');
    await page.waitForURL(/certificate-of-origin\.html\?src=1/);
    await page.waitForTimeout(900);

    const bar = page.locator('#order-bar');
    await expect(bar).toContainText('来自 商业发票 + 装箱单');
    await expect(bar).toContainText('CI-2026-001');

    // 用户手填一个"运输性"字段（不在映射表里）
    await page.evaluate(() => { data.meansOfTransport = 'BY SEA'; saveDocData(DT, data); });

    // 底稿改了发票号
    await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem(userKey('doc_data_commercial_invoice')));
      d.invoiceNo = 'CI-2026-999';
      localStorage.setItem(userKey('doc_data_commercial_invoice'), JSON.stringify(d));
    });
    await page.reload();
    await page.waitForTimeout(900);
    await expect(page.locator('#order-bar')).toContainText('底稿已更新');

    // 重取数：先弹确认，列出要变的字段
    let dialogMsg = '';
    page.once('dialog', (d) => { dialogMsg = d.message(); d.accept(); });
    await page.click('#order-bar [data-src-resync]');
    await page.waitForTimeout(900);

    expect(dialogMsg).toContain('将用底稿覆盖');
    expect(dialogMsg).toContain('CI-2026-001 → CI-2026-999');
    const r = await page.evaluate(() => ({ invoiceNo: data.invoiceNo, transport: data.meansOfTransport }));
    expect(r.invoiceNo).toBe('CI-2026-999');
    expect(r.transport, '运输性字段不在映射表里，不能被覆盖').toBe('BY SEA');
  });

  test('报关单从发票取申报要素、从装箱单取船名', async ({ page }) => {
    await seedBaseDocs(page);

    await page.goto(BASE + '/orders.html');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(250);
    await page.click('[data-from="source"][data-doc="customs_declaration"]');
    await page.waitForURL(/customs-declaration\.html\?src=1/);
    await page.waitForTimeout(900);

    const r = await page.evaluate(() => ({
      invoiceNo: data.invoiceNo, currency: data.currency, shipper: data.shipperName,
      vessel: data.vessel, item0: data.items[0] && { d: data.items[0].description, q: data.items[0].quantity, price: data.items[0].unitPrice }
    }));
    expect(r.invoiceNo).toBe('CI-2026-001');
    expect(r.currency).toBe('USD');
    expect(r.shipper).toBe('Ningbo Export Co.');
    expect(r.vessel).toBe('MSC AURORA');
    expect(r.item0.q).toBe('1000');
    expect(r.item0.price).toBe('3.5');
  });

  test('派生单据不能回写订单（提示改发票）', async ({ page }) => {
    await seedBaseDocs(page);
    await page.goto(BASE + '/orders.html');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(250);
    await page.click('[data-from="source"][data-doc="bill_of_lading"]');
    await page.waitForURL(/bill-of-lading\.html\?src=1/);
    await page.waitForTimeout(900);

    // 提单上不该有「回写订单」按钮，只有重取数
    expect(await page.locator('#order-bar [data-order-sync]').count()).toBe(0);
    await expect(page.locator('#order-bar')).toContainText('重新从底稿取数');
    await expect(page.locator('#order-bar')).toContainText('来自 商业发票 + 装箱单');
  });
});

test.describe('二级单据的字段语义', () => {
  test('提单：shipperName 是公司、shipperContact 是联系人，装船日期不瞎填', async ({ page }) => {
    await seedBaseDocs(page);
    await page.goto(BASE + '/orders.html');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(250);
    await page.click('[data-from="source"][data-doc="bill_of_lading"]');
    await page.waitForURL(/bill-of-lading\.html\?src=1/);
    await page.waitForTimeout(900);

    const r = await page.evaluate(() => ({
      shipperName: data.shipperName, shipperContact: data.shipperContact,
      consigneeName: data.consigneeName, consigneeContact: data.consigneeContact,
      notify: data.notifyPartyName,
      pol: data.portOfLoading, pod: data.portOfDischarge, vessel: data.vessel,
      shipped: data.shippedOnBoardDate,
      item0: data.items[0] && { d: data.items[0].description, pkgs: data.items[0].numberOfPkgs, gw: data.items[0].grossWeight }
    }));
    expect(r.shipperName, '公司名').toBe('Ningbo Export Co.');
    expect(r.consigneeName).toBe('ABC Trading LLC');
    expect(r.notify, '通知方默认同收货人').toBe('ABC Trading LLC');
    expect(r.pol).toBe('Ningbo');
    expect(r.vessel).toBe('MSC AURORA');
    expect(r.shipped, '出运日期 ≠ 装船日期，宁可留空').toBeFalsy();
    expect(r.item0.pkgs).toBe('40');
    expect(r.item0.gw).toBe('820');
  });

  test('保险单：被保险人=发票收货人、受益人=发票发货人，保费与保额不代算', async ({ page }) => {
    await seedBaseDocs(page);
    await page.goto(BASE + '/orders.html');
    await page.click('[data-act="docs"]');
    await page.waitForTimeout(250);
    await page.click('[data-from="source"][data-doc="insurance_policy"]');
    await page.waitForURL(/insurance-policy\.html\?src=1/);
    await page.waitForTimeout(900);

    const r = await page.evaluate(() => ({
      insured: data.insuredName, insuredAddr: data.insuredAddress,
      beneficiary: data.beneficiaryName, benAddr: data.beneficiaryAddress,
      invoiceNo: data.invoiceNo, currency: data.currency,
      from: data.voyageFrom, to: data.voyageTo, vessel: data.vessel,
      amount: data.totalInsuredAmount
    }));
    expect(r.insured).toBe('ABC Trading LLC');
    expect(r.insuredAddr).toBe('123 Main St, LA');
    expect(r.beneficiary).toBe('Ningbo Export Co.');
    expect(r.invoiceNo).toBe('CI-2026-001');
    expect(r.currency).toBe('USD');
    expect(r.from).toBe('Ningbo');
    expect(r.to).toBe('Los Angeles');
    expect(r.amount, 'CIF 110% 是惯例但各家不同，不代算').toBeFalsy();
  });
});
