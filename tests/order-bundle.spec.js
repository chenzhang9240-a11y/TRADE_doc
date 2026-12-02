// F1：订单 → 整套单据（一键生成 / 整套 Excel / 整套 PDF）
//
// 重点不是"按钮能点"，而是三条语义：
//   1) 一级从订单取数、二级从**本次生成的**商业发票 + 装箱单取数；
//   2) 默认跳过已有单据，覆盖必须显式点「重新生成」并确认；
//   3) 整套导出是一个 Excel（多 sheet）/ 一个打印窗口（多页），不是 8 个文件。
const { test, expect } = require('@playwright/test');

const DOCS = [
  'proforma_invoice', 'commercial_invoice', 'packing_list', 'commercial_packing_list',
  'bill_of_lading', 'certificate_of_origin', 'insurance_policy', 'customs_declaration'
];

async function setupOrder(page) {
  await page.goto('/orders.html');
  await page.waitForTimeout(300);
  await page.click('#ord-new');
  await page.click('#ord-sample');
  await page.click('#ord-save');
  await page.waitForTimeout(300);
  await page.click('[data-act="docs"]');
  await page.waitForTimeout(200);
}

async function readDocs(page) {
  return page.evaluate((dts) => {
    const out = {};
    dts.forEach((dt) => {
      const raw = localStorage.getItem(userKey('doc_data_' + dt));
      out[dt] = raw ? JSON.parse(raw) : null;
    });
    return { docs: out, order: loadOrders().orders[0] };
  }, DOCS);
}

test.describe('订单 → 整套单据', () => {
  test('一键生成 8 张：一级来自订单，二级来自本次生成的发票/装箱单', async ({ page }) => {
    await setupOrder(page);
    await page.click('[data-bundle-act="generate"]');
    await page.waitForTimeout(800);

    const { docs, order } = await readDocs(page);
    DOCS.forEach((dt) => expect(docs[dt], dt + ' 应该已生成').toBeTruthy());

    // 一级：订单 → 发票收货人；发票号为空时用订单号兜底
    expect(docs.commercial_invoice.consigneeCompany).toBe(order.buyerCompany);
    expect(docs.commercial_invoice._orderId).toBe(order.id);
    expect(docs.commercial_invoice.invoiceNo).toBe(order.no);
    // 二级：发票号来自发票（不是订单号直接映射）
    expect(docs.certificate_of_origin.invoiceNo).toBe(docs.commercial_invoice.invoiceNo);
    expect(docs.insurance_policy.invoiceNo).toBe(docs.commercial_invoice.invoiceNo);
    expect(docs.customs_declaration.invoiceNo).toBe(docs.commercial_invoice.invoiceNo);
    expect(docs.packing_list.invoiceNo).toBe(docs.commercial_invoice.invoiceNo);
    // 二级：船名/港口来自装箱单
    expect(docs.bill_of_lading.vessel).toBe(docs.packing_list.vessel);
    // 明细也带过来了
    expect(docs.commercial_invoice.items.length).toBe(order.items.length);

    // 面板状态更新 + 每张有「打开」链接
    await expect(page.locator('.ord-bundle-item').first()).toContainText(/已有单据|exists/);
    expect(await page.locator('.ord-bundle-item a[href$=".html"]').count()).toBe(8);
  });

  test('默认跳过已有；覆盖后二级单据跟着新发票走', async ({ page }) => {
    await setupOrder(page);
    await page.click('[data-bundle-act="generate"]');
    await page.waitForTimeout(800);

    // 手工改发票号，模拟"已有单据被编辑过"
    await page.evaluate(() => {
      const key = userKey('doc_data_commercial_invoice');
      const d = JSON.parse(localStorage.getItem(key));
      d.invoiceNo = 'CHANGED-1';
      localStorage.setItem(key, JSON.stringify(d));
    });

    // 再点「跳过已有」：什么都不该变
    await page.click('[data-bundle-act="generate"]');
    await page.waitForTimeout(600);
    let { docs } = await readDocs(page);
    expect(docs.commercial_invoice.invoiceNo).toBe('CHANGED-1');
    expect(docs.customs_declaration.invoiceNo).toBe('PO-2026-042');   // 还是上一次生成的

    // 点「重新生成（覆盖）」：确认后发票回到订单号，二级跟着新发票走
    page.on('dialog', (d) => d.accept());
    await page.click('[data-bundle-act="regenerate"]');
    await page.waitForTimeout(900);
    ({ docs } = await readDocs(page));
    expect(docs.commercial_invoice.invoiceNo).toBe('PO-2026-042');
    expect(docs.customs_declaration.invoiceNo).toBe(docs.commercial_invoice.invoiceNo);
  });

  test('整套 Excel：一个文件，8 个不重名的 sheet', async ({ page }) => {
    await setupOrder(page);
    await page.click('[data-bundle-act="generate"]');
    await page.waitForTimeout(800);

    page.on('dialog', (d) => d.accept());
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 30000 }),
      page.click('[data-bundle-act="excel"]')
    ]);
    expect(download.suggestedFilename()).toMatch(/^TRADE_doc_bundle_PO-2026-042_\d{4}-\d{2}-\d{2}\.xlsx$/);
    const file = await download.path();
    const fs = require('fs');
    expect(fs.statSync(file).size).toBeGreaterThan(10000);

    const sheets = await page.evaluate(() => window.__bundleSheets || []);
    expect(sheets.length).toBe(8);
    expect(new Set(sheets).size).toBe(8);                 // 不重名
    expect(sheets).toContain('Packing List');
    expect(sheets).toContain('Packing List (2)');          // 装箱单与详细装箱单自动加后缀
  });

  test('整套 PDF：一个打印窗口，8 张单据各起一页', async ({ page }) => {
    test.setTimeout(120000);
    await setupOrder(page);
    await page.click('[data-bundle-act="generate"]');
    await page.waitForTimeout(800);

    // 关掉自动打印，否则无头环境下 print() 会卡住
    await page.evaluate(() => localStorage.setItem('pdf_autoprint', '0'));
    page.on('dialog', (d) => d.accept());

    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.click('[data-bundle-act="pdf"]')
    ]);
    await popup.waitForLoadState('domcontentloaded');
    await expect(popup.locator('.bundle-doc')).toHaveCount(8, { timeout: 60000 });
    await expect(popup.locator('.print-doc')).toHaveCount(1);
    await expect(popup.locator('.doc-print-footer')).toContainText('单据包');

    const text = await popup.locator('body').innerText();
    expect(text).toContain('TRADE_doc_bundle_PO-2026-042');
    // 8 张都要有实际内容（预览语言随各页模板，不按固定标题断言）
    const sections = await popup.locator('.bundle-doc').evaluateAll((els) => els.map((e) => e.innerText.trim()));
    expect(sections.length).toBe(8);
    sections.forEach((t, i) => expect(t.length, '第 ' + (i + 1) + ' 张应有内容').toBeGreaterThan(20));

    // 分页规则：每张一个 .bundle-doc，最后一张不分页
    const css = await popup.evaluate(() => {
      const sheets = [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n');
      return sheets.indexOf('.bundle-doc{page-break-after:always') >= 0;
    });
    expect(css, '整套打印必须有分页规则').toBe(true);
  });
});
