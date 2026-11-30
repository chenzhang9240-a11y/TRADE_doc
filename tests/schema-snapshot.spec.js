// 字段契约基线（阶段 0 的安全带）
//
// 为什么要有这个：后面两块（订单主数据、统一单据引擎）都是在动「表单长什么样」。
// 现有的 117 例只覆盖「页面能开、合计会算、能导出」，覆盖不到「某个字段被悄悄改没了」——
// 而这类改动恰恰是重构最容易犯的错，而且线上要等到用户填单时才发现。
//
// 这里把 19 页的字段 key / 明细列 key / 下拉数量冻结成 tests/_schema-baseline.json，
// 任何一处增删改名都会红。确实要改字段时：
//   node tests/_update-schema-baseline.js   然后 git diff 看变化是不是你想要的
const { test, expect } = require('@playwright/test');
const { extractAll } = require('./_schema');
const { DOC_PAGES } = require('./_pages');
const baseline = require('./_schema-baseline.json');

test.describe('字段契约基线', () => {
  test('19 页的字段 / 明细列 / 下拉数量与基线一致', async ({ page }) => {
    test.setTimeout(150_000);
    const current = await extractAll(page, '', { sample: true });

    const problems = [];
    for (const p of DOC_PAGES) {
      const name = p.file;
      const b = baseline[name];
      const c = current[name];

      if (!b) {
        problems.push(`${name}: 基线里没有这一页（新加页面？跑 node tests/_update-schema-baseline.js）`);
        continue;
      }
      if (!c || c.error) {
        problems.push(`${name}: 提取失败 ${(c && c.error) || '无结果'}`);
        continue;
      }

      const missing = (a, bArr) => a.filter((k) => !bArr.includes(k));
      const lostF = missing(b.fields, c.fields);
      const newF = missing(c.fields, b.fields);
      const lostI = missing(b.itemFields, c.itemFields);
      const newI = missing(c.itemFields, b.itemFields);

      if (lostF.length) problems.push(`${name}: 少了字段 [${lostF.join(', ')}]`);
      if (newF.length) problems.push(`${name}: 多了字段 [${newF.join(', ')}]`);
      if (lostI.length) problems.push(`${name}: 少了明细列 [${lostI.join(', ')}]`);
      if (newI.length) problems.push(`${name}: 多了明细列 [${newI.join(', ')}]`);
      if (b.selects !== c.selects) problems.push(`${name}: 下拉数量 ${b.selects} → ${c.selects}`);
    }

    expect(
      problems,
      '字段契约变了。确认这是有意的改动后，跑 node tests/_update-schema-baseline.js 并检查 git diff：\n' +
        problems.join('\n')
    ).toEqual([]);
  });

  test('基线覆盖全部页面，且每页都真的抽到了字段', async () => {
    const pageNames = DOC_PAGES.map((p) => p.file).sort();
    expect(Object.keys(baseline).sort(), '基线页面清单要和 tests/_pages.js 一致').toEqual(pageNames);

    const empty = Object.entries(baseline).filter(([, s]) => !s.fields || s.fields.length === 0);
    expect(
      empty.map(([k]) => k),
      '这些页面一个字段都没抽到，多半是提取器的正则不匹配该页的 setter，别把"抽不到"当成"没有字段"'
    ).toEqual([]);
  });
});
