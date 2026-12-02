// 重新生成引擎表单结构基线：node tests/_update-engine-structure.js
// 只在「确实要改表单结构」时跑，跑完务必 git diff 看一遍基线变化是否就是你想改的那几个字段。
// 需要先起静态服务（默认 http://127.0.0.1:8123，可用 SCHEMA_BASE_URL 覆盖）。
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { extract, FIXTURE } = require('./_engine-structure');

const BASE = process.env.SCHEMA_BASE_URL || 'http://127.0.0.1:8123';

const PAGES = [
  ['commercial_invoice', 'commercial-invoice.html'],
  ['packing_list', 'packing-list.html'],
  ['proforma_invoice', 'proforma-invoice.html'],
  ['commercial_packing_list', 'commercial-packing-list.html'],
  ['commercial_quotation', 'commercial-quotation.html'],
  ['trade_contract', 'trade-contract.html'],
  ['insurance_policy', 'insurance-policy.html'],
  ['certificate_of_origin', 'certificate-of-origin.html'],
  ['customs_declaration', 'customs-declaration.html'],
  ['beneficiary_certificate', 'beneficiary-certificate.html'],
  ['fumigation_certificate', 'fumigation-certificate.html'],
  ['inspection_certificate', 'inspection-certificate.html'],
  ['bill_of_lading', 'bill-of-lading.html'],
  ['shipper_letter_instruction', 'shipper-letter-instruction.html']
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ locale: 'zh-CN' });
  const out = {};
  for (const [key, file] of PAGES) {
    out[key] = await extract(page, BASE + '/' + file);
    console.log(key.padEnd(30), '字段', String(out[key].fieldCount).padStart(3),
      '分区', String(out[key].sections.length).padStart(2),
      '明细列', String(out[key].cols.length).padStart(2));
  }
  // 发货人委托书有两种模式：海运默认，空运单独锁一份
  out.shipper_letter_instruction_air = await extract(page, BASE + '/shipper-letter-instruction.html', { mode: 'air' });
  console.log('shipper_letter_instruction_air'.padEnd(30), '字段', String(out.shipper_letter_instruction_air.fieldCount).padStart(3));
  await browser.close();

  fs.writeFileSync(FIXTURE, JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log('\n已写入', FIXTURE);
  console.log('基线 URL:', BASE);
})();
