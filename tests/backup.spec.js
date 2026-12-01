// 备份 / 恢复：首页「导出数据」+「恢复备份数据」成对可用
// 恢复的语义是**全量覆盖**（localStorage.clear() 后写入），这里锁住这条行为，
// 并确认坏文件不会把现有数据清掉。
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const os = require('os');
const path = require('path');

function collectDialogs(page) {
  const msgs = [];
  page.on('dialog', async (d) => {
    msgs.push({ type: d.type(), message: d.message() });
    await d.accept();
  });
  return msgs;
}

test.describe('数据备份与恢复', () => {
  test('首页能恢复备份：合法 JSON 覆盖现有数据并刷新', async ({ page }) => {
    const dialogs = collectDialogs(page);
    await page.goto('/index.html');
    await page.waitForTimeout(400);

    // 备份里没有这个键，恢复后必须消失（证明是全量覆盖，不是合并）
    await page.evaluate(() => localStorage.setItem('probe_old', 'stale'));

    const file = path.join(os.tmpdir(), 'trade_doc_backup_ok.json');
    fs.writeFileSync(file, JSON.stringify({ probe_key: 'restored', invoice_gen_user_id: 'user_probe' }));

    // 恢复成功后会 alert + location.reload()，等 reload 完成再取值
    const reloaded = page.waitForEvent('load', { timeout: 8000 });
    await page.setInputFiles('#restore-file', file);
    await reloaded;
    await page.waitForTimeout(300);

    const after = await page.evaluate(() => ({
      restored: localStorage.getItem('probe_key'),
      stale: localStorage.getItem('probe_old'),
      uid: localStorage.getItem('invoice_gen_user_id')
    }));
    expect(after.restored).toBe('restored');
    expect(after.stale).toBeNull();
    expect(after.uid).toBe('user_probe');

    // 先 confirm 再 alert，且 confirm 文案说清"覆盖"
    expect(dialogs.some((d) => d.type === 'confirm' && d.message.includes('覆盖'))).toBe(true);
    expect(dialogs.some((d) => d.message.includes('恢复成功'))).toBe(true);
  });

  test('坏文件只提示，不清空现有数据', async ({ page }) => {
    const dialogs = collectDialogs(page);
    await page.goto('/index.html');
    await page.waitForTimeout(400);

    await page.evaluate(() => localStorage.setItem('probe_keep', 'still-here'));

    const bad = path.join(os.tmpdir(), 'trade_doc_backup_bad.json');
    fs.writeFileSync(bad, 'this is not json');
    await page.setInputFiles('#restore-file', bad);
    await page.waitForTimeout(600);

    const after = await page.evaluate(() => localStorage.getItem('probe_keep'));
    expect(after).toBe('still-here');
    expect(dialogs.some((d) => /解析|pars/i.test(d.message))).toBe(true);
  });
});
