// 被测页面清单：改页面/加页面时同步这里
// totals: 该页有 .totals-summary 合计块
// sample: 该页有「加载示例」按钮
// tmpl:   该页是模板系统页面（有 #btn-tmpl-config）

const DOC_PAGES = [
  { file: 'commercial-invoice',      dt: 'commercial_invoice',      tmpl: true,  totals: true,  sample: true },
  { file: 'commercial-quotation',    dt: 'commercial_quotation',    tmpl: true,  totals: true,  sample: true },
  { file: 'commercial-packing-list', dt: 'commercial_packing_list', tmpl: true,  totals: true,  sample: true },
  { file: 'packing-list',            dt: 'packing_list',            tmpl: true,  totals: true,  sample: true },
  { file: 'trade-contract',          dt: 'trade_contract',          tmpl: true,  totals: true,  sample: true },
  // BL 的模板栏是页面内自定义实现，没有 #btn-tmpl-config，走 _showTmplConfig()
  { file: 'bill-of-lading',          dt: 'bill_of_lading',          tmpl: true,  totals: true,  sample: true,
    tmplBtn: 'button[onclick*="_showTmplConfig"]' },
  { file: 'shipper-letter-instruction', dt: 'shipper_letter_instruction', tmpl: false, totals: true, sample: true },
  { file: 'proforma-invoice',        dt: 'proforma_invoice',        tmpl: false, totals: true,  sample: true },
  { file: 'customs-declaration',     dt: 'customs_declaration',     tmpl: false, totals: true,  sample: true },
  { file: 'cost-estimation',         dt: 'cost_estimation',         tmpl: false, totals: false, sample: true },
  { file: 'certificate-of-origin',   dt: 'certificate_of_origin',   tmpl: false, totals: false, sample: true },
  { file: 'insurance-policy',        dt: 'insurance_policy',        tmpl: false, totals: false, sample: true },
  { file: 'inspection-certificate',  dt: 'inspection_certificate',  tmpl: false, totals: false, sample: true },
  { file: 'fumigation-certificate',  dt: 'fumigation_certificate',  tmpl: false, totals: false, sample: true },
  { file: 'beneficiary-certificate', dt: 'beneficiary_certificate', tmpl: false, totals: false, sample: true },
  { file: 'currency-converter',      dt: 'currency_converter',      tmpl: false, totals: false, sample: false },
  { file: 'invoice-number',          dt: 'invoice_number',          tmpl: false, totals: false, sample: false },
  { file: 'payment-calculator',      dt: 'payment_calculator',      tmpl: false, totals: false, sample: false },
  { file: 'shipping-mark',           dt: 'shipping_mark',           tmpl: false, totals: false, sample: false },
];

const TMPL_PAGES = DOC_PAGES.filter((p) => p.tmpl);
const TOTAL_PAGES = DOC_PAGES.filter((p) => p.totals);

// 合计联动用例：改哪个商品字段、期望哪个合计标签随之变化
const TOTAL_CASES = {
  'commercial-invoice':   { pattern: "_ciItem(0,'qty'",       value: '1000', label: '总数量' },
  'commercial-quotation': { pattern: "_cqItem(0,'quantity'",  value: '2000', label: '小计' },
  'commercial-packing-list': { pattern: "_plItem(0,'numberOfPkgs'", value: '7', label: '总件数' },
  'packing-list':         { pattern: "_plItem(0,'noOfPkgs'",  value: '5',    label: '总件数' },
  'trade-contract':       { pattern: "_tcItem(0,'qty'",       value: '1000', label: '总金额' },
  'bill-of-lading':       { pattern: "_blItem(0,'numberOfPkgs'", value: '9', label: "总件数" },
  'shipper-letter-instruction': { pattern: "_sliItem('sea',0,'quantity'", value: '1000', label: '总数量' },
  'proforma-invoice':     { pattern: "_piItem(0,'qty'",       value: '1000', label: '总数量' },
  'customs-declaration':  { pattern: "_cdItem(0,'quantity'",  value: '888',  label: '总数量' },
};

module.exports = { DOC_PAGES, TMPL_PAGES, TOTAL_PAGES, TOTAL_CASES };
