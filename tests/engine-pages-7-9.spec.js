// 统一引擎 · 第七～九页：保险单 / 原产地证 / 报关单
//
// 三页都没有模板系统（没有 isFld / 默认字段表），字段全是无条件渲染，
// schema 里统一用 alwaysShow。E3 起旧 renderForm 已删除，结构由基线锁定。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { extract, loadFixture } = require('./_engine-structure');

const DOCS = [
  { name: '保险单', file: 'insurance-policy.html', key: 'insurance_policy', tag: 'ip', setter: '_ipSet' },
  { name: '原产地证', file: 'certificate-of-origin.html', key: 'certificate_of_origin', tag: 'co', setter: '_coSet' },
  { name: '报关单', file: 'customs-declaration.html', key: 'customs_declaration', tag: 'cd', setter: '_cdSet' }
];

async function load(page, url) {
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.click('#btn-load-sample');
  await page.waitForTimeout(650);
}

for (const doc of DOCS) {
  test.describe(`统一引擎 · ${doc.name}表单`, () => {
    test('表单结构与基线一致', async ({ page }) => {
      const s = await extract(page, '/' + doc.file);
      expect(s, '结构变了就要重新生成基线并 review diff').toEqual(loadFixture()[doc.key]);
      expect(s.setters, `setter 还是 ${doc.setter}`).toContain(doc.setter);
      expect(s.numberInputs, 'number 输入的数量').toBeGreaterThanOrEqual(0);
    });

    test('导出模板不许变：预览与金标准逐字符相等', async ({ page }) => {
      const golden = fs.readFileSync(path.join(__dirname, '_fixtures', doc.tag + '-preview.html'), 'utf8').replace(/\r\n/g, '\n');
      await load(page, '/' + doc.file);
      await page.click('#tab-preview');
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => document.getElementById('preview-content').outerHTML)).toBe(golden);
    });

    test('引擎下编辑能存（setter 接得上）', async ({ page }) => {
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
