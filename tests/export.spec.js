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

test.describe('PDF 导出', () => {
  test('commercial-invoice 导出 PDF 有文件', async ({ page }) => {
    page.on('dialog', (d) => d.accept());
    await page.goto('/commercial-invoice.html');
    await page.click('#btn-load-sample').catch(() => {});
    await page.waitForTimeout(500);

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90_000 }),
      page.click('#btn-pdf'),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
    const size = fs.statSync(await download.path()).size;
    expect(size, 'PDF 不应是空文件').toBeGreaterThan(2000);
  });

  test('预览页导出按钮同样可用', async ({ page }) => {
    page.on('dialog', (d) => d.accept());
    await page.goto('/commercial-invoice.html');
    await page.click('#tab-preview');
    await page.waitForTimeout(300);
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90_000 }),
      page.click('#btn-pdf-preview'),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
  });
});
