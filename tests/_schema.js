// 表单结构提取器：把 19 个页面的「字段契约」抽成可比对的 JSON。
// 阶段 0 的安全带 —— 引擎重构 / 订单预填任何一步把字段弄丢、改名、增删，
// schema-snapshot.spec.js 会立刻红。
//
// 抽什么：
//   fields     —— 普通字段的 data key（从 onchange="window._xxSet('key',...)" 里取）
//   itemFields —— 明细表列的 key（从 onchange="_xxItem(0,'key',...)" 里取）
//   selects    —— 下拉框数量（结构变化时要人工确认）
//   itemCols   —— 明细表表头文案（只做参考，不做断言：文案会随措辞调整）
// 不抽：字段顺序、DOM 层级、标签文案 —— 这些是排版细节，断言它们会天天假红。

const { DOC_PAGES } = require('./_pages');

async function extractSchema(page, url, opts) {
  await page.goto(url);
  await page.waitForTimeout(350);
  // 先加载示例：不加载的话，很多页的明细行根本不存在（成本估算单加载前 0 行、加载后 72 个输入框），
  // 列级字段就抽不到了。示例只影响数据、不影响字段结构。
  if (opts && opts.sample) {
    const btn = page.locator('#btn-load-sample');
    if (await btn.count()) {
      await btn.click();
      await page.waitForTimeout(600);
    }
  }
  return page.evaluate(() => {
    const root = document.getElementById('form-container');
    if (!root) return { error: 'no #form-container' };

    // onchange 的几种调用形式（各页 setter 命名不统一，别假设只有 _xxSet）：
    //   普通字段 window._ciSet('shipperCompany', this.value)
    //            window._ceSetField('notes', this.value)
    //   明细列   _ciItem(0,'qty',...)  /  _sliItem('sea',0,'quantity',...)
    //            _ceItem('domestic',0,0,'costItem',...)
    const RE_SET = /window\._[A-Za-z]*Set[A-Za-z]*\(\s*'([^']+)'/;
    const RE_ITEM_CALL = /_[A-Za-z]+Item\(([^)]*)\)/;
    const lastQuoted = (args) => {
      const all = [...args.matchAll(/'([^']+)'/g)];
      return all.length ? all[all.length - 1][1] : null;
    };

    const els = [...root.querySelectorAll('input, select, textarea')];
    const fields = new Set();
    const itemFields = new Set();
    let selects = 0;

    for (const el of els) {
      if (el.type === 'hidden' || el.type === 'file') continue;
      if (el.tagName === 'SELECT') selects++;
      const oc = el.getAttribute('onchange') || el.getAttribute('oninput') || '';
      const mItem = oc.match(RE_ITEM_CALL);
      const mSet = oc.match(RE_SET);
      if (mItem) {
        const k = lastQuoted(mItem[1]);
        if (k) itemFields.add(k);
      } else if (mSet) {
        fields.add(mSet[1]);
      }
    }

    const itemCols = [...root.querySelectorAll('table thead th')].map((th) =>
      th.textContent.replace(/\s+/g, ' ').trim()
    );

    return {
      fields: [...fields].sort(),
      itemFields: [...itemFields].sort(),
      selects,
      itemCols
    };
  });
}

// 供 baseline 生成与测试共用。base 传 '' 时用 Playwright 的 baseURL，传绝对地址则直接拼。
async function extractAll(page, base, opts) {
  const prefix = base === undefined ? '' : base;
  const out = {};
  for (const p of DOC_PAGES) {
    out[p.file] = await extractSchema(page, prefix + '/' + p.file + '.html', opts);
  }
  return out;
}

// 只比对结构契约；itemCols 不进断言
function comparable(schema) {
  return {
    fields: schema.fields,
    itemFields: schema.itemFields,
    selects: schema.selects
  };
}

module.exports = { extractSchema, extractAll, comparable };
