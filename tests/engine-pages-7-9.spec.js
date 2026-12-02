// 统一引擎试点第七～九页：保险单 / 原产地证 / 报关单
//
// 三页都没有模板系统（没有 isFld / 默认字段表），字段全是无条件渲染，
// schema 里统一用 alwaysShow，行为与原来完全一致。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const DOCS = [
  { name: '保险单', file: 'insurance-policy.html', tag: 'ip', setter: '_ipSet', item: '_ipItem' },
  { name: '原产地证', file: 'certificate-of-origin.html', tag: 'co', setter: '_coSet', item: '_coItem' },
  { name: '报关单', file: 'customs-declaration.html', tag: 'cd', setter: '_cdSet', item: '_cdItem' }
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
      numberInputs: f.querySelectorAll('input[type=number]').length,
      totals: [...f.querySelectorAll('.totals-summary')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).join(' | ')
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
      expect(b.setters, `setter 还是 ${doc.setter} / ${doc.item}`).toEqual(a.setters);
      expect(b.fieldNames, '字段名必须一致（只比数量会漏掉串键）').toEqual(a.fieldNames);
      expect(b.sections, '分区与顺序一致').toEqual(a.sections);
      expect(b.cols, '明细列一致').toEqual(a.cols);
      expect(b.rows).toBe(a.rows);
      expect(b.numberInputs, 'number 输入的数量一致').toBe(a.numberInputs);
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
      const first = page.locator('#form-container .items-table tbody tr').first();
      const input = first.locator('input').first();
      await input.fill('ENGINE-TEST');
      await input.blur();
      await page.waitForTimeout(400);
      const saved = await page.evaluate(() => {
        const raw = localStorage.getItem(userKey('doc_data_' + DT));
        return raw ? JSON.parse(raw).items[0] : null;
      });
      expect(JSON.stringify(saved), '改动能落到 localStorage').toContain('ENGINE-TEST');
    });
  });
}
