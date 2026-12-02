// F2：数据管理页（存储查看 / 删除 / 恢复 / 导出 / 容量）
//
// 重点不是"页面能打开"，而是三条安全规则：
//   1) 删当前单据必须 data + meta 成组删，历史默认保留；
//   2) 订单 / 模板 / 汇率缓存 / 设置 / 其他单据永不受影响；
//   3) 恢复快照只覆盖当前数据，不删快照。
const { test, expect } = require('@playwright/test');
const fs = require('fs');

const SEED_DOC = 'commercial_invoice';
const OTHER_DOC = 'packing_list';

async function openIndex(page) {
  await page.goto('/index.html');
  await page.waitForTimeout(250);
}

async function seed(page, opts) {
  opts = opts || {};
  await openIndex(page);
  await page.evaluate((o) => {
    const uid = getUserId();
    const now = Date.now();
    localStorage.setItem(uid + '_doc_data_commercial_invoice', JSON.stringify({
      invoiceNo: 'INV-SEED', consigneeCompany: 'ACME Trading', currency: 'USD',
      items: [{ qty: '2' }], _updatedAt: now
    }));
    localStorage.setItem(uid + '_doc_meta_commercial_invoice', JSON.stringify({
      version: 3, savedAt: now, bytes: 180, hash: 'hash-ci'
    }));
    localStorage.setItem(uid + '_doc_data_packing_list', JSON.stringify({
      invoiceNo: 'PL-SEED', items: [{ qty: '5' }], _updatedAt: now - 5000
    }));
    localStorage.setItem(uid + '_doc_snapshots_commercial_invoice', JSON.stringify([
      { id: 'snap-new', docType: 'commercial_invoice', ref: 'INV-OLD', exportedAt: new Date(now).toISOString(), data: { invoiceNo: 'INV-OLD', consigneeCompany: 'OLD CO' } },
      { id: 'snap-old', docType: 'commercial_invoice', ref: 'INV-OLDER', exportedAt: new Date(now - 86400000).toISOString(), data: { invoiceNo: 'INV-OLDER' } }
    ]));
    localStorage.setItem(uid + '_orders_v1', JSON.stringify({ version: 1, orders: [{ id: 'ord-1', no: 'PO-1' }] }));
    localStorage.setItem(uid + '_commercial_invoice_templates_v1', JSON.stringify({
      version: 2, templates: [{ id: 'tpl-1', name: 'Mine', builtIn: false }, { id: 'builtin', name: 'Default', builtIn: true }]
    }));
    localStorage.setItem(uid + '_fx_rates_USD', JSON.stringify({ at: now, rates: { CNY: 7.2 } }));
    localStorage.setItem(uid + '_order_prefill_commercial_invoice', JSON.stringify({ orderId: 'ord-1' }));
    localStorage.setItem(uid + '_src_prefill_bill_of_lading', JSON.stringify({ sources: ['commercial_invoice'] }));
    localStorage.setItem(uid + '_ai_prefill_commercial_invoice', JSON.stringify({ fields: {} }));
    if (o.bigNote) localStorage.setItem(uid + '_note_big', o.bigNote);
  }, opts);
  await page.goto('/storage.html');
  await page.waitForTimeout(350);
}

function rowOf(page, dt) {
  return page.locator('.st-table tbody tr[data-dt="' + dt + '"]').first();
}

test.describe('F2 · 数据管理', () => {
  test('空态：19 类单据全部列出，没有数据时给空态提示', async ({ page }) => {
    await openIndex(page);
    await expect(page.locator('a[href="storage.html"]').first(), '首页要有数据管理入口').toBeVisible();
    await page.goto('/storage.html');
    await page.waitForTimeout(300);

    await expect(page.locator('.st-table tbody tr')).toHaveCount(19);
    await expect(page.locator('.st-empty')).toBeVisible();
    const r = await page.evaluate(() => getStorageReport());
    expect(r.docCount).toBe(0);
    expect(r.snapshotCount).toBe(0);
    expect(r.docs.length).toBe(19);
  });

  test('概览统计与真实 key 占用一致，分类相加等于总量', async ({ page }) => {
    await seed(page);
    const r = await page.evaluate(() => getStorageReport());
    const manual = await page.evaluate(() => {
      let total = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        total += 2 * (k.length + (localStorage.getItem(k) || '').length);
      }
      return total;
    });
    expect(r.totalBytes).toBe(manual);
    expect(r.docCount).toBe(2);
    expect(r.snapshotCount).toBe(2);
    expect(r.orderCount).toBe(1);
    expect(r.templateCount).toBe(1); // builtIn 不计入
    const catSum = Object.keys(r.categories).reduce((s, k) => s + r.categories[k].bytes, 0);
    expect(catSum).toBe(r.totalBytes);
    // 与首页统计口径一致
    const dash = await page.evaluate(() => getDashboardStats());
    expect(dash.docCount).toBe(r.docCount);
  });

  test('删除当前数据：只删 data + meta，历史/订单/模板/汇率/其他单据都在', async ({ page }) => {
    await seed(page);
    const before = await page.evaluate(() => getStorageReport().totalBytes);
    await rowOf(page, SEED_DOC).locator('[data-act="delete-doc"]').click();
    await expect(page.locator('#st-modal')).toBeVisible();
    await page.locator('[data-modal="confirm"]').click();
    await page.waitForTimeout(300);

    const after = await page.evaluate((dt) => {
      const uid = getUserId();
      const get = (k) => localStorage.getItem(uid + '_' + k);
      return {
        data: get('doc_data_' + dt),
        meta: get('doc_meta_' + dt),
        snaps: get('doc_snapshots_' + dt),
        other: get('doc_data_packing_list'),
        orders: get('orders_v1'),
        tmpl: get('commercial_invoice_templates_v1'),
        fx: get('fx_rates_USD'),
        total: getStorageReport().totalBytes
      };
    }, SEED_DOC);
    expect(after.data).toBeNull();
    expect(after.meta).toBeNull();
    expect(after.snaps).not.toBeNull();
    expect(after.other).not.toBeNull();
    expect(after.orders).not.toBeNull();
    expect(after.tmpl).not.toBeNull();
    expect(after.fx).not.toBeNull();
    expect(after.total).toBeLessThan(before);
    await expect(rowOf(page, SEED_DOC)).toContainText(/未保存|not yet/);
  });

  test('删除数据 + 历史：快照 key 也清掉，其他单据历史不受影响', async ({ page }) => {
    await seed(page);
    await page.evaluate(() => {
      const uid = getUserId();
      localStorage.setItem(uid + '_doc_snapshots_packing_list', JSON.stringify([{ id: 'pl-snap', ref: 'PL-OLD', exportedAt: new Date().toISOString(), data: {} }]));
    });
    await page.reload();
    await page.waitForTimeout(300);

    await rowOf(page, SEED_DOC).locator('[data-act="delete-doc"]').click();
    await page.locator('input[name="st-del-mode"][value="all"]').check();
    await page.locator('[data-modal="confirm"]').click();
    await page.waitForTimeout(300);

    const after = await page.evaluate(() => {
      const uid = getUserId();
      return {
        snaps: localStorage.getItem(uid + '_doc_snapshots_commercial_invoice'),
        otherSnaps: localStorage.getItem(uid + '_doc_snapshots_packing_list')
      };
    });
    expect(after.snaps).toBeNull();
    expect(after.otherSnaps).not.toBeNull();
  });

  test('历史快照：列出、恢复为当前（快照保留），删除与清空只影响自己', async ({ page }) => {
    await seed(page);
    await rowOf(page, SEED_DOC).locator('[data-act="toggle-history"]').click();
    await page.waitForTimeout(200);
    await expect(page.locator('.st-snap-table tbody tr')).toHaveCount(2);
    await expect(page.locator('.st-snap-table')).toContainText('INV-OLD');

    // 恢复较早的那条快照
    page.on('dialog', (d) => d.accept());
    const restoreBtn = page.locator('[data-act="restore-snap"][data-id="snap-new"]');
    await restoreBtn.click();
    await page.waitForTimeout(400);
    const restored = await page.evaluate(() => ({
      data: JSON.parse(localStorage.getItem(userKey('doc_data_commercial_invoice'))),
      snaps: JSON.parse(localStorage.getItem(userKey('doc_snapshots_commercial_invoice'))).length,
      meta: JSON.parse(localStorage.getItem(userKey('doc_meta_commercial_invoice')))
    }));
    expect(restored.data.invoiceNo).toBe('INV-OLD');
    expect(restored.snaps).toBe(2);
    expect(restored.meta.version).toBeGreaterThan(3);

    // 删除一条快照（恢复后快照面板仍然是展开的；没展开才需要点一次）
    if (await page.locator('.st-snap-table').count() === 0) {
      await page.locator('[data-act="toggle-history"]').first().click();
      await page.waitForTimeout(200);
    }
    await page.locator('[data-act="delete-snap"][data-id="snap-old"]').click();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => loadSnapshots('commercial_invoice').length)).toBe(1);

    // 清空该单据历史
    await page.locator('[data-act="clear-doc-history"]').click();
    await page.waitForTimeout(300);
    const left = await page.evaluate(() => JSON.parse(localStorage.getItem(userKey('doc_snapshots_commercial_invoice')) || '[]'));
    expect(left.length).toBe(0);
  });

  test('清理一次性预填：预填 key 消失，单据数据保留', async ({ page }) => {
    await seed(page);
    page.on('dialog', (d) => d.accept());
    await page.locator('[data-act="purge-prefills"]').click();
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => {
      const uid = getUserId();
      return {
        order: localStorage.getItem(uid + '_order_prefill_commercial_invoice'),
        src: localStorage.getItem(uid + '_src_prefill_bill_of_lading'),
        ai: localStorage.getItem(uid + '_ai_prefill_commercial_invoice'),
        doc: localStorage.getItem(uid + '_doc_data_commercial_invoice')
      };
    });
    expect(after.order).toBeNull();
    expect(after.src).toBeNull();
    expect(after.ai).toBeNull();
    expect(after.doc).not.toBeNull();
  });

  test('单张单据导出：文件名和 JSON 内容正确', async ({ page }) => {
    await seed(page);
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      rowOf(page, SEED_DOC).locator('[data-act="export-doc"]').click()
    ]);
    expect(download.suggestedFilename()).toContain('TRADE_doc_commercial_invoice_INV-SEED');
    const body = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
    expect(body.docType).toBe('commercial_invoice');
    expect(body.data.invoiceNo).toBe('INV-SEED');
  });

  test('容量条与 80% 警告：按 5MB 估算，超阈值显示红条', async ({ page }) => {
    await seed(page);
    const r = await page.evaluate(() => getStorageReport());
    expect(r.quotaBytes).toBe(5 * 1024 * 1024);
    expect(r.percent).toBeGreaterThan(0);
    // 用测试专用的小上限触发警告（生产代码仍用 5MB）
    await page.evaluate(() => { window.STORAGE_ASSUMED_QUOTA_BYTES = 200; render(); });
    await expect(page.locator('.st-warn')).toBeVisible();
    await expect(page.locator('.st-bar-fill.danger')).toBeVisible();
  });

  test('配额写失败：saveDocData 给可见提示并置标志位', async ({ page }) => {
    await seed(page);
    const msg = await page.evaluate(() => {
      const orig = Storage.prototype.setItem;
      Storage.prototype.setItem = function () {
        const err = new DOMException('quota', 'QuotaExceededError');
        throw err;
      };
      try { saveDocData('commercial_invoice', { invoiceNo: 'WILL-FAIL' }); }
      finally { Storage.prototype.setItem = orig; }
      return window.__storageFull === true;
    });
    expect(msg, '失败后要置 window.__storageFull').toBe(true);
    await expect(page.locator('.save-chip').last()).toContainText(/存储空间已满|Storage full/);
  });

  test('首页「本月导出」按快照时间统计（修复永远为 0）', async ({ page }) => {
    await openIndex(page);
    const count = await page.evaluate(() => {
      addSnapshot('commercial_invoice', 'INV-NOW', { invoiceNo: 'INV-NOW' });
      return getDashboardStats().monthExportCount;
    });
    expect(count).toBeGreaterThanOrEqual(1);
    const oldSnap = await page.evaluate(() => {
      const uid = getUserId();
      localStorage.setItem(uid + '_doc_snapshots_packing_list', JSON.stringify([
        { id: 'x', ref: 'OLD', exportedAt: new Date(Date.now() - 90 * 86400000).toISOString(), data: {} }
      ]));
      return getDashboardStats().monthExportCount;
    });
    expect(oldSnap, '上季度的旧快照不算本月').toBe(count);
  });

  test('英文模式：标签与分类走英文；移动端 390px 不产生 body 横向溢出', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => localStorage.setItem('app_lang', 'en'));
    await page.goto('/storage.html');
    await page.waitForTimeout(300);
    await expect(page.locator('.st-head h1')).toHaveText('Data Manager');
    await expect(page.locator('.st-cats')).toContainText('Documents');
    await expect(page.locator('[data-act="purge-prefills"]')).toContainText(/Clean prefills/i);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'body 不应横向溢出（表格在容器内滚动）').toBeLessThanOrEqual(1);
  });
});
