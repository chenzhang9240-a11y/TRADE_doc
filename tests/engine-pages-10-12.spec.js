// 统一引擎 · 第十～十二页：受益人证明 / 熏蒸证明 / 检验证明
// 三页都没有模板系统；只有检验证明有明细表（6 列），都没有合计。
// E3 起旧 renderForm 已删除，结构由基线锁定。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { extract, loadFixture } = require('./_engine-structure');

const DOCS = [
  { name: '受益人证明', file: 'beneficiary-certificate.html', key: 'beneficiary_certificate', tag: 'bc', setter: '_bcSet' },
  { name: '熏蒸证明', file: 'fumigation-certificate.html', key: 'fumigation_certificate', tag: 'fc', setter: '_fcSet' },
  { name: '检验证明', file: 'inspection-certificate.html', key: 'inspection_certificate', tag: 'ic', setter: '_icSet' }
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
