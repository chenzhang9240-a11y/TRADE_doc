// 统一引擎试点第十～十二页：受益人证明 / 熏蒸证明 / 检验证明
// 三页都没有模板系统；只有检验证明有明细表（6 列），都没有合计。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const DOCS = [
  { name: '受益人证明', file: 'beneficiary-certificate.html', tag: 'bc', setter: '_bcSet' },
  { name: '熏蒸证明', file: 'fumigation-certificate.html', tag: 'fc', setter: '_fcSet' },
  { name: '检验证明', file: 'inspection-certificate.html', tag: 'ic', setter: '_icSet' }
];

async function load(page, url) {
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.click('#btn-load-sample');
  await page.waitForTimeout(650);
}

async function structure(page, url) {
  await load(page, url);
  return page.evaluate(() => {
    const f = document.getElementById('form-container');
    const fields = [...f.querySelectorAll('input,select,textarea')].filter((e) => e.type !== 'file');
    return {
      fieldCount: fields.length,
      onchangeCount: fields.filter((e) => e.getAttribute('onchange')).length,
      setters: [...new Set(fields.map((e) => (e.getAttribute('onchange') || '').match(/window\.(_\w+)/))
        .filter(Boolean).map((m) => m[1]))].sort(),
        fieldNames: fields.map((e) => ((e.getAttribute('onchange') || '').match(/'([^']+)'/) || [])[1]).filter(Boolean),
      sections: [...f.querySelectorAll('.section-card h3')].map((x) => x.textContent.trim()),
      cols: [...f.querySelectorAll('.items-table thead th')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
      rows: f.querySelectorAll('.items-table tbody tr').length,
      totals: f.querySelectorAll('.totals-summary').length
    };
  });
}

for (const doc of DOCS) {
  test.describe(`统一引擎 · ${doc.name}表单`, () => {
    test('默认（引擎）与旧实现（?legacy=1）结构等价', async ({ page }) => {
      const a = await structure(page, '/' + doc.file);
      const b = await structure(page, '/' + doc.file + '?legacy=1');
      expect(b.fieldCount).toBe(a.fieldCount);
      expect(b.onchangeCount).toBe(a.onchangeCount);
      expect(b.setters, `setter 还是 ${doc.setter}`).toEqual(a.setters);
      expect(b.fieldNames, '字段名必须一致（只比数量会漏掉串键）').toEqual(a.fieldNames);
      expect(b.sections).toEqual(a.sections);
      expect(b.cols).toEqual(a.cols);
      expect(b.rows).toBe(a.rows);
      expect(b.totals).toBe(a.totals);
    });

    test('导出模板不许变：预览与金标准逐字符相等（两种模式）', async ({ page }) => {
      const golden = fs.readFileSync(path.join(__dirname, '_fixtures', doc.tag + '-preview.html'), 'utf8').replace(/\r\n/g, '\n');
      for (const url of ['/' + doc.file, '/' + doc.file + '?legacy=1']) {
        await load(page, url);
        await page.click('#tab-preview');
        await page.waitForTimeout(400);
        expect(await page.evaluate(() => document.getElementById('preview-content').outerHTML), url).toBe(golden);
      }
    });

    test('默认（引擎）下编辑能存（setter 接得上）', async ({ page }) => {
      await load(page, '/' + doc.file + '');
      const input = page.locator('#form-container input').first();
      await input.fill('CERT-ENGINE');
      await input.blur();
      await page.waitForTimeout(400);
      const raw = await page.evaluate(() => {
        const v = localStorage.getItem(userKey('doc_data_' + DT));
        return v ? JSON.stringify(JSON.parse(v)).slice(0, 3000) : '';
      });
      expect(raw).toContain('CERT-ENGINE');
    });
  });
}
