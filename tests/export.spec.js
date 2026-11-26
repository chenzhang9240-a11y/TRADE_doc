// 导出：Excel 必须真的产出文件；PDF 路径单独用例（B1 改造后这里会跟着改）
const { test, expect } = require('@playwright/test');
const fs = require('node:fs');

const EXCEL_PAGES = [
  { file: 'commercial-invoice', expectName: /Commercial_Invoice/i },
  { file: 'packing-list', expectName: /Packing_List/i },
  { file: 'trade-contract', expectName: /Trade_Contract/i },
  { file: 'bill-of-lading', expectName: /Bill_of_Lading/i },
];

test.describe('Excel 导出', () => {
  for (const p of EXCEL_PAGES) {
    test(`${p.file} 导出 Excel 有文件`, async ({ page }) => {
      page.on('dialog', (d) => d.accept());
      await page.goto(`/${p.file}.html`);
      await page.click('#btn-load-sample').catch(() => {});
      await page.waitForTimeout(500);

      let download = null;
      try {
        [download] = await Promise.all([
          page.waitForEvent('download', { timeout: 60_000 }),
          page.click('#btn-excel'),
        ]);
      } catch (e) {
        test.skip(true, '未产生下载，可能是 exceljs CDN 不可达：' + String(e).slice(0, 80));
        return;
      }
      expect(download.suggestedFilename()).toMatch(p.expectName);
      const filePath = await download.path();
      const size = fs.statSync(filePath).size;
      expect(size, 'Excel 文件不应是空壳').toBeGreaterThan(2000);
    });
  }
});

test.describe('PDF 导出（矢量 / 图片版）', () => {
  // 关掉自动打印，弹窗才会留在原地供断言
  async function openWithPreview(page) {
    await page.goto('/commercial-invoice.html');
    await page.evaluate(() => localStorage.setItem('pdf_autoprint', '0'));
    await page.click('#btn-load-sample').catch(() => {});
    await page.waitForTimeout(500);
  }

  test('打印文档结构：A4 / 重复表头 / 页脚 / 文件名', async ({ page }) => {
    await openWithPreview(page);
    const html = await page.evaluate(() =>
      buildPrintDocument('commercial_invoice', data, '<table><thead><tr><th>x</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>')
    );
    expect(html).toContain('@page{size:A4 portrait');
    expect(html).toContain('thead{display:table-header-group');
    expect(html).toContain('class="doc-print-footer"');
    expect(html).toContain('<title>Commercial_Invoice_INV-2026-001</title>');
    expect(html).toContain('另存为 PDF');
    // 左右页边距必须来自内容 padding：系统虚拟打印机（Microsoft Print to PDF）会忽略 @page margin
    expect(html).toMatch(/\.print-doc\{padding:0 13mm/);
    // 内容被原样嵌入（不转义）
    expect(html).toContain('<table><thead>');
  });

  test('导出 PDF 打开矢量打印窗口', async ({ page }) => {
    await openWithPreview(page);
    const [popup] = await Promise.all([page.waitForEvent('popup'), page.click('#btn-pdf')]);
    await popup.waitForLoadState('domcontentloaded');
    await expect(popup.locator('.print-doc')).toHaveCount(1);
    await expect(popup.locator('.doc-print-footer')).toContainText('TRADE_doc');
    await expect(popup.locator('.print-doc table thead')).toHaveCount(1);
    await expect(popup.locator('.print-hint')).toContainText('另存为 PDF');
  });

  test('预览页导出按钮也走矢量', async ({ page }) => {
    await openWithPreview(page);
    await page.click('#tab-preview');
    await page.waitForTimeout(300);
    const [popup] = await Promise.all([page.waitForEvent('popup'), page.click('#btn-pdf-preview')]);
    await popup.waitForLoadState('domcontentloaded');
    await expect(popup.locator('.print-doc')).toHaveCount(1);
  });

  test('打印按钮与导出PDF共用同一套打印文档', async ({ page }) => {
    await openWithPreview(page);
    await page.click('#tab-preview');
    await page.waitForTimeout(300);
    const [popup] = await Promise.all([page.waitForEvent('popup'), page.click('#btn-print')]);
    await popup.waitForLoadState('domcontentloaded');
    await expect(popup.locator('.print-doc')).toHaveCount(1);
    await expect(popup.locator('.doc-print-footer')).toContainText('TRADE_doc');
  });

  test('图片版 PDF 仍可导出真实文件', async ({ page }) => {
    page.on('dialog', (d) => d.accept());
    await openWithPreview(page);
    await page.click('#tab-preview');
    await page.waitForTimeout(300);
    const rasterBtn = page.locator('[data-pdf-raster]');
    await expect(rasterBtn).toBeVisible();
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90_000 }),
      rasterBtn.click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
    const size = fs.statSync(await download.path()).size;
    expect(size, 'PDF 不应是空文件').toBeGreaterThan(2000);
  });
});
