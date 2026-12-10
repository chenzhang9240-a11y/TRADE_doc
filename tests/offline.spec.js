// B5 离线：Excel 不依赖 CDN、页面不依赖外网、汇率断网回退缓存、SW 只在真实域名注册
const { test, expect } = require('@playwright/test');

const BASE = 'http://127.0.0.1:8123';

// 拦掉所有外网请求，只放行本地静态服务
async function blockExternal(context) {
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    return route.abort();
  });
}

test.describe('离线可用', () => {
  test('断网也能导出 Excel（不再依赖 CDN）', async ({ page, context }) => {
    const external = [];
    page.on('request', (r) => {
      const u = r.url();
      if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) external.push(u);
    });
    await context.route('**/*', (route) => {
      const u = route.request().url();
      if (u.startsWith(BASE) || u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
      return route.abort();
    });

    await page.goto('/commercial-invoice.html');
    await page.click('#btn-load-sample');
    await page.waitForTimeout(400);

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 20000 }),
      page.click('#btn-excel')
    ]);
    const file = await download.path();
    const size = require('fs').statSync(file).size;

    expect(size, 'Excel 应该是真实文件').toBeGreaterThan(2000);
    expect(download.suggestedFilename()).toContain('INV-2026-001');
    expect(external, 'Excel 导出的加载过程不应请求外网').toEqual([]);
  });

  test('断网也能打开页面并渲染（无外网依赖）', async ({ page, context }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await blockExternal(context);

    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(600);
    const r = await page.evaluate(() => ({
      title: document.getElementById('page-title').textContent,
      tabs: document.querySelectorAll('.tab-btn').length,
      excelBtn: !!document.getElementById('btn-excel'),
      formFilled: document.querySelectorAll('#form-container input').length
    }));
    expect(r.title).toBe('Commercial Invoice Generator');
    expect(r.tabs).toBe(3);
    expect(r.excelBtn).toBe(true);
    expect(r.formFilled).toBeGreaterThan(10);
    expect(errors, '不应有未捕获的脚本错误').toEqual([]);
  });

  test('汇率取不到时回退到缓存值并说明来源', async ({ page, context }) => {
    // 三家汇率源都要显式拦掉，否则 CI 能连外网时结果不确定
    await context.route('**/cdn.jsdelivr.net/**', (route) => route.abort());
    await context.route('**/open.er-api.com/**', (route) => route.abort());
    await context.route('**/api.exchangerate-api.com/**', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ base: 'USD', rates: { USD: 1, CNY: 7.12 } })
    }));

    await page.goto('/currency-converter.html');
    await page.waitForTimeout(400);

    // 先成功取一次，把缓存写进去
    await page.evaluate(() => window._ccFetchLiveRate());
    await page.waitForTimeout(500);
    const online = await page.evaluate(() => ({
      rate: data.exchangeRate,
      source: data.rateSource,
      cached: !!localStorage.getItem(userKey('fx_rates_USD'))
    }));
    expect(online.rate).toBe('7.12');
    expect(online.source).toBe('exchangerate-api.com');
    expect(online.cached, '应写入汇率缓存').toBe(true);

    // 再断网：应退回缓存，并弹出提示
    await context.unroute('**/cdn.jsdelivr.net/**');
    await context.unroute('**/open.er-api.com/**');
    await context.unroute('**/api.exchangerate-api.com/**');
    await context.route('**/cdn.jsdelivr.net/**', (route) => route.abort());
    await context.route('**/open.er-api.com/**', (route) => route.abort());
    await context.route('**/api.exchangerate-api.com/**', (route) => route.abort());
    await page.evaluate(() => { data.exchangeRate = ''; window._ccFetchLiveRate(); });
    await page.waitForTimeout(900);

    const offline = await page.evaluate(() => {
      const chip = document.getElementById('save-chip');
      const inp = document.querySelector('input[onchange*="exchangeRate"]');
      return {
        rate: data.exchangeRate,
        source: data.rateSource,
        toast: chip ? chip.textContent : '',
        hint: inp ? inp.closest('div').parentElement.textContent.replace(/\s+/g, ' ') : ''
      };
    });
    expect(offline.rate).toBe('7.12');
    expect(offline.source).toMatch(/缓存|cache/);
    expect(offline.toast, '应提示用的是缓存汇率').toMatch(/缓存|offline|cache/i);
    expect(offline.hint).toContain('缓存');
  });

  test('主汇率源失败时自动落到备用源', async ({ page, context }) => {
    await context.route('**/cdn.jsdelivr.net/**', (route) => route.abort());
    await context.route('**/open.er-api.com/**', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ result: 'success', base_code: 'USD', rates: { USD: 1, CNY: 7.33 } })
    }));
    await context.route('**/api.exchangerate-api.com/**', (route) => route.abort());

    await page.goto('/currency-converter.html');
    await page.waitForTimeout(400);
    await page.evaluate(() => window._ccFetchLiveRate());
    await page.waitForTimeout(800);

    const r = await page.evaluate(() => ({
      rate: data.exchangeRate,
      source: data.rateSource,
      cached: !!localStorage.getItem(userKey('fx_rates_USD'))
    }));
    expect(r.rate).toBe('7.33');
    expect(r.source).toBe('open.er-api.com');
    expect(r.cached, '备用源成功也要写缓存').toBe(true);
  });

  test('jsDelivr 源的小写币种键能正确归一化', async ({ page, context }) => {
    await context.route('**/cdn.jsdelivr.net/**', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ date: '2026-12-09', usd: { usd: 1, cny: 7.45 } })
    }));
    await context.route('**/open.er-api.com/**', (route) => route.abort());
    await context.route('**/api.exchangerate-api.com/**', (route) => route.abort());

    await page.goto('/currency-converter.html');
    await page.waitForTimeout(400);
    await page.evaluate(() => window._ccFetchLiveRate());
    await page.waitForTimeout(800);

    const r = await page.evaluate(() => ({
      rate: data.exchangeRate,
      source: data.rateSource,
      hint: document.querySelector('input[onchange*="exchangeRate"]').closest('div').parentElement.textContent.replace(/\s+/g, ' ')
    }));
    expect(r.rate).toBe('7.45');
    expect(r.source).toBe('jsDelivr currency-api');
    expect(r.hint).toContain('实时汇率');
  });

  test('三家都失败且无缓存时用内置参考汇率，并明确标注和提示代理', async ({ page, context }) => {
    await context.route('**/cdn.jsdelivr.net/**', (route) => route.abort());
    await context.route('**/open.er-api.com/**', (route) => route.abort());
    await context.route('**/api.exchangerate-api.com/**', (route) => route.abort());

    await page.goto('/currency-converter.html');
    await page.waitForTimeout(400);
    await page.evaluate(() => window._ccFetchLiveRate());
    await page.waitForTimeout(900);

    const r = await page.evaluate(() => {
      const inp = document.querySelector('input[onchange*="exchangeRate"]');
      const chip = document.getElementById('save-chip');
      return {
        rate: data.exchangeRate,
        source: data.rateSource,
        hint: inp ? inp.closest('div').parentElement.textContent.replace(/\s+/g, ' ') : '',
        toast: chip ? chip.textContent : ''
      };
    });
    expect(Number(r.rate), 'USD→CNY 内置参考汇率').toBeCloseTo(6.672283, 4);
    expect(r.source).toMatch(/^builtin:/);
    expect(r.hint, '界面要标明是参考汇率').toContain('参考汇率');
    expect(r.toast).toMatch(/参考汇率|代理/);
  });

  test('汇率请求挂起时按超时回退，不会卡死按钮', async ({ page, context }) => {
    // 三家都不响应，页面应在 FX_TIMEOUT_MS 后自行 abort 并走回退
    await context.route('**/cdn.jsdelivr.net/**', async (route) => { await new Promise((r) => setTimeout(r, 5000)); await route.abort().catch(() => {}); });
    await context.route('**/open.er-api.com/**', async (route) => { await new Promise((r) => setTimeout(r, 5000)); await route.abort().catch(() => {}); });
    await context.route('**/api.exchangerate-api.com/**', async (route) => { await new Promise((r) => setTimeout(r, 5000)); await route.abort().catch(() => {}); });

    await page.goto('/currency-converter.html');
    await page.evaluate(() => { window.FX_TIMEOUT_MS = 300; });
    await page.waitForTimeout(300);
    await page.evaluate(() => window._ccFetchLiveRate());
    await page.waitForTimeout(1200);

    const r = await page.evaluate(() => ({ rate: data.exchangeRate, source: data.rateSource }));
    expect(Number(r.rate), '超时后应填内置参考汇率').toBeCloseTo(6.672283, 4);
    expect(r.source).toMatch(/^builtin:/);
  });

  test('localhost 不注册 Service Worker（避免开发/测试读到旧缓存）', async ({ page }) => {
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(500);
    const regs = await page.evaluate(async () => {
      if (!navigator.serviceWorker) return -1;
      const r = await navigator.serviceWorker.getRegistrations();
      return r.length;
    });
    expect(regs, '本机地址不应有 SW 注册').toBe(0);
  });

  test('SW 一旦注册，断网仍能打开页面', async ({ context, page }) => {
    // 用 ?sw=1 强制注册，验证离线缓存真的可用
    await page.goto('/commercial-invoice.html?sw=1');
    const ready = await page.evaluate(async () => {
      if (!navigator.serviceWorker) return null;
      const reg = await navigator.serviceWorker.ready;
      return { active: !!reg.active, scope: reg.scope };
    });
    expect(ready && ready.active, 'SW 应处于激活状态').toBe(true);

    const cacheInfo = await page.evaluate(async () => {
      const names = await caches.keys();
      if (!names.length) return null;
      const c = await caches.open(names[0]);
      const keys = await c.keys();
      return {
        name: names[0],
        count: keys.length,
        hasCommonJs: keys.some((k) => k.url.endsWith('common.js')),
        hasExceljs: keys.some((k) => k.url.endsWith('exceljs.bundle.min.js'))
      };
    });
    expect(cacheInfo.count).toBeGreaterThan(20);
    expect(cacheInfo.hasCommonJs).toBe(true);
    expect(cacheInfo.hasExceljs, 'exceljs 也要进离线缓存').toBe(true);

    // 断网后重新打开（不带 query，命中预缓存）
    await context.setOffline(true);
    await page.goto('/commercial-invoice.html');
    await page.waitForTimeout(800);
    await expect(page.locator('#page-title')).toHaveText('Commercial Invoice Generator');
    await expect(page.locator('.tab-btn')).toHaveCount(3);
  });
});

test('本机残留的 SW 会被自动清掉（一次 ?sw=1 实验不该长期污染开发环境）', async ({ page }) => {
  await page.goto('/index.html?sw=1');
  await page.waitForTimeout(1500);
  const before = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
  expect(before, '?sw=1 应该注册成功').toBeGreaterThan(0);

  // 之后普通访问（不带 ?sw=1）应把它清掉，否则开发时一直读到旧缓存
  await page.goto('/index.html');
  await page.waitForTimeout(1500);
  const after = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
  expect(after, '本机不带 ?sw=1 时应自我清理').toBe(0);
});
