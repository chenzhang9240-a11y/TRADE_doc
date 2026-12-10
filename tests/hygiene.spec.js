// 基础卫生：字段绑定 / 单号 / a11y / 首页统计与转义 / 汇率来源
const { test, expect } = require('@playwright/test');

test.describe('字段绑定', () => {
  test('商业发票「公司」写进 shipperCompany，不串到 shipperName', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(500);

    const input = page.locator('#form-container input[placeholder="公司名称"]').first();
    await input.fill('上海某某贸易有限公司');
    await input.blur();
    await page.waitForTimeout(300);

    const d = await page.evaluate(() => data);
    expect(d.shipperCompany, '公司字段应写入 shipperCompany').toBe('上海某某贸易有限公司');
    expect(d.shipperName, '公司字段不应污染联系人 shipperName').toBe('');

    // 联系人写另一格，两者互不覆盖
    const contact = page.locator('#form-container input[placeholder="联系人姓名"]').first();
    await contact.fill('张明');
    await contact.blur();
    await page.waitForTimeout(300);
    const d2 = await page.evaluate(() => data);
    expect(d2.shipperCompany).toBe('上海某某贸易有限公司');
    expect(d2.shipperName).toBe('张明');
  });
});

test.describe('单号提取', () => {
  test('PI / 报价单 / 成本估算 都能取到单号（导出文件名要靠它）', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({
      pi: getDocRef('proforma_invoice', { proformaInvoiceNo: 'PI-9' }),
      cq: getDocRef('commercial_quotation', { quotationNo: 'QT-4' }),
      ce: getDocRef('cost_estimation', { projectRef: 'PR-2' }),
      ci: getDocRef('commercial_invoice', { invoiceNo: 'INV-1' }),
      empty: getDocRef('commercial_invoice', {})
    }));
    expect(r).toEqual({ pi: 'PI-9', cq: 'QT-4', ce: 'PR-2', ci: 'INV-1', empty: '' });
  });
});

test.describe('无障碍', () => {
  test('表单输入都有 aria-label，明细表用列名', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const els = [...document.querySelectorAll('#form-container input, #form-container select, #form-container textarea')]
        .filter((e) => e.type !== 'hidden' && e.type !== 'file');
      const missing = els.filter((e) => !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby'));
      return {
        total: els.length,
        missing: missing.map((e) => e.placeholder || e.tagName),
        fieldLabels: els.slice(0, 5).map((e) => e.getAttribute('aria-label')),
        tableLabels: [...document.querySelectorAll('#form-container table input')].slice(0, 4).map((e) => e.getAttribute('aria-label'))
      };
    });
    expect(r.missing, '不应有未标注的输入框').toEqual([]);
    expect(r.total).toBeGreaterThan(20);
    expect(r.fieldLabels.slice(0, 4)).toEqual(['公司', '地址', '联系人', '电话']);
    // 明细表头要干净：不能出现「唛头唛头」这种中英重复
    expect(r.tableLabels).toEqual(['唛头', '件数', '包装类型', '原产国']);
  });

  test('纯图标按钮有 aria-label', async ({ page }) => {
    await page.goto('/currency-converter.html');
    await page.waitForTimeout(500);
    const rateBtn = page.locator('button', { hasText: '↻' }).first();
    await expect(rateBtn).toHaveAttribute('aria-label', /获取实时汇率|Fetch live rate/);
  });
});

test.describe('首页统计与转义', () => {
  test('模板数只算自定义模板（内置默认不算）', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(500);
    await page.goto('/index.html');
    await page.waitForTimeout(500);
    const stats = await page.evaluate(() =>
      [...document.querySelectorAll('.stat-card')].map((c) => c.textContent.replace(/\s+/g, ' ').trim()));
    const tplCard = stats.find((s) => /模板|Templates/i.test(s));
    expect(tplCard, '模板统计卡片应存在').toBeTruthy();
    expect(tplCard).toMatch(/\b0\b/);
  });

  test('最近文档的发票号会被转义，不当作 HTML 执行', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      localStorage.setItem(userKey('doc_data_commercial_invoice'), JSON.stringify({
        invoiceNo: '<img src=x onerror=window.__pwned=1>',
        _updatedAt: Date.now() - 3 * 86400000
      }));
    });
    await page.reload();
    await page.waitForTimeout(600);
    const r = await page.evaluate(() => {
      const row = document.querySelector('.doc-row');
      return {
        imgs: document.querySelectorAll('.doc-row img').length,
        pwned: !!window.__pwned,
        text: row ? row.querySelector('.doc-name').textContent : ''
      };
    });
    expect(r.imgs, '不应注入 <img>').toBe(0);
    expect(r.pwned, 'onerror 不应执行').toBe(false);
    expect(r.text).toContain('<img');
    expect(r.text, '相对时间应中文化').not.toBe('');
  });

  test('相对时间是中文', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      localStorage.setItem(userKey('doc_data_packing_list'), JSON.stringify({ invoiceNo: 'PL-1', _updatedAt: Date.now() - 3 * 86400000 }));
    });
    await page.reload();
    await page.waitForTimeout(600);
    const time = await page.evaluate(() => {
      const row = document.querySelector('.doc-row');
      return row ? row.querySelector('.doc-time').textContent.trim() : '';
    });
    expect(time).toMatch(/天前/);
  });
});

test.describe('汇率来源', () => {
  test('提示会说清是手动输入还是实时汇率，并带取价时间', async ({ page }) => {
    await page.goto('/currency-converter.html');
    await page.waitForTimeout(500);

    const readHint = () => page.evaluate(() => {
      const inp = document.querySelector('input[onchange*="exchangeRate"]');
      return inp.closest('div').parentElement.textContent.replace(/\s+/g, ' ').trim();
    });

    expect(await readHint()).toContain('手动输入');

    // 模拟取到实时汇率后的渲染
    const withTime = await page.evaluate(() => {
      data.rateUpdatedAt = Date.now();
      data.rateSource = 'exchangerate-api.com';
      renderForm();
      const inp = document.querySelector('input[onchange*="exchangeRate"]');
      return inp.closest('div').parentElement.textContent.replace(/\s+/g, ' ').trim();
    });
    expect(withTime).toContain('实时汇率');
    expect(withTime).toMatch(/\d{1,2}\/\d{1,2} \d{2}:\d{2}/);
    expect(withTime).toContain('exchangerate-api.com');
  });

  test('一键调换币种：汇率取倒数、清来源、金额不变', async ({ page }) => {
    await page.goto('/currency-converter.html');
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      data.baseCurrency = 'USD'; data.targetCurrency = 'CNY';
      data.exchangeRate = '7.2'; data.amount = '100';
      data.rateUpdatedAt = Date.now(); data.rateSource = 'open.er-api.com';
      saveDocData(DT, data); renderAll();
    });
    await page.click('#cc-swap');
    await page.waitForTimeout(200);
    const r = await page.evaluate(() => {
      const labels = [...document.querySelectorAll('.section-card .form-label')];
      const el = labels.find((x) => /换算结果/.test(x.textContent));
      return {
        from: data.baseCurrency, to: data.targetCurrency, rate: data.exchangeRate,
        at: data.rateUpdatedAt, src: data.rateSource, amount: data.amount,
        fromSel: document.querySelector('select[onchange*="baseCurrency"]').value,
        toSel: document.querySelector('select[onchange*="targetCurrency"]').value,
        hint: document.querySelector('input[onchange*="exchangeRate"]').closest('div').parentElement.textContent.replace(/\s+/g, ' '),
        result: el && el.nextElementSibling ? el.nextElementSibling.textContent.trim() : ''
      };
    });
    expect(r.from).toBe('CNY');
    expect(r.to).toBe('USD');
    expect(r.fromSel).toBe('CNY');
    expect(r.toSel).toBe('USD');
    expect(Number(r.rate)).toBeCloseTo(1 / 7.2, 5);
    expect(r.at, '调换后来源时间要清空').toBeFalsy();
    expect(r.src, '调换后来源要清空').toBe('');
    expect(r.amount, '金额不跟着换').toBe('100');
    expect(r.hint).toContain('手动输入');
    expect(r.result).toContain('13.89');

    // 两个币种下拉必须等宽（源货币左侧的占位与 ⇄ 同宽）
    const layout = await page.evaluate(() => {
      const x = (el) => el.getBoundingClientRect().x;
      const fromSel = document.querySelector('select[onchange*="baseCurrency"]');
      const toSel = document.querySelector('select[onchange*="targetCurrency"]');
      const labels = [...document.querySelectorAll('.section-card .form-label')];
      const fromLabel = labels.find((e) => /源货币/.test(e.textContent));
      const toLabel = labels.find((e) => /目标货币/.test(e.textContent));
      const batch = document.querySelectorAll('.section-card')[1];
      const batchTable = batch && batch.querySelector('table');
      const swap = document.getElementById('cc-swap');
      return {
        fw: fromSel.getBoundingClientRect().width,
        tw: toSel.getBoundingClientRect().width,
        fromX: x(fromSel), fromLabelX: x(fromLabel),
        toX: x(toSel), toLabelX: x(toLabel),
        batchX: batchTable ? x(batchTable) : null,
        swapW: swap.getBoundingClientRect().width,
        swapBottom: swap.getBoundingClientRect().bottom,
        selBottom: fromSel.getBoundingClientRect().bottom
      };
    });
    expect(Math.abs(layout.fw - layout.tw), '两个下拉等宽').toBeLessThan(0.5);
    expect(Math.abs(layout.fromX - layout.fromLabelX), '源货币标签与下拉左对齐').toBeLessThan(0.5);
    expect(Math.abs(layout.toX - layout.toLabelX), '目标货币标签与下拉左对齐').toBeLessThan(0.5);
    expect(Math.abs(layout.fromX - layout.batchX), '源货币下拉与批量换算左侧对齐').toBeLessThan(2);
    expect(layout.swapW, '⇄ 按钮不能被压窄').toBeGreaterThanOrEqual(44);
    expect(Math.abs(layout.swapBottom - layout.selBottom), '⇄ 与下拉底边对齐').toBeLessThan(1.5);
  });

  test('同币种时调换按钮禁用', async ({ page }) => {
    await page.goto('/currency-converter.html');
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      data.baseCurrency = 'USD'; data.targetCurrency = 'USD'; renderAll();
    });
    await page.waitForTimeout(100);
    expect(await page.evaluate(() => document.getElementById('cc-swap').disabled)).toBe(true);
  });
});
