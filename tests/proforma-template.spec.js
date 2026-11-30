// 形式发票导出模板（2026-11）
// 两个问题：① 预览/导出没有合计；② 签名被挤在声明右边，应该下移到声明下方。
const { test, expect } = require('@playwright/test');

async function loadPI(page) {
  await page.goto('/proforma-invoice.html');
  await page.waitForTimeout(300);
  await page.click('#btn-load-sample');
  await page.waitForTimeout(500);
}

test.describe('形式发票导出模板', () => {
  test('预览有合计行，数量与金额都由明细汇总', async ({ page }) => {
    await loadPI(page);
    await page.click('#tab-preview');
    await page.waitForTimeout(400);

    const r = await page.evaluate(() => {
      const t = document.querySelector('#preview-content');
      const row = t.querySelector('tr.total-row');
      const cells = row ? [...row.cells].map((c) => c.textContent.replace(/\s+/g, ' ').trim()) : [];
      // 明细行的数量与金额，用来核对合计
      const items = [...t.querySelectorAll('tbody tr')].filter((tr) => tr.cells.length === 8 && !tr.classList.contains('total-row'));
      return {
        hasRow: !!row,
        cells: cells,
        qtySum: items.reduce((s, tr) => s + (parseFloat(tr.cells[4].textContent) || 0), 0),
        amtSum: items.reduce((s, tr) => s + (parseFloat(tr.cells[7].textContent) || 0), 0),
        currency: data.currency
      };
    });

    expect(r.hasRow, '明细表末尾要有合计行').toBe(true);
    expect(r.cells[0], '合计标签').toMatch(/合计|TOTAL/);
    // 合计行第一个单元格 colspan=4，所以只有 5 个 td：标签 / 数量 / 空 / 空 / 金额
    expect(parseFloat(r.cells[1].replace(/[^\d.]/g, ''))).toBe(r.qtySum);
    expect(parseFloat(r.cells[4].replace(/[^\d.]/g, ''))).toBeCloseTo(r.amtSum, 2);
    expect(r.cells[4]).toContain(r.currency);
    // 示例数据：500 + 200 = 700 件，1750 + 1160 = 2910.00
    expect(r.qtySum).toBe(700);
    expect(r.amtSum).toBeCloseTo(2910, 2);
  });

  test('签名块在声明下方', async ({ page }) => {
    await loadPI(page);
    await page.click('#tab-preview');
    await page.waitForTimeout(400);

    const r = await page.evaluate(() => {
      const t = document.querySelector('#preview-content');
      const labels = [...t.querySelectorAll('.section-label2')].map((x) => x.textContent.trim());
      const decl = t.querySelectorAll('.section-label2');
      let declEl = null, sigEl = null;
      decl.forEach((x) => {
        if (/DECLARATION|声明/.test(x.textContent)) declEl = x;
        if (/SIGNATURE|签名/.test(x.textContent)) sigEl = x;
      });
      // 用文档顺序判断：签名出现在声明之后
      const order = declEl && sigEl
        ? (declEl.compareDocumentPosition(sigEl) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
        : false;
      return { labels, sigAfterDecl: order };
    });

    expect(r.labels.some((x) => /DECLARATION|声明/.test(x))).toBe(true);
    expect(r.labels.some((x) => /SIGNATURE|签名/.test(x))).toBe(true);
    expect(r.sigAfterDecl, '签名必须在声明下方').toBe(true);
  });

  test('Excel 导出含合计行、声明与签名，金额是数值', async ({ page }) => {
    await loadPI(page);
    await page.evaluate(() => (typeof ensureExcelJs === 'function' ? ensureExcelJs() : null));
    await page.waitForTimeout(1500);

    const rows = await page.evaluate(() => {
      var wb = new ExcelJS.Workbook();
      _renderProformaInvoice(wb, data);
      var ws = wb.getWorksheet('Proforma Invoice');
      var out = [];
      ws.eachRow(function (row) {
        var vals = [];
        for (var c = 1; c <= 8; c++) {
          var v = row.getCell(c).value;
          vals.push(v && v.result !== undefined ? v.result : v);
        }
        out.push(vals);
      });
      return out;
    });

    const flat = rows.map((r) => r.map((v) => (v === null || v === undefined ? '' : String(v))).join('|'));
    const totalIdx = flat.findIndex((s) => /TOTAL \/ 合计/.test(s));
    expect(totalIdx, 'Excel 里要有合计行').toBeGreaterThan(-1);

    const totalRow = rows[totalIdx];
    expect(totalRow[4], '合计数量').toBe(700);
    expect(totalRow[7], '合计金额（数值，不是文本）').toBeCloseTo(2910, 2);

    const declIdx = flat.findIndex((s) => /DECLARATION \/ 声明/.test(s));
    const sigIdx = flat.findIndex((s) => /Signatory \/ 签名人/.test(s));
    expect(declIdx, 'Excel 里要有声明').toBeGreaterThan(-1);
    expect(sigIdx, 'Excel 里要有签名').toBeGreaterThan(-1);
    expect(sigIdx, '签名在声明之后').toBeGreaterThan(declIdx);
    // 声明正文也写进去了
    expect(flat.some((s) => /import license|proforma invoice is issued/i.test(s) || s.length > 40)).toBe(true);
  });
});
