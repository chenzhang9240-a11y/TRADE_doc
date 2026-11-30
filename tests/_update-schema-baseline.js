// 重新生成字段基线：node tests/_update-schema-baseline.js
// 只在「确实要改字段」时跑，跑完务必 git diff 看一遍基线文件的变化是否就是你想改的那几个。
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const BASE = process.env.SCHEMA_BASE_URL || 'http://127.0.0.1:8123';
const OUT = path.join(__dirname, '_schema-baseline.json');

(async () => {
  const { extractAll } = require('./_schema');
  const browser = await chromium.launch();
  const page = await browser.newPage({ locale: 'zh-CN' });
  const all = await extractAll(page, BASE, { sample: !process.argv.includes('--no-sample') });
  await browser.close();

  fs.writeFileSync(OUT, JSON.stringify(all, null, 2) + '\n', 'utf8');
  console.log('已写入', OUT);
  for (const [name, s] of Object.entries(all)) {
    console.log(
      name.padEnd(28),
      '字段', String(s.fields.length).padStart(3),
      '明细列', String(s.itemFields.length).padStart(2),
      '下拉', String(s.selects).padStart(2)
    );
  }
  console.log('\n基线 URL:', BASE);
})();
